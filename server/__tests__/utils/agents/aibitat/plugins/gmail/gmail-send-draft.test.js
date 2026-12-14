/* eslint-env jest */
jest.mock(
  "../../../../../../utils/agents/aibitat/plugins/gmail/lib.js",
  () => ({
    getDraft: jest.fn(),
    sendDraft: jest.fn(),
  })
);

const gmailLib = require("../../../../../../utils/agents/aibitat/plugins/gmail/lib.js");
const {
  GmailSendDraft,
} = require("../../../../../../utils/agents/aibitat/plugins/gmail/drafts/gmail-send-draft.js");

const DRAFT_ID = "r123456";
const DRAFT = {
  draftId: DRAFT_ID,
  to: "alice@example.com",
  cc: "casey@example.com",
  bcc: "bea@example.com",
  subject: "Draft v1",
  body: "Draft v1",
  attachments: [{ name: "notes.txt", data: "raw-file-bytes" }],
};

function setup(requestToolApproval) {
  const aibitat = {
    introspect: jest.fn(),
    handlerProps: { log: jest.fn() },
    function(config) {
      aibitat.fn = config;
    },
  };
  if (requestToolApproval) aibitat.requestToolApproval = requestToolApproval;
  GmailSendDraft.plugin.call(GmailSendDraft).setup(aibitat);
  return { handler: aibitat.fn.handler.bind(aibitat.fn) };
}

function approve() {
  return jest.fn(async () => ({ approved: true, message: "approved" }));
}

beforeEach(() => {
  gmailLib.getDraft.mockReset();
  gmailLib.sendDraft.mockReset();
  gmailLib.sendDraft.mockResolvedValue({
    success: true,
    data: { messageId: "msg-1", threadId: "thread-1" },
  });
});

describe("gmail-send-draft", () => {
  test("sends the draft when the previewed fields are unchanged", async () => {
    gmailLib.getDraft.mockResolvedValue({ success: true, data: DRAFT });
    const requestToolApproval = approve();
    const { handler } = setup(requestToolApproval);

    const result = await handler({ draftId: DRAFT_ID });

    expect(requestToolApproval).toHaveBeenCalledWith({
      skillName: "gmail-send-draft",
      description: `Send Gmail draft "${DRAFT_ID}" - This will send the email immediately`,
      payload: {
        draftId: DRAFT_ID,
        to: "alice@example.com",
        cc: "casey@example.com",
        bcc: "bea@example.com",
        subject: "Draft v1",
        body: "Draft v1",
      },
    });
    const [previewAt, approvalAt, recheckAt] = [
      gmailLib.getDraft.mock.invocationCallOrder[0],
      requestToolApproval.mock.invocationCallOrder[0],
      gmailLib.getDraft.mock.invocationCallOrder[1],
    ];
    const sentAt = gmailLib.sendDraft.mock.invocationCallOrder[0];
    expect(previewAt).toBeLessThan(approvalAt);
    expect(approvalAt).toBeLessThan(recheckAt);
    expect(recheckAt).toBeLessThan(sentAt);
    expect(gmailLib.sendDraft).toHaveBeenCalledWith(DRAFT_ID);
    expect(result).toBe(
      "Successfully sent Gmail draft:\n" +
        "Message ID: msg-1\n" +
        "Thread ID: thread-1\n\n" +
        "The email has been sent and removed from drafts."
    );
  });

  test.each([
    ["body", "Draft v2"],
    ["subject", "A different subject"],
    ["to", "mallory@example.com"],
    ["cc", "other@example.com"],
    ["bcc", "hidden@example.com"],
  ])(
    "does not send when %s changed after the preview",
    async (field, value) => {
      gmailLib.getDraft
        .mockResolvedValueOnce({ success: true, data: DRAFT })
        .mockResolvedValueOnce({
          success: true,
          data: { ...DRAFT, [field]: value },
        });
      const { handler } = setup(approve());

      const result = await handler({ draftId: DRAFT_ID });

      expect(gmailLib.sendDraft).not.toHaveBeenCalled();
      expect(result).toBe(
        "The Gmail draft changed since the preview and was not sent. Review the draft again before sending."
      );
    }
  );

  test("does not send when an attachment was added after the preview", async () => {
    gmailLib.getDraft
      .mockResolvedValueOnce({ success: true, data: DRAFT })
      .mockResolvedValueOnce({
        success: true,
        data: {
          ...DRAFT,
          attachments: [{ name: "notes.txt" }, { name: "invoice.pdf" }],
        },
      });
    const { handler } = setup(approve());

    const result = await handler({ draftId: DRAFT_ID });

    expect(gmailLib.sendDraft).not.toHaveBeenCalled();
    expect(result).toContain("changed since the preview");
    expect(result).toContain("was not sent");
  });

  test("does not send when the draft cannot be re-read after approval", async () => {
    gmailLib.getDraft
      .mockResolvedValueOnce({ success: true, data: DRAFT })
      .mockResolvedValueOnce({
        success: false,
        error: "Connection to Gmail timed out",
      });
    const requestToolApproval = approve();
    const { handler } = setup(requestToolApproval);

    const result = await handler({ draftId: DRAFT_ID });

    expect(requestToolApproval).toHaveBeenCalledTimes(1);
    expect(gmailLib.sendDraft).not.toHaveBeenCalled();
    expect(result).toBe(
      "Error retrieving Gmail draft before sending: Connection to Gmail timed out"
    );
  });

  test("does not ask for approval when the preview lookup fails", async () => {
    gmailLib.getDraft.mockResolvedValue({
      success: false,
      error: "Draft r123456 was not found",
    });
    const requestToolApproval = approve();
    const { handler } = setup(requestToolApproval);

    const result = await handler({ draftId: DRAFT_ID });

    expect(requestToolApproval).not.toHaveBeenCalled();
    expect(gmailLib.sendDraft).not.toHaveBeenCalled();
    expect(gmailLib.getDraft).toHaveBeenCalledTimes(1);
    expect(result).toBe(
      "Error retrieving Gmail draft: Draft r123456 was not found"
    );
  });

  test("does not re-read or send when the user rejects the preview", async () => {
    gmailLib.getDraft.mockResolvedValue({ success: true, data: DRAFT });
    const requestToolApproval = jest.fn(async () => ({
      approved: false,
      message: "User denied sending this draft.",
    }));
    const { handler } = setup(requestToolApproval);

    const result = await handler({ draftId: DRAFT_ID });

    expect(result).toBe("User denied sending this draft.");
    expect(gmailLib.getDraft).toHaveBeenCalledTimes(1);
    expect(gmailLib.sendDraft).not.toHaveBeenCalled();
  });

  test("sends without a preview when approval is not available", async () => {
    const { handler } = setup();

    const result = await handler({ draftId: DRAFT_ID });

    expect(gmailLib.getDraft).not.toHaveBeenCalled();
    expect(gmailLib.sendDraft).toHaveBeenCalledTimes(1);
    expect(result).toContain("Successfully sent Gmail draft");
  });
});
