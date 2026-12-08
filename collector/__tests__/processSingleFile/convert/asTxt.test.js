// decodeText is pure; stub the converter's I/O dependencies.
jest.mock("../../../utils/tokenizer", () => ({ tokenizeString: () => 0 }));
jest.mock("../../../utils/files", () => ({}));

const { decodeText } = require("../../../processSingleFile/convert/asTxt");

const euckr = (text) => {
  // CP949 bytes for the Hangul used below (KS X 1001), built by hand so the
  // test does not depend on an encoder.
  const table = {
    회: [0xc8, 0xb8],
    의: [0xc0, 0xc7],
    록: [0xb7, 0xcf],
    예: [0xbf, 0xb9],
    산: [0xbb, 0xea],
    안: [0xbe, 0xc8],
    검: [0xb0, 0xcb],
    토: [0xc5, 0xe4],
    완: [0xbf, 0xcf],
    료: [0xb7, 0xe1],
  };
  const bytes = [];
  for (const ch of text) {
    if (table[ch]) bytes.push(...table[ch]);
    else bytes.push(ch.charCodeAt(0));
  }
  return Buffer.from(bytes);
};

describe("asTxt decodeText", () => {
  it("decodes Korean CP949 (EUC-KR) text instead of Windows-1252 mojibake", () => {
    const text = "회의록: 2027 예산안 검토 완료 (v2)";
    expect(decodeText(euckr(text))).toBe(text);
  });

  it("keeps UTF-8 Korean text as UTF-8", () => {
    const text = "회의록: 예산안 검토";
    expect(decodeText(Buffer.from(text, "utf8"))).toBe(text);
  });

  it("keeps Latin Windows-1252 text as Windows-1252", () => {
    const bytes = Buffer.from(
      "na\xefve r\xe9sum\xe9s, caf\xe9 cr\xe8me",
      "latin1"
    );
    expect(decodeText(bytes)).toBe("naïve résumés, café crème");
  });

  it("keeps Windows-1252 0x80-0x9F punctuation", () => {
    const bytes = Buffer.from([0x93, 0x68, 0x69, 0x94, 0x20, 0x80, 0x35]);
    expect(decodeText(bytes)).toBe("“hi” €5");
  });
});
