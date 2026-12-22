const {
  getVectorDbClass,
  resolveProviderConnector,
} = require("../../../../helpers");
const { searchMemories } = require("../../../../memories");
const { Deduplicator } = require("../../utils/dedupe");
const { enabledFeatures, memoryOwner } = require("./lib.js");

module.exports.ContextSearch = {
  name: "context-search",
  plugin: function () {
    return {
      name: "context-search",
      setup(aibitat) {
        aibitat.function({
          super: aibitat,
          tracker: new Deduplicator(),
          name: this.name,
          description:
            "Search the documents embedded in this workspace, and what is remembered about the user and this workspace, for information relevant to a query. Use this to find answers in the user's files or saved memories. Returns only the passages that match the query, not whole documents.",
          examples: [
            {
              prompt: "Check my files for information about the project",
              call: JSON.stringify({
                query: "<project information to search for>",
              }),
            },
            {
              prompt: "What do you know about Plato's motives?",
              call: JSON.stringify({
                query: "What are the facts about Plato's motives?",
              }),
            },
          ],
          parameters: {
            $schema: "http://json-schema.org/draft-07/schema#",
            type: "object",
            properties: {
              query: {
                type: "string",
                description: "The plain text to search for.",
              },
            },
            required: ["query"],
            additionalProperties: false,
          },
          handler: async function ({ query = "" }) {
            try {
              if (!query) return "No query was provided to search for.";

              const { isDuplicate } = this.tracker.isDuplicate(this.name, {
                query,
              });
              if (isDuplicate)
                return `This was a duplicated call and it's output will be ignored.`;

              if (!this.super.handlerProps.invocation?.workspace)
                return "There is nothing to search. This chat has no workspace.";

              const { documents, memories } = await enabledFeatures();
              if (!documents && !memories)
                return "There is nothing to search. Every context search source is turned off.";

              const results = (
                await Promise.all([
                  documents ? this.searchDocuments(query) : null,
                  memories ? this.searchMemories(query) : null,
                ])
              ).filter(Boolean);
              this.tracker.trackRun(this.name, { query });

              if (results.length === 0) {
                this.super.introspect(
                  `${this.caller}: I didn't find anything locally that would help answer this question.`
                );
                return "There was no additional context found for that query. We should search the web for this information.";
              }
              return results.join("\n\n");
            } catch (error) {
              console.log(error);
              return `There was an error while calling the function. ${error.message}`;
            }
          },

          /**
           * Search the documents embedded in the workspace.
           * @param {string} query
           * @returns {Promise<string|null>} null when nothing matched
           */
          searchDocuments: async function (query) {
            try {
              const workspace = this.super.handlerProps.invocation.workspace;
              const { connector: LLMConnector } =
                await resolveProviderConnector({
                  workspace,
                  prompt: query,
                });
              const vectorDB = getVectorDbClass();
              const {
                contextTexts = [],
                sources = [],
                message,
              } = await vectorDB.performSimilaritySearch({
                namespace: workspace.slug,
                input: query,
                LLMConnector,
                similarityThreshold: workspace?.similarityThreshold ?? 0.25,
                topN: workspace?.topN ?? 4,
                rerank: workspace?.vectorSearchMode === "rerank",
              });
              if (message) return message;
              if (contextTexts.length === 0) return null;

              this.super.introspect(
                `${this.caller}: Found ${contextTexts.length} additional piece of context to help answer this question.`
              );
              this.super.addCitation?.(sources);
              return `Additional context for query:\n${contextTexts.join("\n\n")}`;
            } catch (error) {
              this.super.handlerProps.log(
                `context-search.searchDocuments raised an error. ${error.message}`
              );
              return `An error was raised while searching the vector database. ${error.message}`;
            }
          },

          /**
           * Search the user's global memories and their memories in this workspace.
           * @param {string} query
           * @returns {Promise<string|null>} null when nothing matched
           */
          searchMemories: async function (query) {
            try {
              const { invocation } = this.super.handlerProps;
              const { allowed, userId } = await memoryOwner(invocation);
              if (!allowed) return null;

              const memories = await searchMemories({
                userId,
                workspaceId: invocation.workspace.id,
                query,
              });
              if (memories.length === 0) return null;

              this.super.introspect(
                `${this.caller}: Found ${memories.length} related ${memories.length === 1 ? "memory" : "memories"}.`
              );
              return `Related memories:\n${memories.map((m) => `- ${m.content}`).join("\n")}`;
            } catch (error) {
              this.super.handlerProps.log(
                `context-search.searchMemories raised an error. ${error.message}`
              );
              return `An error was raised while searching memories. ${error.message}`;
            }
          },
        });
      },
    };
  },
};
