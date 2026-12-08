/* eslint-env jest, node */
const { OpenAICompatibleChat } = require('../../../utils/chats/openaiCompatible');
const { WorkspaceChats } = require('../../../models/workspaceChats');
const { getVectorDbClass, getLLMProvider, resolveProviderConnector } = require('../../../utils/helpers');
const { extractTextContent, extractAttachments } = require('../../../endpoints/api/openai/helpers');
const { handleDefaultStreamResponseV2 } = require('../../../utils/helpers/chat/responses');

// Mock dependencies
jest.mock('../../../models/workspaceChats');
jest.mock('../../../utils/helpers');
jest.mock('../../../utils/DocumentManager', () => ({
  DocumentManager: class {
    constructor() {
      this.pinnedDocs = jest.fn().mockResolvedValue([]);
    }
  }
}));

describe('OpenAICompatibleChat', () => {
  let mockWorkspace;
  let mockVectorDb;
  let mockLLMConnector;
  let mockResponse;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Setup mock workspace
    mockWorkspace = {
      id: 1,
      slug: 'test-workspace',
      chatMode: 'chat',
      chatProvider: 'openai',
      chatModel: 'gpt-4',
    };

    // Setup mock VectorDb
    mockVectorDb = {
      hasNamespace: jest.fn().mockResolvedValue(true),
      namespaceCount: jest.fn().mockResolvedValue(1),
      performSimilaritySearch: jest.fn().mockResolvedValue({
        contextTexts: [],
        sources: [],
        message: null,
      }),
    };
    getVectorDbClass.mockReturnValue(mockVectorDb);

    // Setup mock LLM connector
    mockLLMConnector = {
      promptWindowLimit: jest.fn().mockReturnValue(4000),
      compressMessages: jest.fn().mockResolvedValue([]),
      getChatCompletion: jest.fn().mockResolvedValue({
        textResponse: 'Mock response',
        metrics: {},
      }),
      streamingEnabled: jest.fn().mockReturnValue(true),
      streamGetChatCompletion: jest.fn().mockResolvedValue({
        metrics: {},
      }),
      handleStream: jest.fn().mockResolvedValue('Mock streamed response'),
    };
    getLLMProvider.mockReturnValue(mockLLMConnector);
    resolveProviderConnector.mockResolvedValue({
      connector: mockLLMConnector,
      routingMetadata: null,
      prefetchedContext: null,
    });

    // Setup WorkspaceChats mock
    WorkspaceChats.new.mockResolvedValue({ chat: { id: 'mock-chat-id' } });

    // Setup mock response object for streaming
    mockResponse = {
      write: jest.fn(),
    };
  });

  describe('chatSync', () => {
    test('should handle OpenAI vision multimodal messages', async () => {
      const multiModalPrompt = [
        {
          type: 'text',
          text: 'What do you see in this image?'
        },
        {
          type: 'image_url',
          image_url: {
            url: 'data:image/png;base64,abc123',
            detail: 'low'
          }
        }
      ];

      const prompt = extractTextContent(multiModalPrompt);
      const attachments = extractAttachments(multiModalPrompt);
      const result = await OpenAICompatibleChat.chatSync({
        workspace: mockWorkspace,
        prompt,
        attachments,
        systemPrompt: 'You are a helpful assistant',
        history: [
          { role: 'user', content: 'Previous message' },
          { role: 'assistant', content: 'Previous response' }
        ],
        temperature: 0.7
      });

      // Verify chat was saved with correct format
      expect(WorkspaceChats.new).toHaveBeenCalledWith(
        expect.objectContaining({
          workspaceId: mockWorkspace.id,
          prompt: multiModalPrompt[0].text,
          response: expect.objectContaining({
            text: 'Mock response',
            attachments: [{
              name: 'uploaded_image_0',
              mime: 'image/png',
              contentString: multiModalPrompt[1].image_url.url
            }]
          })
        })
      );

      // Verify response format
      expect(result).toEqual(
        expect.objectContaining({
          object: 'chat.completion',
          choices: expect.arrayContaining([
            expect.objectContaining({
              message: expect.objectContaining({
                role: 'assistant',
                content: 'Mock response',
              }),
            }),
          ]),
        })
      );
    });

    test('should handle regular text messages in OpenAI format', async () => {
      const promptString = 'Hello world';
      const result = await OpenAICompatibleChat.chatSync({
        workspace: mockWorkspace,
        prompt: promptString,
        systemPrompt: 'You are a helpful assistant',
        history: [
          { role: 'user', content: 'Previous message' },
          { role: 'assistant', content: 'Previous response' }
        ],
        temperature: 0.7
      });

      // Verify chat was saved without attachments
      expect(WorkspaceChats.new).toHaveBeenCalledWith(
        expect.objectContaining({
          workspaceId: mockWorkspace.id,
          prompt: promptString,
          response: expect.objectContaining({
            text: 'Mock response',
            attachments: []
          })
        })
      );

      expect(result).toBeTruthy();
    });
  });

  describe('streamChat', () => {
    test('should handle OpenAI vision multimodal messages in streaming mode', async () => {
      const multiModalPrompt = [
        {
          type: 'text',
          text: 'What do you see in this image?'
        },
        {
          type: 'image_url',
          image_url: {
            url: 'data:image/png;base64,abc123',
            detail: 'low'
          }
        }
      ];

      const prompt = extractTextContent(multiModalPrompt);
      const attachments = extractAttachments(multiModalPrompt);
      await OpenAICompatibleChat.streamChat({
        workspace: mockWorkspace,
        response: mockResponse,
        prompt,
        attachments,
        systemPrompt: 'You are a helpful assistant',
        history: [
          { role: 'user', content: 'Previous message' },
          { role: 'assistant', content: 'Previous response' }
        ],
        temperature: 0.7
      });

      // Verify streaming was handled
      expect(mockLLMConnector.streamGetChatCompletion).toHaveBeenCalled();
      expect(mockLLMConnector.handleStream).toHaveBeenCalled();

      // Verify chat was saved with attachments
      expect(WorkspaceChats.new).toHaveBeenCalledWith(
        expect.objectContaining({
          workspaceId: mockWorkspace.id,
          prompt: multiModalPrompt[0].text,
          response: expect.objectContaining({
            text: 'Mock streamed response',
            attachments: [{
              name: 'uploaded_image_0',
              mime: 'image/png',
              contentString: multiModalPrompt[1].image_url.url
            }]
          })
        })
      );
    });

    test('should handle regular text messages in streaming mode', async () => {
      const promptString = 'Hello world';
      await OpenAICompatibleChat.streamChat({
        workspace: mockWorkspace,
        response: mockResponse,
        prompt: promptString,
        systemPrompt: 'You are a helpful assistant',
        history: [
          { role: 'user', content: 'Previous message' },
          { role: 'assistant', content: 'Previous response' }
        ],
        temperature: 0.7
      });

      // Verify streaming was handled
      expect(mockLLMConnector.streamGetChatCompletion).toHaveBeenCalled();
      expect(mockLLMConnector.handleStream).toHaveBeenCalled();

      // Verify chat was saved without attachments
      expect(WorkspaceChats.new).toHaveBeenCalledWith(
        expect.objectContaining({
          workspaceId: mockWorkspace.id,
          prompt: promptString,
          response: expect.objectContaining({
            text: 'Mock streamed response',
            attachments: []
          })
        })
      );
    });

    test('should preserve literal data: prefixes in streamed text', async () => {
      const upstream = (async function* () {
        yield { choices: [{ delta: { content: 'before ' }, finish_reason: null }] };
        yield { choices: [{ delta: { content: 'data: value' }, finish_reason: null }] };
        yield { choices: [{ delta: { content: ' after' }, finish_reason: null }] };
        yield { choices: [{ delta: {}, finish_reason: 'stop' }] };
      })();
      upstream.endMeasurement = jest.fn();
      mockLLMConnector.streamGetChatCompletion.mockResolvedValue(upstream);
      mockLLMConnector.handleStream.mockImplementation(handleDefaultStreamResponseV2);

      await OpenAICompatibleChat.streamChat({
        workspace: mockWorkspace,
        response: mockResponse,
        prompt: 'Show a YAML data field.',
        systemPrompt: 'You are a helpful assistant',
      });

      const choices = mockResponse.write.mock.calls.map(
        ([frame]) => JSON.parse(frame.slice('data: '.length)).choices[0]
      );
      expect(choices.map(({ delta }) => delta.content).join('')).toBe(
        'before data: value after'
      );
      expect(choices.at(-1).finish_reason).toBe('stop');
    });

    describe('a failing provider', () => {
      // Reads the written frames the way the OpenAI Node SDK reads a stream.
      async function readWithOpenAISDK() {
        const { Stream } = require('openai/streaming');
        const frames = mockResponse.write.mock.calls.map(([frame]) => frame);
        const stream = Stream.fromSSEResponse(
          new Response(frames.join('')),
          new AbortController()
        );
        let text = '';
        for await (const chunk of stream)
          text += chunk.choices[0].delta.content ?? '';
        return text;
      }
      const chat = () =>
        OpenAICompatibleChat.streamChat({
          workspace: mockWorkspace,
          response: mockResponse,
          prompt: 'Hello',
          systemPrompt: 'You are a helpful assistant',
        });
      function streamFrom(chunks, error = null) {
        const upstream = (async function* () {
          yield* chunks;
          if (error) throw error;
        })();
        upstream.endMeasurement = jest.fn();
        return upstream;
      }
      const openAIChunks = [
        { choices: [{ delta: { content: 'Hi ' }, finish_reason: null }] },
        { choices: [{ delta: { content: 'there' }, finish_reason: 'stop' }] },
      ];

      test('reports an error thrown before the reply starts', async () => {
        mockLLMConnector.streamGetChatCompletion.mockRejectedValue(
          new Error('model "llama3.2" not found, try pulling it first')
        );

        await expect(chat()).rejects.toThrow('not found');
        await expect(readWithOpenAISDK()).rejects.toThrow(
          'model "llama3.2" not found, try pulling it first'
        );
        expect(WorkspaceChats.new).not.toHaveBeenCalled();
      });

      test('reports a thrown document search failure', async () => {
        mockVectorDb.performSimilaritySearch.mockRejectedValue(
          new Error('connect ECONNREFUSED 127.0.0.1:6333')
        );

        await expect(chat()).rejects.toThrow('ECONNREFUSED');
        await expect(readWithOpenAISDK()).rejects.toThrow(
          'connect ECONNREFUSED 127.0.0.1:6333'
        );
      });

      test('reports an abort chunk sent midway', async () => {
        mockLLMConnector.streamGetChatCompletion.mockResolvedValue(
          streamFrom(openAIChunks.slice(0, 1), new Error('Connection error.'))
        );
        mockLLMConnector.handleStream.mockImplementation(handleDefaultStreamResponseV2);

        await chat();
        await expect(readWithOpenAISDK()).rejects.toThrow('Connection error.');
      });

      test('reports the error chunk Ollama sends midway', async () => {
        process.env.OLLAMA_BASE_PATH = 'http://127.0.0.1:11434';
        const { OllamaAILLM } = require('../../../utils/AiProviders/ollama');
        jest.spyOn(OllamaAILLM.contextWindows, 'ensure').mockResolvedValue();
        const ollama = new OllamaAILLM({}, 'llama3.2');
        mockLLMConnector.streamGetChatCompletion.mockResolvedValue(
          streamFrom(
            [{ message: { content: 'Partial ' }, done: false }],
            new Error('an error was encountered while running the model: unexpected EOF')
          )
        );
        mockLLMConnector.handleStream.mockImplementation((...args) =>
          ollama.handleStream(...args)
        );

        await chat();
        await expect(readWithOpenAISDK()).rejects.toThrow(
          'Ollama:streaming - could not stream chat. an error was encountered while running the model: unexpected EOF'
        );
      });

      test('reports a provider with streaming turned off', async () => {
        mockLLMConnector.streamingEnabled.mockReturnValue(false);

        await chat();
        await expect(readWithOpenAISDK()).rejects.toThrow(
          'Streaming is not available for the connected LLM Provider'
        );
      });

      test('keeps a complete reply when saving the chat returns no row', async () => {
        WorkspaceChats.new.mockResolvedValue({ chat: null, message: 'database is locked' });
        mockLLMConnector.streamGetChatCompletion.mockResolvedValue(streamFrom(openAIChunks));
        mockLLMConnector.handleStream.mockImplementation(handleDefaultStreamResponseV2);

        await expect(chat()).resolves.toBeUndefined();
        await expect(readWithOpenAISDK()).resolves.toBe('Hi there');
      });

      test('still reads a stream that finishes normally', async () => {
        mockLLMConnector.streamGetChatCompletion.mockResolvedValue(streamFrom(openAIChunks));
        mockLLMConnector.handleStream.mockImplementation(handleDefaultStreamResponseV2);

        await expect(chat()).resolves.toBeUndefined();
        await expect(readWithOpenAISDK()).resolves.toBe('Hi there');
        expect(WorkspaceChats.new).toHaveBeenCalled();
      });
    });
  });
});
