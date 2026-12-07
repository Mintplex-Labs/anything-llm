// Child process for LocalWhisper.processFile(): runs one transcription and exits.
require("../logger")();

process.once("message", async ({ fullFilePath, filename, options }) => {
  let result;
  try {
    const { LocalWhisper } = require("./localWhisper");
    result = await new LocalWhisper({ options }).transcribe(
      fullFilePath,
      filename
    );
  } catch (error) {
    result = { content: null, error: error.message };
  }
  process.send(result, () => process.exit(0));
});
