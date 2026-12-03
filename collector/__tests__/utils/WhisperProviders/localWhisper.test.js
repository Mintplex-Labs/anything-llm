/* eslint-env jest */
const { EventEmitter } = require("events");

jest.mock("child_process", () => ({ fork: jest.fn() }));
const { fork } = require("child_process");
const {
  LocalWhisper,
} = require("../../../utils/WhisperProviders/localWhisper");

/** A stand-in for the forked worker; the test decides how it ends. */
function fakeChild() {
  const child = new EventEmitter();
  child.send = jest.fn();
  child.reply = (message) => {
    child.emit("message", message);
    child.emit("exit", 0, null);
  };
  child.crash = (code, signal = null) => child.emit("exit", code, signal);
  return child;
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe("LocalWhisper.processFile", () => {
  let children;

  beforeEach(() => {
    children = [];
    fork.mockReset();
    fork.mockImplementation(() => {
      const child = fakeChild();
      children.push(child);
      return child;
    });
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  it("transcribes in a child process and returns its result", async () => {
    const whisper = new LocalWhisper({
      options: { WhisperModelPref: "Xenova/whisper-small" },
    });
    const pending = whisper.processFile("/tmp/a.mp3", "a.mp3");
    await flush();

    expect(fork).toHaveBeenCalledWith(
      expect.stringMatching(/localWhisperWorker\.js$/),
      [],
      expect.objectContaining({ env: expect.any(Object) })
    );
    expect(children[0].send).toHaveBeenCalledWith({
      fullFilePath: "/tmp/a.mp3",
      filename: "a.mp3",
      options: { WhisperModelPref: "Xenova/whisper-small" },
    });

    children[0].reply({ content: "hello world", error: null });
    await expect(pending).resolves.toEqual({
      content: "hello world",
      error: null,
    });
  });

  it("passes through an error reported by the worker", async () => {
    const pending = new LocalWhisper({ options: {} }).processFile("/f", "f");
    await flush();
    children[0].reply({ content: null, error: "Invalid audio file" });
    await expect(pending).resolves.toEqual({
      content: null,
      error: "Invalid audio file",
    });
  });

  it("reports an error instead of crashing when the worker dies", async () => {
    // e.g. the kernel OOM killer
    const pending = new LocalWhisper({ options: {} }).processFile("/f", "f");
    await flush();
    children[0].crash(null, "SIGKILL");

    const { content, error } = await pending;
    expect(content).toBeNull();
    expect(error).toMatch(/exited unexpectedly \(signal SIGKILL\)/);
  });

  it("reports an error when the worker cannot be started", async () => {
    const pending = new LocalWhisper({ options: {} }).processFile("/f", "f");
    await flush();
    children[0].emit("error", new Error("spawn ENOMEM"));
    children[0].crash(null, null);

    await expect(pending).resolves.toEqual({
      content: null,
      error: "spawn ENOMEM",
    });
  });

  it("reports an error instead of rejecting when the message cannot be sent", async () => {
    fork.mockImplementationOnce(() => {
      const child = fakeChild();
      child.kill = jest.fn();
      child.send = jest.fn(() => {
        throw new Error("Channel closed");
      });
      children.push(child);
      return child;
    });
    const pending = new LocalWhisper({ options: {} }).processFile("/f", "f");
    await expect(pending).resolves.toEqual({
      content: null,
      error: "Channel closed",
    });
    expect(children[0].kill).toHaveBeenCalled();
  });

  it("runs one transcription at a time", async () => {
    const whisper = new LocalWhisper({ options: {} });
    const first = whisper.processFile("/1", "1");
    const second = whisper.processFile("/2", "2");
    await flush();
    expect(fork).toHaveBeenCalledTimes(1);

    children[0].crash(1);
    await first;
    await flush();
    expect(fork).toHaveBeenCalledTimes(2);

    children[1].reply({ content: "two", error: null });
    await expect(second).resolves.toEqual({ content: "two", error: null });
  });
});
