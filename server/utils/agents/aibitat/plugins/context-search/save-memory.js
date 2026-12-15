const { Memory } = require("../../../../../models/memory");
const { Deduplicator } = require("../../utils/dedupe");
const { SAVE_MEMORY, enabledFeatures, memoryOwner } = require("./lib.js");

module.exports.SaveMemory = {
  name: SAVE_MEMORY,
  plugin: function () {
    return {
      name: SAVE_MEMORY,
      setup(aibitat) {
        aibitat.function({
          super: aibitat,
          tracker: new Deduplicator(),
          name: this.name,
          description:
            "Save a fact or preference about the user or this workspace so it is remembered in future chats. Use this only when the user explicitly asks you to remember or save something. If the user only mentions a fact without asking, do not save it.",
          examples: [
            {
              prompt: "Remember that I prefer Python over JavaScript",
              call: JSON.stringify({
                content: "User prefers Python over JavaScript",
              }),
            },
            {
              prompt: "Keep in mind that this project ships on March 3rd",
              call: JSON.stringify({
                content: "The project ships on March 3rd",
              }),
            },
          ],
          parameters: {
            $schema: "http://json-schema.org/draft-07/schema#",
            type: "object",
            properties: {
              content: {
                type: "string",
                description:
                  'The information to keep, as one short sentence with the specific details from this chat. Refer to the user as "User". It must make sense on its own in a future chat.',
              },
            },
            required: ["content"],
            additionalProperties: false,
          },
          handler: async function ({ content = "" }) {
            try {
              content = String(content ?? "").trim();
              if (!content) return "No content was provided to remember.";

              const { isDuplicate } = this.tracker.isDuplicate(this.name, {
                content,
              });
              if (isDuplicate) return "This was already saved to memory.";

              if (!(await enabledFeatures()).saveMemory)
                return "Nothing was saved. Saving memories is turned off. Let the user know.";

              const { invocation } = this.super.handlerProps;
              const { allowed, userId } = await memoryOwner(invocation);
              if (!allowed || !invocation.workspace)
                return "Nothing was saved. Memories are not available in this chat. Let the user know.";

              const { memory, message } = await Memory.create({
                userId,
                workspaceId: invocation.workspace.id,
                scope: "workspace",
                content,
              });
              if (!memory) {
                this.super.introspect(
                  `${this.caller}: I could not save that to memory. ${message}`
                );
                return `Nothing was saved. ${message} Let the user know. If the limit was reached, they can delete a memory from the Memories sidebar to make room.`;
              }

              this.tracker.trackRun(this.name, { content });
              this.super.introspect(
                `${this.caller}: Saved to this workspace's memories: "${content}"`
              );
              return "Saved to this workspace's memories. There is nothing else to do.";
            } catch (error) {
              this.super.handlerProps.log(
                `${this.name} raised an error. ${error.message}`
              );
              return `Nothing was saved. Let the user know this action was not successful. ${error.message}`;
            }
          },
        });
      },
    };
  },
};
