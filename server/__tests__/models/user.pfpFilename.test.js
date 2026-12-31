/* eslint-env jest, node */

// Regression for the pfpFilename mass-assignment / cross-user profile-picture
// read-delete issue: pfpFilename must not be settable through the generic
// User.update request-body path; only the internal setPfpFilename writer used
// by the upload/remove routes may persist it.

jest.mock("../../utils/prisma", () => ({
  users: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
}));

const prisma = require("../../utils/prisma");
const { User } = require("../../models/user");

describe("pfpFilename is not mass-assignable", () => {
  beforeEach(() => jest.clearAllMocks());

  test("pfpFilename is not one of the generic writable fields", () => {
    expect(User.writable).not.toContain("pfpFilename");
  });

  test("generic User.update drops a request-body pfpFilename before any DB write", async () => {
    prisma.users.findUnique.mockResolvedValue({ id: 7, username: "manager" });

    const result = await User.update(7, {
      pfpFilename: "admin-secret-pfp.png",
    });

    expect(result.success).toBe(false);
    expect(prisma.users.update).not.toHaveBeenCalled();
  });

  test("setPfpFilename persists only the server-generated name (and null to clear)", async () => {
    prisma.users.update.mockResolvedValue({});

    const set = await User.setPfpFilename(7, "1735-uploaded-pfp.png");
    expect(set).toEqual({ success: true, error: null });
    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { pfpFilename: "1735-uploaded-pfp.png" },
    });

    const cleared = await User.setPfpFilename(7, null);
    expect(cleared).toEqual({ success: true, error: null });
    expect(prisma.users.update).toHaveBeenLastCalledWith({
      where: { id: 7 },
      data: { pfpFilename: null },
    });
  });
});
