const { BaseImageGenerator } = require("../base");

/**
 * GenMagic image generation and editing through its OpenAI-compatible Images API.
 * https://genmagic.co/developers
 */
class GenMagicImageGenerator extends BaseImageGenerator {
  constructor() {
    if (!process.env.IMAGE_GEN_GENMAGIC_API_KEY)
      throw new Error("No GenMagic image generation API key was set.");
    const { OpenAI: OpenAIApi } = require("openai");
    super({
      client: new OpenAIApi({
        baseURL: "https://genmagic.co/api/v1",
        apiKey: process.env.IMAGE_GEN_GENMAGIC_API_KEY,
        // Requests are not idempotent - GenMagic bills per generated image.
        maxRetries: 0,
      }),
      model:
        process.env.IMAGE_GEN_MODEL_PREF || "black-forest-labs/flux-3-1-image",
      className: "GenMagicImageGenerator",
    });
  }

  imageFieldName(count) {
    return count > 1 ? "image[]" : "image";
  }
}

module.exports = { GenMagicImageGenerator };
