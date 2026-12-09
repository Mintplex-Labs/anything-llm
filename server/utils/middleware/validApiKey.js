const { ApiKey } = require("../../models/apiKeys");
const { SystemSettings } = require("../../models/systemSettings");
const { authorize } = require("./apiKeyScopes");

/**
 * Validates the api key, then that its scopes permit the matched route.
 */
async function validApiKey(request, response, next) {
  const multiUserMode = await SystemSettings.isMultiUserMode();
  response.locals.multiUserMode = multiUserMode;

  const auth = request.header("Authorization");
  const bearerKey = auth ? auth.split(" ")[1] : null;
  if (!bearerKey) {
    response.status(403).json({
      error: "No valid api key found.",
    });
    return;
  }

  let apiKey;
  try {
    apiKey = await ApiKey.getBySecret(bearerKey);
  } catch (error) {
    console.error("Could not validate API key:", error.message);
    response.set("Retry-After", "5").status(503).json({
      error: "Could not validate the API key right now. Please try again.",
    });
    return;
  }

  if (!apiKey) {
    response.status(403).json({
      error: "No valid api key found.",
    });
    return;
  }

  response.locals.apiKey = apiKey;

  const denial = await authorize(request, response);
  if (denial) return response.status(denial.status).json(denial.body);
  next();
}

module.exports = {
  validApiKey,
};
