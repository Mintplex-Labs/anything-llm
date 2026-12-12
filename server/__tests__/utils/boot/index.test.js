const mockFlush = jest.fn();

jest.mock("../../../models/telemetry", () => ({
  Telemetry: { flush: (...args) => mockFlush(...args) },
}));
jest.mock("../../../utils/BackgroundWorkers", () => ({
  BackgroundService: jest.fn(),
}));
jest.mock("../../../utils/EncryptionManager", () => ({
  EncryptionManager: jest.fn(),
}));
jest.mock("../../../utils/comKey", () => ({ CommunicationKey: jest.fn() }));
jest.mock("../../../utils/telemetry", () => jest.fn());
jest.mock("../../../utils/boot/eagerLoadContextWindows", () => jest.fn());
jest.mock("../../../utils/boot/markOnboarded", () => jest.fn());
jest.mock("../../../utils/boot/migrateWebBrowsingToDefault", () => jest.fn());
jest.mock("../../../utils/PushNotifications", () => ({
  PushNotifications: { setupPushNotificationService: jest.fn() },
}));
jest.mock("../../../utils/telegramBot", () => ({
  TelegramBotService: { bootIfActive: jest.fn() },
}));

describe("boot shutdown hooks", () => {
  let boot;
  let signalHandlers;

  const makeApp = () => ({
    listen: jest.fn(() => ({ on: jest.fn() })),
  });

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    mockFlush.mockResolvedValue(undefined);
    signalHandlers = {};
    jest.spyOn(process, "once").mockImplementation((event, handler) => {
      signalHandlers[event] = handler;
      return process;
    });
    jest.spyOn(process, "kill").mockImplementation(() => true);
    boot = require("../../../utils/boot");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("registers shutdown hooks on a normal boot", () => {
    boot.bootHTTP(makeApp(), 3001);

    expect(process.once).toHaveBeenCalledWith("SIGUSR2", expect.any(Function));
    expect(process.once).toHaveBeenCalledWith("SIGINT", expect.any(Function));
    expect(process.once).toHaveBeenCalledWith("SIGTERM", expect.any(Function));
  });

  it("does not register the hooks twice when booted again", () => {
    boot.bootHTTP(makeApp(), 3001);
    boot.bootHTTP(makeApp(), 3002);

    const sigintRegistrations = process.once.mock.calls.filter(
      ([event]) => event === "SIGINT"
    );
    expect(sigintRegistrations).toHaveLength(1);
  });

  it("waits for a telemetry flush before re-raising the signal", async () => {
    boot.bootHTTP(makeApp(), 3001);
    let resolveFlush;
    mockFlush.mockReturnValue(
      new Promise((resolve) => {
        resolveFlush = resolve;
      })
    );

    const pending = signalHandlers["SIGINT"]();
    expect(mockFlush).toHaveBeenCalledTimes(1);
    expect(process.kill).not.toHaveBeenCalled();

    resolveFlush();
    await pending;
    expect(process.kill).toHaveBeenCalledWith(process.pid, "SIGINT");
  });

  it("still re-raises the signal when the telemetry flush fails", async () => {
    boot.bootHTTP(makeApp(), 3001);
    mockFlush.mockRejectedValueOnce(new Error("posthog unreachable"));

    await signalHandlers["SIGTERM"]();

    expect(process.kill).toHaveBeenCalledWith(process.pid, "SIGTERM");
  });
});