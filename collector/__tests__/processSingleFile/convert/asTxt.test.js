/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");

jest.mock("../../../utils/files", () => ({
  createdDate: jest.fn(() => "2026-12-08"),
  trashFile: jest.fn(),
  writeToServerDocuments: jest.fn(({ data }) => ({
    ...data,
    location: "custom-documents/doc.json",
  })),
}));
jest.mock("../../../utils/tokenizer", () => ({
  tokenizeString: jest.fn(() => 7),
}));

const { trashFile, writeToServerDocuments } = require("../../../utils/files");
const asTxt = require("../../../processSingleFile/convert/asTxt");

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asTxt-"));
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});
beforeEach(() => jest.clearAllMocks());

// Writes the bytes to a file and converts it the way an upload is converted.
async function convert(bytes, args = {}) {
  const fullFilePath = path.join(dir, "notes.txt");
  fs.writeFileSync(fullFilePath, bytes);
  return asTxt({ fullFilePath, filename: "notes.txt", ...args });
}

async function textOf(bytes) {
  const { documents } = await convert(bytes);
  return documents[0]?.pageContent;
}

// [what the file holds, its bytes as base64, the text those bytes spell]
const LEGACY_ENCODED = [
  [
    "Korean (EUC-KR), one line",
    "yLjAx7fPOiAyMDI3IL+5u+q+yCCwy8XkIL/Pt+E=",
    "회의록: 2027 예산안 검토 완료",
  ],
  [
    "Korean (EUC-KR), paragraph",
    "v8C0wyDIuMDHv6G8rbTCILO7s+K1tSC/ubvqvsjAuyCwy8Xkx8+w7SCwoiC6zrytwMcgwMew38C7ILz2t8XHz7+0vcC0z7TZLiC02cC9IMi4wMe0wiC02cC9IMHWIL/5v+TAz7+hIMH4x+DH1bTPtNku",
    "오늘 회의에서는 내년도 예산안을 검토하고 각 부서의 의견을 수렴하였습니다. 다음 회의는 다음 주 월요일에 진행합니다.",
  ],
  [
    // Windows saves Korean as CP949 (Unified Hangul Code), which adds the
    // 8,822 syllables EUC-KR lacks (똠, 햏, 쌰 ...) under lead bytes 0x81-0xC6.
    "Korean (CP949) with syllables outside EUC-KR",
    "jGO55rCix88gyLjAx7fPOiDBZMDaILjwwNO/obytIJtYsKXAuyCz7cDHx9+9wLTPtNku",
    "똠방각하 회의록: 햏자 모임에서 쌰갈을 논의했습니다.",
  ],
  [
    // Every pair of these bytes is also an extended CP949 syllable.
    "Japanese (Shift_JIS) that also reads as CP949",
    "l7mJ8IK1gtyCtYK9",
    "了解しました",
  ],
  [
    "Korean (EUC-KR) with standalone jamo",
    "vsiz58fPvLy/5CCku6S7pLsgud2wqb3AtM+02Q==",
    "안녕하세요 ㅋㅋㅋ 반갑습니다",
  ],
  [
    "Simplified Chinese (GBK)",
    "vfHM7LXEu+HS6czWwtvBy8P3xOq1xNSky+O3vbC4o6yyosz9yKHBy7j3sr/DxbXE0uK8+6Gjz8K0zrvh0um9q9Taz8LW3NK7vtnQ0KGj",
    "今天的会议讨论了明年的预算方案，并听取了各部门的意见。下次会议将在下周一举行。",
  ],
  [
    "Traditional Chinese (Big5)",
    "pLWk0aq6t3zEs7BRvdekRqn6pn6qurl3uuKk6K7XoUGow8WlqPqkRqZVs6Gq+aq6t06oo6FDpFWmuLd8xLOxTqZipFW2Z6RAwXym5qFD",
    "今天的會議討論了明年的預算方案，並聽取了各部門的意見。下次會議將在下週一舉行。",
  ],
  [
    "Japanese (Shift_JIS), one line",
    "ie+LY5hegUaXXI5aiMSCzIyfk6I=",
    "会議録：予算案の検討",
  ],
  [
    "Japanese (Shift_JIS), paragraph",
    "lnuT+oLMie+LY4LFgs2XiJROk3iCzJdcjlqIxILwjJ+TooK1gUGKZZWUj5CCzIjTjKmC8JW3gquC3IK1gr2BQo6fifGCzInvi2OCzZeIj1SCzIyOl2qT+oLJjXOCooLcgreBQg==",
    "本日の会議では来年度の予算案を検討し、各部署の意見を聞きました。次回の会議は来週の月曜日に行います。",
  ],
  [
    "Japanese (EUC-JP), one line",
    "svG1xM+/oafNvbu7sMakzrihxqQ=",
    "会議録：予算案の検討",
  ],
  [
    "Japanese (EUC-JP), paragraph",
    "y9zG/KTOsvG1xKTHpM/N6Mevxdmkzs29u7uwxqTyuKHGpKS3oaKzxsn0vfCkzrDVuKuk8sq5pK2k3qS3pL+ho7yhsvOkzrLxtcSkz83ovbWkzrfuzcvG/KTLudSkpKTepLmhow==",
    "本日の会議では来年度の予算案を検討し、各部署の意見を聞きました。次回の会議は来週の月曜日に行います。",
  ],
  ["Russian (Windows-1251), one word", "z/Do4uXy", "Привет"],
  [
    "Russian (Windows-1251), paragraph",
    "0eXj7uTt/yDt4CDx7uLl+eDt6Ogg7uHx8+To6+gg4f7k5uXyIO3gIPHr5eTz/vno6SDj7uQg6CDi+/Hr8/jg6+gg7O3l7ej/IOLx5fUg7vLk5evu4i4=",
    "Сегодня на совещании обсудили бюджет на следующий год и выслушали мнения всех отделов.",
  ],
  [
    "Russian (KOI8-R)",
    "88XHz8TO0SDOwSDTz9fF3cHOyckgz8LT1cTJzMkgwsDE1sXUIM7BINPMxcTVwN3JyiDHz8QgySDX2dPM1dvBzMkgzc7FzsnRINfTxcggz9TExczP1y4=",
    "Сегодня на совещании обсудили бюджет на следующий год и выслушали мнения всех отделов.",
  ],
  [
    "Greek (Windows-1253)",
    "097s5fHhIPP05yDz9e3c7fTn8+cg8/Xm5/Te8+Hs5SD07+0g8PHv+/Dv6+/j6fPs/CD07/Ug5fD87OXt7/Ug3fTv9fIu",
    "Σήμερα στη συνάντηση συζητήσαμε τον προϋπολογισμό του επόμενου έτους.",
  ],
  [
    "Polish (Windows-1250)",
    "RHppnCBuYSBzcG90a2FuaXUgb23zd2lsaZxteSBidWS/ZXQgbmEgcHJ6eXN6s3kgcm9rIGkgd3lzs3VjaGFsaZxteSBvcGluaWkgd3N6eXN0a2ljaCBkemlhs/N3Lg==",
    "Dziś na spotkaniu omówiliśmy budżet na przyszły rok i wysłuchaliśmy opinii wszystkich działów.",
  ],
  [
    "Turkish (Windows-1254)",
    "QnVn/G5r/CB0b3BsYW50/WRhIGdlbGVjZWsgef1s/W4gYvx052VzaW5pIGf2cvz+dPxrIHZlIHT8bSBi9mz8bWxlcmluIGf2cvz+bGVyaW5pIGRpbmxlZGlrLg==",
    "Bugünkü toplantıda gelecek yılın bütçesini görüştük ve tüm bölümlerin görüşlerini dinledik.",
  ],
  [
    "Lithuanian (Windows-1257)",
    "0GlhbmRpZW4gc3VzaXRpa2ltZSBhcHRhcuttZSBraXT4IG1ldPggYml1ZP5ldOAgaXIgafBrbGF1c+ttZSB2aXP4IHNreXJp+CBudW9tb25lcy4=",
    "Šiandien susitikime aptarėme kitų metų biudžetą ir išklausėme visų skyrių nuomones.",
  ],
  [
    "Hebrew (Windows-1255)",
    "5Onl7SDh9OLp+eQg4/DlIOH69/bp4SDs+fDkIOTh4OQg5fnu8vDlIOD6IOPy5fog6+wg5O7n7Pfl+i4=",
    "היום בפגישה דנו בתקציב לשנה הבאה ושמענו את דעות כל המחלקות.",
  ],
  [
    "Arabic (Windows-1256)",
    "5Mfe1OTHIMfh7ebjIN3tIMfhx8zK48faIOPt0sfk7ckgx+Hax+Mgx+Hj3sjhIObH08rj2uTHIMXh7CDC0cfBIMzj7dogx+HD3tPH4y4=",
    "ناقشنا اليوم في الاجتماع ميزانية العام المقبل واستمعنا إلى آراء جميع الأقسام.",
  ],
  [
    "Thai (Windows-874)",
    "x9G5udXp47mh0sO7w9Cq2MHgw9LktOnL0sPXzeCh1ejCx6HRuqe6u8PQwdKzos2nu9XLuenS4cXQw9G6v9GnpMfSwaTUtODL57mizae32KHhvLmh",
    "วันนี้ในการประชุมเราได้หารือเกี่ยวกับงบประมาณของปีหน้าและรับฟังความคิดเห็นของทุกแผนก",
  ],
  [
    "French (Windows-1252) with curly quotes and a euro sign",
    "bmHvdmUgculzdW3pcywgY2Fm6SBjcuhtZSBk6WrgIHZ1IJcgk3ZvaWzglCCANSwgbJLpdOkgZGVybmllcg==",
    "naïve résumés, café crème déjà vu — “voilà” €5, l’été dernier",
  ],
  [
    "German (Windows-1252)",
    "RGllIEdy9t9lIGRlciBU/HIg/GJlcnJhc2NodCBkaWUgTeRkY2hlbjsgZvxyIGRpZSDcYnVuZyBt/HNzZW4gd2lyIGZy/GhlciD8YmVyIGRpZSBTdHJh32UgZ2VoZW4u",
    "Die Größe der Tür überrascht die Mädchen; für die Übung müssen wir früher über die Straße gehen.",
  ],
  [
    "English (Windows-1252) with curly apostrophes",
    "aXSScyBmaW5lLCBkb26SdCB3b3JyeQ==",
    "it’s fine, don’t worry",
  ],
  ["Spanish (Windows-1252), one accented letter", "RWwgTmnxbw==", "El Niño"],
  [
    "Spanish (Windows-1252), two adjacent accented characters",
    "v8lsIHZpdmU/",
    "¿Él vive?",
  ],
  ["a single accented word (Windows-1252)", "Y2Fm6Q==", "café"],
];

describe("asTxt", () => {
  describe("the document it writes", () => {
    it("holds the file's text, a word count and a token estimate", async () => {
      const result = await convert(Buffer.from("three short words"));
      expect(result).toEqual({
        success: true,
        reason: null,
        documents: [
          expect.objectContaining({ pageContent: "three short words" }),
        ],
      });
      const { data, filename } = writeToServerDocuments.mock.calls[0][0];
      expect(data).toMatchObject({
        url: "file://" + path.join(dir, "notes.txt"),
        title: "notes.txt",
        docAuthor: "Unknown",
        description: "Unknown",
        docSource: "a text file uploaded by the user.",
        chunkSource: "",
        published: "2026-12-08",
        wordCount: 3,
        token_count_estimate: 7,
      });
      expect(filename).toBe(`notes.txt-${data.id}`);
    });

    it("uses the metadata it is given in place of the defaults", async () => {
      await convert(Buffer.from("text"), {
        metadata: {
          title: "Minutes",
          docAuthor: "Ada",
          description: "Weekly sync",
          docSource: "shared drive",
          chunkSource: "link://minutes",
        },
      });
      expect(writeToServerDocuments.mock.calls[0][0].data).toMatchObject({
        title: "Minutes",
        docAuthor: "Ada",
        description: "Weekly sync",
        docSource: "shared drive",
        chunkSource: "link://minutes",
      });
    });

    it("passes parseOnly through to the document writer", async () => {
      await convert(Buffer.from("text"), { options: { parseOnly: true } });
      expect(writeToServerDocuments.mock.calls[0][0].options).toEqual({
        parseOnly: true,
      });
    });
  });

  describe("the uploaded file", () => {
    it("is removed once converted", async () => {
      await convert(Buffer.from("text"));
      expect(trashFile).toHaveBeenCalledWith(path.join(dir, "notes.txt"));
    });

    it("is kept when it was read from an absolute path", async () => {
      await convert(Buffer.from("text"), { options: { absolutePath: true } });
      await convert(Buffer.alloc(0), { options: { absolutePath: true } });
      expect(trashFile).not.toHaveBeenCalled();
    });

    it("fails with a reason and writes nothing when it is empty", async () => {
      expect(await convert(Buffer.alloc(0))).toEqual({
        success: false,
        reason: "No text content found in notes.txt.",
        documents: [],
      });
      expect(writeToServerDocuments).not.toHaveBeenCalled();
      expect(trashFile).toHaveBeenCalledWith(path.join(dir, "notes.txt"));
    });

    it("fails the same way when it cannot be read", async () => {
      const result = await asTxt({
        fullFilePath: path.join(dir, "missing.txt"),
        filename: "missing.txt",
      });
      expect(result).toEqual({
        success: false,
        reason: "No text content found in missing.txt.",
        documents: [],
      });
    });
  });

  describe("text encoding", () => {
    it("reads UTF-8", async () => {
      const text = "회의록 – naïve café, 你好, Привет";
      expect(await textOf(Buffer.from(text, "utf8"))).toBe(text);
    });

    it("reads UTF-16 with a little-endian byte-order mark", async () => {
      const bytes = Buffer.from("\ufeff한글 text", "utf16le");
      expect(await textOf(bytes)).toBe("한글 text");
    });

    it("reads UTF-16 with a big-endian byte-order mark", async () => {
      const bytes = Buffer.from("\ufeff한글 text", "utf16le").swap16();
      expect(await textOf(bytes)).toBe("한글 text");
    });

    it.each(LEGACY_ENCODED)("reads %s", async (_name, base64, text) => {
      expect(await textOf(Buffer.from(base64, "base64"))).toBe(text);
    });

    it("reads bytes that fit no multi-byte encoding as Windows-1252", async () => {
      // "회의" in EUC-KR with its last byte cut off.
      expect(await textOf(Buffer.from([0xc8, 0xb8, 0xc0]))).toBe("È¸À");
    });

    it("reads a large file the same as a small one", async () => {
      const [, base64, text] = LEGACY_ENCODED[1];
      const line = Buffer.concat([
        Buffer.from(base64, "base64"),
        Buffer.from("\n"),
      ]);
      const bytes = Buffer.concat(Array(8000).fill(line));
      expect(await textOf(bytes)).toBe((text + "\n").repeat(8000));
    });
  });
});
