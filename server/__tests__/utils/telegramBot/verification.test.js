/* eslint-env jest */
const {
  approvedUser,
  approverIdOf,
  canRespond,
  isVerified,
} = require("../../../utils/telegramBot/utils/verification");

const config = (respond_to, approved_users = []) => ({
  respond_to,
  approved_users,
});

describe("approvedUser and isVerified", () => {
  const approved = ["legacy-chat", { chatId: "-1001", userId: "7" }];

  it("finds an approval in both stored formats", () => {
    expect(approvedUser(approved, "legacy-chat")).toBe("legacy-chat");
    expect(approvedUser(approved, -1001)).toEqual({
      chatId: "-1001",
      userId: "7",
    });
    expect(approvedUser(approved, "missing")).toBeNull();
    expect(approvedUser(undefined, 1)).toBeNull();
  });

  it("keeps isVerified a boolean of that lookup", () => {
    expect(isVerified(approved, "legacy-chat")).toBe(true);
    expect(isVerified(approved, "missing")).toBe(false);
  });
});

describe("approverIdOf", () => {
  it("prefers the stored Telegram user id", () => {
    expect(approverIdOf({ chatId: "-1001", userId: "7" }, -1001)).toBe("7");
  });

  it("falls back to the chat id of older approvals", () => {
    expect(approverIdOf({ chatId: "42" }, 42)).toBe("42");
    expect(approverIdOf("42", 42)).toBe("42");
    expect(approverIdOf(null, 42)).toBe("42");
  });
});

describe("canRespond", () => {
  it("lets anyone in an approved chat use the bot by default", () => {
    const approved = [{ chatId: "-1001", userId: "7" }];
    expect(canRespond(config(undefined, approved), {
      chatId: -1001,
      fromId: 8,
    })).toBe(true);
    expect(canRespond(config("chat", approved), {
      chatId: -1001,
      fromId: 8,
    })).toBe(true);
  });

  it("only lets the approver use the bot in approver mode", () => {
    const approved = [{ chatId: "-1001", userId: "7" }];
    expect(canRespond(config("approver", approved), {
      chatId: -1001,
      fromId: 7,
    })).toBe(true);
    expect(canRespond(config("approver", approved), {
      chatId: -1001,
      fromId: 8,
    })).toBe(false);
  });

  it("matches on the user id, not the chat id, in a group", () => {
    const approved = [{ chatId: "-1001", userId: "7" }];
    // The chat id of a group is negative and never the sender's id.
    expect(canRespond(config("approver", approved), {
      chatId: -1001,
      fromId: "-1001",
    })).toBe(false);
  });

  it("keeps working for private chats approved before the user id was stored", () => {
    expect(canRespond(config("approver", ["42"]), {
      chatId: 42,
      fromId: 42,
    })).toBe(true);
    expect(canRespond(config("approver", [{ chatId: "42" }]), {
      chatId: 42,
      fromId: 42,
    })).toBe(true);
  });

  it("does not let an old group approval through in approver mode", () => {
    // There is no way to know who approved it, so it has to be paired again.
    expect(canRespond(config("approver", ["-1001"]), {
      chatId: -1001,
      fromId: 7,
    })).toBe(false);
  });

  it("requires an approval", () => {
    expect(canRespond(config("chat"), { chatId: 1, fromId: 1 })).toBe(false);
    expect(canRespond(config("approver"), { chatId: 1, fromId: 1 })).toBe(
      false
    );
  });

  it("ignores a sender without a user id in approver mode", () => {
    const approved = [{ chatId: "-1001", userId: "7" }];
    expect(canRespond(config("approver", approved), { chatId: -1001 })).toBe(
      false
    );
    expect(
      canRespond(config("approver", approved), {
        chatId: -1001,
        fromId: null,
      })
    ).toBe(false);
  });
});
