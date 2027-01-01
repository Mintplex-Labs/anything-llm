const { v4: uuidv4 } = require("uuid");
const { DocumentManager } = require("../DocumentManager");
const { WorkspaceChats } = require("../../models/workspaceChats");
const { WorkspaceParsedFiles } = require("../../models/workspaceParsedFiles");
const { getVectorDbClass, resolveProviderConnector } = require("../helpers");
const { addChatCostToMetrics } = require("../helpers/modelPricing");
const { writeResponseChunk } = require("../helpers/chat/responses");
const { abortConnectorOnClientDisconnect } = require("../helpers/abortSignals");
const {
  resolveReasoningEffort,
  usesModelRouter,
} = require("../helpers/reasoningEffort");
const {
  chatPrompt,
  fitChatMessages,
  sourceIdentifier,
  recentChatHistory,
  grepAllSlashCommands,
  grepUserSlashCommands,
} = require("./index");
const {
  EphemeralAgentHandler,
  EphemeralEventListener,
} = require("../agents/ephemeral");
const { Telemetry } = require("../../models/telemetry");
const { CollectorApi } = require("../collectorApi");
const fs = require("fs");
const path = require("path");
const {
  hotdirPath,
  normalizePath,
  isWithin,
  sanitizeFileName,
} = require("../files");
/**
 * @typedef ResponseObject
 * @property {string} id - uuid of response
 * @property {string} type - Type of response
 * @property {string|null} textResponse - full text response
 * @property {object[]} sources
 * @property {boolean} close
 * @property {string|null} error
 * @property {object} metrics
 */

/**
 * Saves a failed agent turn so it shows in the chat history. The `error` on the
 * response keeps the turn out of the history sent to the model.
 */
async function saveAgentFailure({
  workspace,
  message,
  error,
  attachments,
  chatMode,
  metrics,
  thread,
  sessionId,
  user,
}) {
  await WorkspaceChats.new({
    workspaceId: workspace.id,
    prompt: String(message),
    response: {
      text: error,
      sources: [],
      attachments,
      type: chatMode,
      metrics,
      error,
    },
    include: true,
    threadId: thread?.id || null,
    apiSessionId: sessionId,
    user,
  });
}

function agentAbortResponse(id, error, metrics) {
  return {
    id,
    type: "abort",
    textResponse: null,
    sources: [],
    close: true,
    error,
    metrics,
  };
}

/**
 * Users can pass in documents as attachments to the chat API.
 * The name of the document is the name of the attachment and must include the file extension.
 * the mime type for documents is `application/anythingllm-document` - anything else is assumed to be an image.
 * @param {{name: string, mime: string, contentString: string}[]} attachments
 * @returns {Promise<{parsedDocuments: Object[], imageAttachments: {name: string; mime: string; contentString: string}[]}>}
 */
async function processDocumentAttachments(attachments = []) {
  if (!Array.isArray(attachments) || attachments.length === 0)
    return { parsedDocuments: [], imageAttachments: [] };
  const documentAttachments = [];
  const imageAttachments = [];
  for (const attachment of attachments) {
    if (
      attachment &&
      attachment.contentString &&
      attachment.mime &&
      attachment.mime.toLowerCase() === "application/anythingllm-document"
    )
      documentAttachments.push(attachment);
    else imageAttachments.push(attachment);
  }

  if (documentAttachments.length === 0)
    return { parsedDocuments: [], imageAttachments };
  const Collector = new CollectorApi();
  const processingOnline = await Collector.online();
  if (!processingOnline) {
    console.warn(
      "Collector API is not online, skipping document attachment processing"
    );
    return { parsedDocuments: [], imageAttachments };
  }
  if (!fs.existsSync(hotdirPath)) fs.mkdirSync(hotdirPath, { recursive: true });

  const parsedDocuments = [];
  for (const attachment of documentAttachments) {
    try {
      const base64Data = attachment.contentString.replace(
        /^data:[^,]*;base64,/,
        ""
      );
      const buffer = Buffer.from(base64Data, "base64");
      const filename = sanitizeFileName(
        normalizePath(attachment.name || `attachment-${uuidv4()}`)
      );
      const hotdirFilename = `${uuidv4().split("-")[0]}-${filename}`;
      const filePath = normalizePath(path.join(hotdirPath, hotdirFilename));
      if (!isWithin(hotdirPath, filePath))
        throw new Error(`Invalid file path for attachment ${filename}`);
      fs.writeFileSync(filePath, buffer);

      const { success, reason, documents } = await Collector.parseDocument(
        hotdirFilename,
        { originalFilename: filename }
      );
      if (success && documents?.length > 0) parsedDocuments.push(...documents);
      else console.warn(`Failed to parse attachment ${filename}:`, reason);
    } catch (error) {
      console.error(
        `Error processing attachment ${attachment.name}:`,
        error.message
      );
    }
  }

  return { parsedDocuments, imageAttachments };
}

/**
 * Generated images are registered as pending agent outputs and are never
 * streamed as text, so the packed message outputs alone would omit them from
 * the API response entirely. Returns those image outputs with the developer
 * API URL the caller fetches to get the image blob back.
 * @param {import("../agents/ephemeral").EphemeralAgentHandler} agentHandler
 * @returns {Array<{type: string, payload: object}>}
 */
function generatedImageOutputs(agentHandler) {
  return agentHandler
    .getPendingOutputs()
    .filter((output) => output?.type === "imageGenerationCard")
    .map((output) => ({
      ...output,
      payload: {
        ...output.payload,
        url: `/v1/document/generated-files/${output.payload.storageFilename}`,
      },
    }));
}

/**
 * Handle synchronous chats with your workspace via the developer API endpoint
 * @param {{
 *  workspace: import("@prisma/client").workspaces,
 *  message:string,
 *  mode: "automatic"|"chat"|"query",
 *  user: import("@prisma/client").users|null,
 *  thread: import("@prisma/client").workspace_threads|null,
 *  sessionId: string|null,
 *  attachments: { name: string; mime: string; contentString: string }[],
 *  reset: boolean,
 *  reasoningEffort: string|null,
 * }} parameters - reasoningEffort is applied only when the model supports it
 * @returns {Promise<ResponseObject>}
 */
async function chatSync({
  workspace,
  message = null,
  mode = null,
  user = null,
  thread = null,
  sessionId = null,
  attachments = [],
  reset = false,
  reasoningEffort = null,
}) {
  const uuid = uuidv4();
  // The model router picks the model per message, so no effort is applied.
  if (usesModelRouter(workspace)) reasoningEffort = null;
  const chatMode = mode ?? workspace?.chatMode ?? "automatic";

  // If the user wants to reset the chat history we do so pre-flight
  // and continue execution. If no message is provided then the user intended
  // to reset the chat history only and we can exit early with a confirmation.
  if (reset) {
    await WorkspaceChats.markThreadHistoryInvalidV2({
      workspaceId: workspace.id,
      user_id: user?.id,
      thread_id: thread?.id ?? null, // an undefined thread_id would match (and reset) every thread in the workspace
      api_session_id: sessionId,
    });
    if (!message?.length) {
      return {
        id: uuid,
        type: "textResponse",
        textResponse: "Chat history was reset!",
        sources: [],
        close: true,
        error: null,
        metrics: {},
      };
    }
  }

  // Process slash commands
  // Since preset commands are not supported in API calls, we can just process the message here
  const processedMessage = await grepAllSlashCommands(message);
  message = processedMessage;

  // Document attachments are parsed to text up front so agent and normal chats
  // both receive their contents as context, leaving only images as attachments.
  const { parsedDocuments, imageAttachments } =
    await processDocumentAttachments(attachments);
  attachments = imageAttachments;

  if (
    await EphemeralAgentHandler.isAgentInvocation({
      message,
      workspace,
      chatMode,
    })
  ) {
    await Telemetry.sendTelemetry("agent_chat_started");

    // Initialize the EphemeralAgentHandler to handle non-continuous
    // conversations with agents since this is over REST.
    const agentHandler = new EphemeralAgentHandler({
      uuid,
      workspace,
      prompt: message,
      userId: user?.id || null,
      threadId: thread?.id || null,
      sessionId,
      attachments,
      parsedDocuments,
      reasoningEffort,
    });

    // Establish event listener that emulates websocket calls
    // in Aibitat so that we can keep the same interface in Aibitat
    // but use HTTP.
    const eventListener = new EphemeralEventListener();
    await agentHandler.init();
    await agentHandler.createAIbitat({ handler: eventListener });
    agentHandler.startAgentCluster();

    // The cluster has started and now we wait for close event since
    // this is a synchronous call for an agent, so we return everything at once.
    // After this, we conclude the call as we normally do.
    return await eventListener
      .waitForClose()
      .then(async ({ error, metrics, ...reply }) => {
        if (error) {
          await saveAgentFailure({
            workspace,
            message,
            error,
            attachments,
            chatMode,
            metrics,
            thread,
            sessionId,
            user,
          });
          return agentAbortResponse(uuid, error, metrics);
        }
        const { thoughts, textResponse, outputs, citations } = reply;

        // Merge outputs from packMessages with outputs from aibitat (contains file download metadata with proper types)
        // These are needed for the download endpoint to authorize file access
        const allOutputs = [...outputs, ...agentHandler.getPendingOutputs()];

        await WorkspaceChats.new({
          workspaceId: workspace.id,
          prompt: String(message),
          response: {
            text: textResponse,
            sources: citations,
            attachments,
            type: chatMode,
            thoughts,
            outputs: allOutputs,
            metrics,
          },
          include: true,
          threadId: thread?.id || null,
          apiSessionId: sessionId,
          user,
        });
        return {
          id: uuid,
          type: "textResponse",
          sources: citations,
          close: true,
          error: null,
          textResponse,
          thoughts,
          outputs: [...outputs, ...generatedImageOutputs(agentHandler)],
          metrics,
        };
      });
  }

  const { connector: LLMConnector, routingMetadata } =
    await resolveProviderConnector({
      workspace,
      prompt: message,
      user,
      thread,
      attachments,
      apiSessionId: sessionId,
    });

  const VectorDb = getVectorDbClass();
  const hasVectorizedSpace = await VectorDb.hasNamespace(workspace.slug);
  const embeddingsCount = await VectorDb.namespaceCount(workspace.slug);

  // User is trying to query-mode chat a workspace that has no data in it - so
  // we should exit early as no information can be found under these conditions.
  if ((!hasVectorizedSpace || embeddingsCount === 0) && chatMode === "query") {
    const textResponse =
      workspace?.queryRefusalResponse ??
      "There is no relevant information in this workspace to answer your query.";

    await WorkspaceChats.new({
      workspaceId: workspace.id,
      prompt: String(message),
      response: {
        text: textResponse,
        sources: [],
        attachments: attachments,
        type: chatMode,
        metrics: {},
      },
      threadId: thread?.id || null,
      include: false,
      apiSessionId: sessionId,
      user,
    });

    return {
      id: uuid,
      type: "textResponse",
      sources: [],
      close: true,
      error: null,
      textResponse,
      metrics: {},
    };
  }

  // If we are here we know that we are in a workspace that is:
  // 1. Chatting in "chat" mode and may or may _not_ have embeddings
  // 2. Chatting in "query" mode and has at least 1 embedding
  let contextTexts = [];
  let sources = [];
  let pinnedDocIdentifiers = [];
  const { rawHistory, chatHistory, summary } = await recentChatHistory({
    user,
    workspace,
    thread,
    apiSessionId: sessionId,
  });

  await new DocumentManager({
    workspace,
    maxTokens: LLMConnector.promptWindowLimit(),
  })
    .pinnedDocs()
    .then((pinnedDocs) => {
      pinnedDocs.forEach((doc) => {
        const { pageContent, ...metadata } = doc;
        pinnedDocIdentifiers.push(sourceIdentifier(doc));
        contextTexts.push(doc.pageContent);
        sources.push({
          text:
            pageContent.slice(0, 1_000) +
            "...continued on in source document...",
          ...metadata,
        });
      });
    });

  const threadFiles = thread
    ? await WorkspaceParsedFiles.getContextFiles(workspace, thread, user)
    : [];
  [...threadFiles, ...parsedDocuments].forEach((doc) => {
    if (doc.pageContent) {
      contextTexts.push(doc.pageContent);
      const { pageContent, ...metadata } = doc;
      sources.push({
        text:
          pageContent.slice(0, 1_000) + "...continued on in source document...",
        ...metadata,
      });
    }
  });

  const vectorSearchResults =
    embeddingsCount !== 0
      ? await VectorDb.performSimilaritySearch({
          namespace: workspace.slug,
          input: message,
          LLMConnector,
          similarityThreshold: workspace?.similarityThreshold,
          topN: workspace?.topN,
          filterIdentifiers: pinnedDocIdentifiers,
          rerank: workspace?.vectorSearchMode === "rerank",
        })
      : {
          contextTexts: [],
          sources: [],
          message: null,
        };

  // Failed similarity search if it was run at all and failed.
  if (!!vectorSearchResults.message) {
    return {
      id: uuid,
      type: "abort",
      textResponse: null,
      sources: [],
      close: true,
      error: vectorSearchResults.message,
      metrics: {},
    };
  }

  const { fillSourceWindow } = require("../helpers/chat");
  const filledSources = fillSourceWindow({
    nDocs: workspace?.topN || 4,
    searchResults: vectorSearchResults.sources,
    history: rawHistory,
    filterIdentifiers: pinnedDocIdentifiers,
  });

  // Why does contextTexts get all the info, but sources only get current search?
  // This is to give the ability of the LLM to "comprehend" a contextual response without
  // populating the Citations under a response with documents the user "thinks" are irrelevant
  // due to how we manage backfilling of the context to keep chats with the LLM more correct in responses.
  // If a past citation was used to answer the question - that is visible in the history so it logically makes sense
  // and does not appear to the user that a new response used information that is otherwise irrelevant for a given prompt.
  // TLDR; reduces GitHub issues for "LLM citing document that has no answer in it" while keep answers highly accurate.
  contextTexts = [...contextTexts, ...filledSources.contextTexts];
  sources = [...sources, ...vectorSearchResults.sources];

  // If in query mode and no context chunks are found from search, backfill, or pins -  do not
  // let the LLM try to hallucinate a response or use general knowledge and exit early
  if (chatMode === "query" && contextTexts.length === 0) {
    const textResponse =
      workspace?.queryRefusalResponse ??
      "There is no relevant information in this workspace to answer your query.";

    await WorkspaceChats.new({
      workspaceId: workspace.id,
      prompt: message,
      response: {
        text: textResponse,
        sources: [],
        attachments: attachments,
        type: chatMode,
        metrics: {},
      },
      threadId: thread?.id || null,
      include: false,
      apiSessionId: sessionId,
      user,
    });

    return {
      id: uuid,
      type: "textResponse",
      sources: [],
      close: true,
      error: null,
      textResponse,
      metrics: {},
    };
  }

  // Build the messages for the LLM. When the prompt would not leave room for
  // a response the chat is compacted, or its oldest history is dropped.
  const systemPrompt = await chatPrompt(workspace, user, {
    prompt: message,
    rawHistory,
    summary,
  });
  const messages = await fitChatMessages({
    LLMConnector,
    workspace,
    user,
    thread,
    promptArgs: {
      systemPrompt,
      userPrompt: message,
      contextTexts,
      chatHistory,
      attachments,
    },
    rawHistory,
    chatPromptOptions: { prompt: message },
    compactable: !sessionId,
  });

  // Send the text completion.
  const { textResponse, metrics: completionMetrics } =
    await LLMConnector.getChatCompletion(messages, {
      user: user,
      reasoningEffort: await resolveReasoningEffort(
        LLMConnector,
        reasoningEffort
      ),
    });
  const performanceMetrics = addChatCostToMetrics(completionMetrics, {
    routingMetadata,
    workspace,
    connector: LLMConnector,
  });

  if (!textResponse) {
    return {
      id: uuid,
      type: "abort",
      textResponse: null,
      sources: [],
      close: true,
      error: "No text completion could be completed with this input.",
      metrics: performanceMetrics,
    };
  }

  const { chat } = await WorkspaceChats.new({
    workspaceId: workspace.id,
    prompt: message,
    response: {
      text: textResponse,
      sources,
      attachments,
      type: chatMode,
      metrics: performanceMetrics,
    },
    threadId: thread?.id || null,
    apiSessionId: sessionId,
    user,
  });

  return {
    id: uuid,
    type: "textResponse",
    close: true,
    error: null,
    chatId: chat.id,
    textResponse,
    sources,
    metrics: performanceMetrics,
  };
}

/**
 * Handle streamable HTTP chunks for chats with your workspace via the developer API endpoint
 * @param {{
 * response: import("express").Response,
 *  workspace: import("@prisma/client").workspaces,
 *  message:string,
 *  mode: "automatic"|"chat"|"query",
 *  user: import("@prisma/client").users|null,
 *  thread: import("@prisma/client").workspace_threads|null,
 *  sessionId: string|null,
 *  attachments: { name: string; mime: string; contentString: string }[],
 *  contextDocuments: { title: string; pageContent: string }[],
 *  agentEventListener: EphemeralEventListener|null,
 *  onAgentReady: ((agentHandler: EphemeralAgentHandler) => Promise<void>|void)|null,
 *  userSlashCommands: boolean,
 *  reset: boolean,
 *  reasoningEffort: string|null,
 * }} parameters - userSlashCommands expands only the user's own slash command presets instead of every user's; reasoningEffort is applied only when the model supports it
 * @returns {Promise<VoidFunction>}
 */
async function streamChat({
  response,
  workspace,
  message = null,
  mode = null,
  user = null,
  thread = null,
  sessionId = null,
  attachments = [],
  contextDocuments = [],
  agentEventListener = null,
  onAgentReady = null,
  userSlashCommands = false,
  reset = false,
  reasoningEffort = null,
}) {
  const uuid = uuidv4();
  // The model router picks the model per message, so no effort is applied.
  if (usesModelRouter(workspace)) reasoningEffort = null;
  const chatMode = mode ?? workspace?.chatMode ?? "automatic";

  // If the user wants to reset the chat history we do so pre-flight
  // and continue execution. If no message is provided then the user intended
  // to reset the chat history only and we can exit early with a confirmation.
  if (reset) {
    await WorkspaceChats.markThreadHistoryInvalidV2({
      workspaceId: workspace.id,
      user_id: user?.id,
      thread_id: thread?.id ?? null, // an undefined thread_id would match (and reset) every thread in the workspace
      api_session_id: sessionId,
    });
    if (!message?.length) {
      writeResponseChunk(response, {
        id: uuid,
        type: "textResponse",
        textResponse: "Chat history was reset!",
        sources: [],
        attachments: [],
        close: true,
        error: null,
        metrics: {},
      });
      return;
    }
  }

  // Check for and process slash commands
  // Since preset commands are not supported in API calls, we can just process the message here
  message = userSlashCommands
    ? await grepUserSlashCommands(message, user)
    : await grepAllSlashCommands(message);

  // Document attachments are parsed to text up front so agent and normal chats
  // both receive their contents as context, leaving only images as attachments.
  const { parsedDocuments, imageAttachments } =
    await processDocumentAttachments(attachments);
  parsedDocuments.push(...contextDocuments);
  attachments = imageAttachments;

  if (
    await EphemeralAgentHandler.isAgentInvocation({
      message,
      workspace,
      chatMode,
    })
  ) {
    await Telemetry.sendTelemetry("agent_chat_started");

    // Initialize the EphemeralAgentHandler to handle non-continuous
    // conversations with agents since this is over REST.
    const agentHandler = new EphemeralAgentHandler({
      uuid,
      workspace,
      prompt: message,
      userId: user?.id || null,
      threadId: thread?.id || null,
      sessionId,
      attachments,
      parsedDocuments,
      reasoningEffort,
    });

    // Establish event listener that emulates websocket calls
    // in Aibitat so that we can keep the same interface in Aibitat
    // but use HTTP.
    const eventListener = agentEventListener ?? new EphemeralEventListener();
    await agentHandler.init();
    await agentHandler.createAIbitat({ handler: eventListener });
    await onAgentReady?.(agentHandler);

    agentHandler.startAgentCluster();

    // The cluster has started and now we wait for close event since
    // and stream back any results we get from agents as they come in.
    return eventListener
      .streamAgentEvents(response, uuid)
      .then(async ({ error, metrics, ...reply }) => {
        if (error) {
          await saveAgentFailure({
            workspace,
            message,
            error,
            attachments,
            chatMode,
            metrics,
            thread,
            sessionId,
            user,
          });
          return writeResponseChunk(
            response,
            agentAbortResponse(uuid, error, metrics)
          );
        }
        const { thoughts, textResponse, outputs, citations } = reply;

        // Merge outputs from packMessages with outputs from aibitat (contains file download metadata with proper types)
        // These are needed for the download endpoint to authorize file access
        const allOutputs = [...outputs, ...agentHandler.getPendingOutputs()];

        await WorkspaceChats.new({
          workspaceId: workspace.id,
          prompt: String(message),
          response: {
            text: textResponse,
            sources: citations,
            attachments: attachments,
            type: chatMode,
            thoughts,
            outputs: allOutputs,
            metrics,
          },
          include: true,
          threadId: thread?.id || null,
          apiSessionId: sessionId,
          user,
        });
        writeResponseChunk(response, {
          uuid,
          type: "finalizeResponseStream",
          textResponse,
          thoughts,
          outputs: [...outputs, ...generatedImageOutputs(agentHandler)],
          sources: citations,
          close: true,
          error: false,
          metrics,
        });
      });
  }

  const { connector: LLMConnector, routingMetadata } =
    await resolveProviderConnector({
      workspace,
      prompt: message,
      user,
      thread,
      attachments,
      apiSessionId: sessionId,
    });

  // A disconnected client (aborted request, closed connection) should stop the
  // provider generating too, not just stop us reading the response.
  abortConnectorOnClientDisconnect(response, LLMConnector);

  const VectorDb = getVectorDbClass();
  const hasVectorizedSpace = await VectorDb.hasNamespace(workspace.slug);
  const embeddingsCount = await VectorDb.namespaceCount(workspace.slug);

  // User is trying to query-mode chat a workspace that has no data in it - so
  // we should exit early as no information can be found under these conditions.
  if ((!hasVectorizedSpace || embeddingsCount === 0) && chatMode === "query") {
    const textResponse =
      workspace?.queryRefusalResponse ??
      "There is no relevant information in this workspace to answer your query.";
    writeResponseChunk(response, {
      id: uuid,
      type: "textResponse",
      textResponse,
      sources: [],
      attachments: [],
      close: true,
      error: null,
      metrics: {},
    });
    await WorkspaceChats.new({
      workspaceId: workspace.id,
      prompt: message,
      response: {
        text: textResponse,
        sources: [],
        attachments: attachments,
        type: chatMode,
        metrics: {},
      },
      threadId: thread?.id || null,
      apiSessionId: sessionId,
      include: false,
      user,
    });
    return;
  }

  // If we are here we know that we are in a workspace that is:
  // 1. Chatting in "chat" mode and may or may _not_ have embeddings
  // 2. Chatting in "query" mode and has at least 1 embedding
  let completeText;
  let metrics = {};
  let contextTexts = [];
  let sources = [];
  let pinnedDocIdentifiers = [];
  const { rawHistory, chatHistory, summary } = await recentChatHistory({
    user,
    workspace,
    thread,
    apiSessionId: sessionId,
  });

  // Look for pinned documents and see if the user decided to use this feature. We will also do a vector search
  // as pinning is a supplemental tool but it should be used with caution since it can easily blow up a context window.
  // However we limit the maximum of appended context to 80% of its overall size, mostly because if it expands beyond this
  // it will undergo prompt compression anyway to make it work. If there is so much pinned that the context here is bigger than
  // what the model can support - it would get compressed anyway and that really is not the point of pinning. It is really best
  // suited for high-context models.
  await new DocumentManager({
    workspace,
    maxTokens: LLMConnector.promptWindowLimit(),
  })
    .pinnedDocs()
    .then((pinnedDocs) => {
      pinnedDocs.forEach((doc) => {
        const { pageContent, ...metadata } = doc;
        pinnedDocIdentifiers.push(sourceIdentifier(doc));
        contextTexts.push(doc.pageContent);
        sources.push({
          text:
            pageContent.slice(0, 1_000) +
            "...continued on in source document...",
          ...metadata,
        });
      });
    });

  const threadFiles = thread
    ? await WorkspaceParsedFiles.getContextFiles(workspace, thread, user)
    : [];
  [...threadFiles, ...parsedDocuments].forEach((doc) => {
    if (doc.pageContent) {
      contextTexts.push(doc.pageContent);
      const { pageContent, ...metadata } = doc;
      sources.push({
        text:
          pageContent.slice(0, 1_000) + "...continued on in source document...",
        ...metadata,
      });
    }
  });

  const vectorSearchResults =
    embeddingsCount !== 0
      ? await VectorDb.performSimilaritySearch({
          namespace: workspace.slug,
          input: message,
          LLMConnector,
          similarityThreshold: workspace?.similarityThreshold,
          topN: workspace?.topN,
          filterIdentifiers: pinnedDocIdentifiers,
          rerank: workspace?.vectorSearchMode === "rerank",
        })
      : {
          contextTexts: [],
          sources: [],
          message: null,
        };

  // Failed similarity search if it was run at all and failed.
  if (!!vectorSearchResults.message) {
    writeResponseChunk(response, {
      id: uuid,
      type: "abort",
      textResponse: null,
      sources: [],
      close: true,
      error: vectorSearchResults.message,
      metrics: {},
    });
    return;
  }

  const { fillSourceWindow } = require("../helpers/chat");
  const filledSources = fillSourceWindow({
    nDocs: workspace?.topN || 4,
    searchResults: vectorSearchResults.sources,
    history: rawHistory,
    filterIdentifiers: pinnedDocIdentifiers,
  });

  // Why does contextTexts get all the info, but sources only get current search?
  // This is to give the ability of the LLM to "comprehend" a contextual response without
  // populating the Citations under a response with documents the user "thinks" are irrelevant
  // due to how we manage backfilling of the context to keep chats with the LLM more correct in responses.
  // If a past citation was used to answer the question - that is visible in the history so it logically makes sense
  // and does not appear to the user that a new response used information that is otherwise irrelevant for a given prompt.
  // TLDR; reduces GitHub issues for "LLM citing document that has no answer in it" while keep answers highly accurate.
  contextTexts = [...contextTexts, ...filledSources.contextTexts];
  sources = [...sources, ...vectorSearchResults.sources];

  // If in query mode and no context chunks are found from search, backfill, or pins -  do not
  // let the LLM try to hallucinate a response or use general knowledge and exit early
  if (chatMode === "query" && contextTexts.length === 0) {
    const textResponse =
      workspace?.queryRefusalResponse ??
      "There is no relevant information in this workspace to answer your query.";
    writeResponseChunk(response, {
      id: uuid,
      type: "textResponse",
      textResponse,
      sources: [],
      close: true,
      error: null,
      metrics: {},
    });

    await WorkspaceChats.new({
      workspaceId: workspace.id,
      prompt: message,
      response: {
        text: textResponse,
        sources: [],
        attachments: attachments,
        type: chatMode,
        metrics: {},
      },
      threadId: thread?.id || null,
      apiSessionId: sessionId,
      include: false,
      user,
    });
    return;
  }

  // Build the messages for the LLM. When the prompt would not leave room for
  // a response the chat is compacted, or its oldest history is dropped.
  const streamSystemPrompt = await chatPrompt(workspace, user, {
    prompt: message,
    rawHistory,
    summary,
  });
  const messages = await fitChatMessages({
    LLMConnector,
    workspace,
    user,
    thread,
    promptArgs: {
      systemPrompt: streamSystemPrompt,
      userPrompt: message,
      contextTexts,
      chatHistory,
      attachments,
    },
    rawHistory,
    chatPromptOptions: { prompt: message },
    compactable: !sessionId,
  });
  // The client stopped the request while the chat was being compacted.
  if (!messages) return;

  const resolvedReasoningEffort = await resolveReasoningEffort(
    LLMConnector,
    reasoningEffort
  );

  // If streaming is not explicitly enabled for connector
  // we do regular waiting of a response and send a single chunk.
  if (LLMConnector.streamingEnabled() !== true) {
    console.log(
      `\x1b[31m[STREAMING DISABLED]\x1b[0m Streaming is not available for ${LLMConnector.constructor.name}. Will use regular chat method.`
    );
    const { textResponse, metrics: performanceMetrics } =
      await LLMConnector.getChatCompletion(messages, {
        user: user,
        reasoningEffort: resolvedReasoningEffort,
      });
    completeText = textResponse;
    metrics = addChatCostToMetrics(performanceMetrics, {
      routingMetadata,
      workspace,
      connector: LLMConnector,
    });
    writeResponseChunk(response, {
      uuid,
      sources,
      type: "textResponseChunk",
      textResponse: completeText,
      close: true,
      error: false,
      metrics,
    });
  } else {
    const stream = await LLMConnector.streamGetChatCompletion(messages, {
      user: user,
      reasoningEffort: resolvedReasoningEffort,
    });
    completeText = await LLMConnector.handleStream(response, stream, { uuid });
    metrics = addChatCostToMetrics(stream.metrics, {
      routingMetadata,
      workspace,
      connector: LLMConnector,
    });
  }

  if (completeText?.length > 0) {
    const { chat } = await WorkspaceChats.new({
      workspaceId: workspace.id,
      prompt: message,
      response: {
        text: completeText,
        sources,
        type: chatMode,
        metrics,
        attachments,
      },
      threadId: thread?.id || null,
      apiSessionId: sessionId,
      user,
    });

    writeResponseChunk(response, {
      uuid,
      type: "finalizeResponseStream",
      close: true,
      error: false,
      chatId: chat.id,
      metrics,
      sources,
    });
    return;
  }

  writeResponseChunk(response, {
    uuid,
    type: "finalizeResponseStream",
    close: true,
    error: false,
  });
  return;
}

module.exports.ApiChatHandler = {
  chatSync,
  streamChat,
};
