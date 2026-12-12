process.env.NODE_ENV = "test";

const mockSystemSettings = {
  get: jest.fn(),
  _updateSettings: jest.fn(),
};

jest.mock("../../models/systemSettings", () => ({
  SystemSettings: mockSystemSettings,
}));

jest.mock("posthog-node", () => ({
  PostHog: jest.fn().mockImplementation(() => ({
    capture: jest.fn(),
    shutdownAsync: jest.fn().mockResolvedValue(undefined),
  })),
}));

describe("Telemetry client lifecycle", () => {
  let Telemetry;
  let PostHog;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    delete process.env.DISABLE_TELEMETRY;
    mockSystemSettings.get.mockResolvedValue({ value: "system-test-id" });
    jest.spyOn(console, "log").mockImplementation(() => {});
    ({ Telemetry } = require("../../models/telemetry"));
    ({ PostHog } = require("posthog-node"));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("reuses one PostHog client across calls", () => {
    const first = Telemetry.client();
    const second = Telemetry.client();

    expect(first).toBe(second);
    expect(PostHog).toHaveBeenCalledTimes(1);
  });

  it("captures every event on the shared client", async () => {
    await Telemetry.sendTelemetry("event_one");
    await Telemetry.sendTelemetry("event_two");

    expect(PostHog).toHaveBeenCalledTimes(1);
    const instance = PostHog.mock.results[0].value;
    expect(instance.capture).toHaveBeenCalledTimes(2);
  });

  it("flushes the same client that captured the events", async () => {
    await Telemetry.sendTelemetry("event_one");
    const instance = PostHog.mock.results[0].value;

    await Telemetry.flush();

    expect(instance.shutdownAsync).toHaveBeenCalledTimes(1);
    expect(PostHog).toHaveBeenCalledTimes(1);
  });

  it("does not construct a client just to flush an empty queue", async () => {
    await Telemetry.flush();

    expect(PostHog).not.toHaveBeenCalled();
  });

  it("creates a fresh client after a flush", async () => {
    await Telemetry.sendTelemetry("event_one");
    await Telemetry.flush();
    await Telemetry.sendTelemetry("event_two");

    expect(PostHog).toHaveBeenCalledTimes(2);
  });

  it("does not construct or flush a client when telemetry is disabled", async () => {
    process.env.DISABLE_TELEMETRY = "true";

    expect(Telemetry.client()).toBeNull();
    await Telemetry.flush();

    expect(PostHog).not.toHaveBeenCalled();
  });
});