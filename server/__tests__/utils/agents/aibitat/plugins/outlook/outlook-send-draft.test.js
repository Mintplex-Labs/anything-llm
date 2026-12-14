/* eslint-env jest */
jest.mock(
  "../../../../../../utils/agents/aibitat/plugins/outlook/lib.js",
  () => ({
    getDraft: jest.fn(),
    sendDraft: jest.fn(),
    handleSkillError: jest.fn(
      (_context, skillName, error) => `Error in ${skillName}: ${error.message}`
    ),
  })
);

const outlookLib = require("../../../../../../utils/agents/aibitat/plugins/outlook/lib.js");
const {
  OutlookSendDraft,
} = require("../../../../../../utils/agents/aibitat/plugins/outlook/drafts/outlook-send-draft.js");

const DRAFT_ID = "AAMkAGI2THVzaW5n";
const DRAFT = {
  id: DRAFT_ID,
  to: "alice@example.com",
  cc: "casey@example.com",
  bcc: "bea@example.com",
  subject: "Quarterly update",
  bodyType: "html",
  body: "<p>Hello <b>there</b></p>",
  attachments: [
    {
      id: "att-1",
      name: "notes.txt",
      contentType: "text/plain",
      size: 12,
      contentBytes: "U0VDUkVU",
    },
    { id: "att-2", name: "photo.png", contentBytes: "aW1hZ2U=" },
  ],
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
  OutlookSendDraft.plugin.call(OutlookSendDraft).setup(aibitat);
  return { handler: aibitat.fn.handler.bind(aibitat.fn) };
}

function approve() {
  return jest.fn(async () => ({ approved: true, message: "approved" }));
}

beforeEach(() => {
  outlookLib.getDraft.mockReset();
  outlookLib.sendDraft.mockReset();
  outlookLib.sendDraft.mockResolvedValue({ success: true });
});

describe("outlook-send-draft", () => {
  test("sends the draft when the previewed fields are unchanged", async () => {
    outlookLib.getDraft.mockResolvedValue({ success: true, data: DRAFT });
    const requestToolApproval = approve();
    const { handler } = setup(requestToolApproval);

    const result = await handler({ draftId: DRAFT_ID });

    expect(outlookLib.sendDraft).toHaveBeenCalledWith(DRAFT_ID);
    expect(outlookLib.getDraft).toHaveBeenCalledTimes(2);
    expect(requestToolApproval.mock.invocationCallOrder[0]).toBeLessThan(
      outlookLib.getDraft.mock.invocationCallOrder[1]
    );
    expect(outlookLib.getDraft.mock.invocationCallOrder[1]).toBeLessThan(
      outlookLib.sendDraft.mock.invocationCallOrder[0]
    );
    expect(result).toBe(
      `Successfully sent draft (ID: ${DRAFT_ID}). The email has been delivered.`
    );
  });

  test("approval payload includes bcc and attachment names, not file bytes", async () => {
    outlookLib.getDraft.mockResolvedValue({ success: true, data: DRAFT });
    const requestToolApproval = approve();
    const { handler } = setup(requestToolApproval);

    await handler({ draftId: DRAFT_ID });

    expect(requestToolApproval).toHaveBeenCalledWith({
      skillName: "outlook-send-draft",
      description: `Send draft ${DRAFT_ID}? This will send the email immediately.`,
      payload: {
        draftId: DRAFT_ID,
        to: "alice@example.com",
        cc: "casey@example.com",
        bcc: "bea@example.com",
        subject: "Quarterly update",
        body: "Hello there",
        attachments: ["notes.txt", "photo.png"],
      },
    });
  });

  test.each([
    ["body", "<p>Draft v2</p>"],
    ["subject", "A different subject"],
    ["to", "mallory@example.com"],
    ["cc", "other@example.com"],
    ["bcc", "hidden@example.com"],
  ])(
    "does not send when %s changed after the preview",
    async (field, value) => {
      outlookLib.getDraft
        .mockResolvedValueOnce({ success: true, data: DRAFT })
        .mockResolvedValueOnce({
          success: true,
          data: { ...DRAFT, [field]: value },
        });
      const { handler } = setup(approve());

      const result = await handler({ draftId: DRAFT_ID });

      expect(outlookLib.sendDraft).not.toHaveBeenCalled();
      expect(result).toBe(
        "The Outlook draft changed since the preview and was not sent. Review the draft again before sending."
      );
    }
  );

  test("does not send when an attachment was renamed after the preview", async () => {
    outlookLib.getDraft
      .mockResolvedValueOnce({ success: true, data: DRAFT })
      .mockResolvedValueOnce({
        success: true,
        data: {
          ...DRAFT,
          attachments: [
            { name: "notes.txt", contentBytes: "U0VDUkVU" },
            { name: "invoice.pdf", contentBytes: "bmV3" },
          ],
        },
      });
    const { handler } = setup(approve());

    const result = await handler({ draftId: DRAFT_ID });

    expect(outlookLib.sendDraft).not.toHaveBeenCalled();
    expect(result).toContain("changed since the preview");
    expect(result).toContain("was not sent");
  });

  test("does not send when the draft cannot be re-read after approval", async () => {
    outlookLib.getDraft
      .mockResolvedValueOnce({ success: true, data: DRAFT })
      .mockResolvedValueOnce({
        success: false,
        error: "Mailbox unavailable",
      });
    const requestToolApproval = approve();
    const { handler } = setup(requestToolApproval);

    const result = await handler({ draftId: DRAFT_ID });

    expect(requestToolApproval).toHaveBeenCalledTimes(1);
    expect(outlookLib.sendDraft).not.toHaveBeenCalled();
    expect(result).toBe(
      "Error retrieving Outlook draft before sending: Mailbox unavailable"
    );
  });

  test("does not ask for approval when the preview lookup fails", async () => {
    outlookLib.getDraft.mockResolvedValue({
      success: false,
      error: "ErrorItemNotFound",
    });
    const requestToolApproval = approve();
    const { handler } = setup(requestToolApproval);

    const result = await handler({ draftId: DRAFT_ID });

    expect(requestToolApproval).not.toHaveBeenCalled();
    expect(outlookLib.sendDraft).not.toHaveBeenCalled();
    expect(outlookLib.getDraft).toHaveBeenCalledTimes(1);
    expect(result).toBe("Error retrieving Outlook draft: ErrorItemNotFound");
  });

  test("does not re-read or send when the user rejects the preview", async () => {
    outlookLib.getDraft.mockResolvedValue({ success: true, data: DRAFT });
    const requestToolApproval = jest.fn(async () => ({
      approved: false,
      message: "User denied sending this draft.",
    }));
    const { handler } = setup(requestToolApproval);

    const result = await handler({ draftId: DRAFT_ID });

    expect(result).toBe("User denied sending this draft.");
    expect(outlookLib.getDraft).toHaveBeenCalledTimes(1);
    expect(outlookLib.sendDraft).not.toHaveBeenCalled();
  });

  test("sends without a preview when approval is not available", async () => {
    const { handler } = setup();

    const result = await handler({ draftId: DRAFT_ID });

    expect(outlookLib.getDraft).not.toHaveBeenCalled();
    expect(outlookLib.sendDraft).toHaveBeenCalledTimes(1);
    expect(result).toBe(
      `Successfully sent draft (ID: ${DRAFT_ID}). The email has been delivered.`
    );
  });
});
