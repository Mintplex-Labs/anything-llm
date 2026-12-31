export const CMD_REGEX = /[^\p{L}\p{M}\p{N}_-]/gu;

// Built-in commands reserved for system use. A preset command cannot
// exactly match one of these, but may extend one (eg: /reset-all is valid).
export const RESERVED_COMMANDS = ["/reset", "/img", "/compact"];
export function isReservedCommand(command = "") {
  return RESERVED_COMMANDS.includes(String(command).toLowerCase());
}
