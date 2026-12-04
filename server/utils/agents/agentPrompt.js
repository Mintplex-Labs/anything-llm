function agentLoopPrompt(message = "") {
  const stripped = String(message)
    .replace(/^@agent\s*/, "")
    .trim();
  if (!stripped) return "Hello!";
  return stripped;
}

function stripStoredAgentPrefix(storedPrompt) {
  if (typeof storedPrompt !== "string" || !storedPrompt.startsWith("@agent"))
    return storedPrompt;
  return agentLoopPrompt(storedPrompt);
}

module.exports = {
  agentLoopPrompt,
  stripStoredAgentPrefix,
};
