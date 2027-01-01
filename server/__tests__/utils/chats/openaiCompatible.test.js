/* eslint-env jest, node */
const { OpenAICompatibleChat } = require('../../../utils/chats/openaiCompatible');
const { WorkspaceChats } = require('../../../models/workspaceChats');
const { getVectorDbClass, getLLMProvider, resolveProviderConnector } = require('../../../utils/helpers');
const { extractTextContent, extractAttachments } = require('../../../endpoints/api/openai/helpers');
const { handleDefaultStreamResponseV2 } = require('../../../utils/helpers/chat/responses');
const { capabilityCache } = require('../../../utils/helpers/reasoningEffort');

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

  describe.each(['chatSync', 'streamChat'])('%s model routing', (method) => {
    test.each([
      [[], 1],
      [['user', 'assistant'], 2],
      [['user', 'user'], 3],
      [['user', 'assistant', 'user', 'assistant'], 3],
      [['user', 'user', 'assistant', 'tool', 'assistant'], 3],
    ])('counts prior user messages in %j plus the current prompt', async (roles, count) => {
      const history = roles.map((role) => ({ role, content: 'Previous message' }));
      await OpenAICompatibleChat[method]({
        workspace: mockWorkspace,
        response: mockResponse,
        systemPrompt: 'You are a helpful assistant',
        history,
        prompt: 'Next question',
      });

      expect(resolveProviderConnector).toHaveBeenCalledWith(
        expect.objectContaining({
          messageCountOverride: count,
          chatHistoryOverride: { rawHistory: history, chatHistory: history },
        })
      );
    });
  });

  test.each([
    [{ truncated: true }, 'length'],
    [{}, 'stop'],
  ])('reports why a streamed reply ended for metrics %j', async (metrics, reason) => {
    mockLLMConnector.streamGetChatCompletion.mockResolvedValue({ metrics });
    await OpenAICompatibleChat.streamChat({ workspace: mockWorkspace, prompt: 'Hello', response: mockResponse });
    const lastChunk = mockResponse.write.mock.calls.at(-1)[0];
    expect(JSON.parse(lastChunk.replace(/^data: /, '')).choices[0].finish_reason).toBe(reason);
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
  });

  describe.each([
    ['chatSync', 'getChatCompletion', true],
    ['streamChat', 'streamGetChatCompletion', true],
    ['streamChat', 'getChatCompletion', false],
  ])('%s reasoning effort via %s', (chat, completion, streaming) => {
    test.each([
      ['sends a level the model supports', 'low', 'low'],
      ['drops a level the model does not support', 'max', null],
      ['sends no level when none is requested', undefined, null],
      ['sends no level through the model router', 'low', null, 'anythingllm-router'],
    ])('%s', async (_, reasoningEffort, expected, chatProvider = null) => {
      capabilityCache.clear();
      mockLLMConnector.model = 'test-model';
      mockLLMConnector.streamingEnabled.mockReturnValue(streaming);
      mockLLMConnector.getModelCapabilities = jest.fn().mockResolvedValue({
        reasoning: true,
        reasoningOptions: ['off', 'low', 'high'],
      });

      await OpenAICompatibleChat[chat]({
        workspace: { ...mockWorkspace, chatProvider },
        response: mockResponse,
        prompt: 'Hello world',
        systemPrompt: 'You are a helpful assistant',
        reasoningEffort,
      });

      expect(mockLLMConnector[completion]).toHaveBeenCalledWith(
        expect.anything(),
        { reasoningEffort: expected }
      );
    });
  });
});
