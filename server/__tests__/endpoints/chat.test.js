jest.mock("../../utils/chats/stream", () => ({}));

const { User } = require("../../models/user");
const { chatEndpoints } = require("../../endpoints/chat");

const routes = {};
chatEndpoints({
  post: (path, _middleware, handler) => (routes[path] = handler),
});

test.each(Object.keys(routes))(
  "%s ends the response when the daily chat quota is reached",
  async (path) => {
    jest.spyOn(User, "canSendChat").mockResolvedValue(false);
    const response = {
      locals: { multiUserMode: true, user: { dailyMessageLimit: 1 } },
      setHeader: jest.fn(),
      flushHeaders: jest.fn(),
      write: jest.fn(),
      end: jest.fn(),
    };

    await routes[path]({ body: { message: "hi" } }, response);

    expect(response.write).toHaveBeenCalledWith(
      expect.stringContaining("chat quota")
    );
    expect(response.end).toHaveBeenCalled();
  }
);
