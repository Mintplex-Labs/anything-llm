/* eslint-env jest */
const {
  handleDefaultStreamResponseV2,
} = require("../../../../utils/helpers/chat/responses");

function mockResponse() {
  const chunks = [];
  return {
    chunks,
    writableEnded: false,
    destroyed: false,
    on: jest.fn(),
    removeListener: jest.fn(),
    write: (data) => chunks.push(JSON.parse(data.replace(/^data: /, ""))),
  };
}

function mockStream(chunks) {
  async function* generate() {
    for (const chunk of chunks) yield chunk;
  }
  const stream = generate();
  stream.endMeasurement = jest.fn();
  return stream;
}

const reasoning = (text) => ({
  choices: [{ delta: { reasoning_content: text }, finish_reason: null }],
});
const content = (text) => ({
  choices: [{ delta: { content: text }, finish_reason: null }],
});
const finish = (reason) => ({
  choices: [{ delta: {}, finish_reason: reason }],
});

describe("handleDefaultStreamResponseV2", () => {
  it("returns reasoning followed by the answer", async () => {
    const response = mockResponse();
    const stream = mockStream([
      reasoning("Let me "),
      reasoning("think."),
      content("Hello"),
      finish("stop"),
    ]);

    const text = await handleDefaultStreamResponseV2(response, stream, {});
    expect(text).toBe("<think>Let me think.</think>Hello");
  });

  it("keeps the reasoning when the stream ends before any answer token", async () => {
    const response = mockResponse();
    const stream = mockStream([
      reasoning("Let me "),
      reasoning("think."),
      finish("length"),
    ]);

    const text = await handleDefaultStreamResponseV2(response, stream, {});
    expect(text).toBe("<think>Let me think.</think>");

    const streamed = response.chunks.map((c) => c.textResponse ?? "").join("");
    expect(streamed).toBe("<think>Let me think.</think>");
    expect(response.chunks.at(-1).close).toBe(true);
  });
});
