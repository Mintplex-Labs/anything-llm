/* eslint-env jest, node */
const {
  pdfText,
  widgetValue,
  filledFields,
  pageTextWithFields,
} = require("../../../../processSingleFile/convert/asPDF/PDFLoader/formFields");

// A text item as page.getTextContent() returns it.
const item = (str, x, y) => ({ str, transform: [1, 0, 0, 1, x, y] });

// A widget annotation as page.getAnnotations() returns it.
const widget = (fieldType, fieldValue, rect, extra = {}) => ({
  subtype: "Widget",
  fieldType,
  fieldValue,
  fieldName: "field",
  alternativeText: "",
  rect,
  ...extra,
});

describe("widgetValue", () => {
  it("returns the text of a filled text field", () => {
    expect(widgetValue(widget("Tx", " Erika ", [0, 0, 1, 1]))).toBe("Erika");
  });

  it("returns null for an empty text field", () => {
    expect(widgetValue(widget("Tx", "", [0, 0, 1, 1]))).toBeNull();
    expect(widgetValue(widget("Tx", "   ", [0, 0, 1, 1]))).toBeNull();
  });

  it("marks a checked checkbox and ignores an unchecked one", () => {
    const box = (value) =>
      widget("Btn", value, [0, 0, 1, 1], { checkBox: true });
    expect(widgetValue(box("Yes"))).toBe("[x]");
    expect(widgetValue(box("Off"))).toBeNull();
    expect(widgetValue(box(null))).toBeNull();
  });

  it("marks only the selected radio button", () => {
    const radio = (buttonValue) =>
      widget("Btn", "Standard", [0, 0, 1, 1], {
        radioButton: true,
        buttonValue,
      });
    expect(widgetValue(radio("Standard"))).toBe("[x]");
    expect(widgetValue(radio("Express"))).toBeNull();
  });

  it("ignores buttons that are neither checkbox nor radio button", () => {
    expect(widgetValue(widget("Btn", "", [0, 0, 1, 1]))).toBeNull();
  });

  it("ignores a checkbox whose value is not a name", () => {
    expect(
      widgetValue(widget("Btn", 1, [0, 0, 1, 1], { checkBox: true }))
    ).toBeNull();
  });

  it("returns the display text of the selected choice options", () => {
    const options = [
      { exportValue: "r", displayValue: "Research" },
      { exportValue: "s", displayValue: "Sales" },
    ];
    expect(widgetValue(widget("Ch", ["r"], [0, 0, 1, 1], { options }))).toBe(
      "Research"
    );
    expect(
      widgetValue(widget("Ch", ["r", "s"], [0, 0, 1, 1], { options }))
    ).toBe("Research, Sales");
    expect(widgetValue(widget("Ch", [], [0, 0, 1, 1], { options }))).toBeNull();
  });

  it("ignores annotations that are not form fields", () => {
    expect(widgetValue({ subtype: "Link", rect: [0, 0, 1, 1] })).toBeNull();
    expect(widgetValue(null)).toBeNull();
  });
});

describe("pdfText", () => {
  it("decodes UTF-16BE and UTF-8 strings with a byte order mark", () => {
    expect(pdfText("\xFE\xFF\x00M\x00\xFC\x00n")).toBe("Mün");
    expect(pdfText("\xEF\xBB\xBFM\xC3\xBCn")).toBe("Mün");
  });

  it("returns other values unchanged", () => {
    expect(pdfText("München")).toBe("München");
    expect(pdfText(null)).toBeNull();
  });
});

describe("filledFields", () => {
  it("keeps only fields with a value, with their label and position", () => {
    const fields = filledFields([
      widget("Tx", "CC-4711", [260, 696, 460, 714], {
        alternativeText: "Cost centre",
      }),
      widget("Tx", "", [260, 500, 460, 518]),
      { subtype: "FreeText", rect: [0, 0, 1, 1] },
    ]);
    expect(fields).toEqual([
      { value: "CC-4711", label: "Cost centre", x: 260, yMin: 696, yMax: 714 },
    ]);
  });

  it("falls back to the field name when there is no label", () => {
    const [field] = filledFields([
      widget("Tx", "x", [0, 0, 1, 1], { fieldName: "cost_centre" }),
    ]);
    expect(field.label).toBe("cost_centre");
  });

  it("gives a checkbox field with several boxes once, as its value", () => {
    const box = (rect) =>
      widget("Btn", "Large", rect, {
        checkBox: true,
        fieldName: "size",
        alternativeText: "Size",
      });
    expect(
      filledFields([box([100, 0, 114, 14]), box([160, 0, 174, 14])])
    ).toEqual([{ value: "Large", label: "Size" }]);
  });
});

describe("pageTextWithFields", () => {
  const items = [
    item("Equipment Request Form", 50, 780),
    item("Applicant name:", 50, 730),
    item("Delivery:", 50, 610),
    item("Express", 260, 610),
    item("Standard", 360, 610),
  ];

  it("puts each value on the line of its field", () => {
    const fields = filledFields([
      widget("Tx", "Erika Mustermann", [260, 726, 460, 744]),
    ]);
    expect(pageTextWithFields(items, fields)).toBe(
      [
        "Equipment Request Form",
        "Applicant name: Erika Mustermann",
        "Delivery:ExpressStandard",
      ].join("\n")
    );
  });

  it("puts a value before the text that follows its field", () => {
    const fields = filledFields([
      widget("Btn", "Standard", [340, 606, 354, 620], {
        radioButton: true,
        buttonValue: "Standard",
      }),
    ]);
    expect(pageTextWithFields(items, fields).split("\n")[2]).toBe(
      "Delivery:Express [x] Standard"
    );
  });

  it("lists values with no line of their own at the end of the page", () => {
    const fields = filledFields([
      widget("Tx", "Deliver to building B", [50, 300, 500, 400], {
        alternativeText: "Notes",
      }),
    ]);
    expect(pageTextWithFields(items, fields).split("\n").pop()).toBe(
      "Notes: Deliver to building B"
    );
  });

  it("lists a value once when several of its widgets have no line", () => {
    const notes = widget("Tx", "B", [50, 300, 500, 400], {
      alternativeText: "Notes",
    });
    const lines = pageTextWithFields(items, filledFields([notes, notes]));
    expect(lines.split("\n").filter((l) => l === "Notes: B")).toHaveLength(1);
  });

  it("keeps the spacing of the text around a value", () => {
    const spaced = [item("Total:  ", 50, 700), item("EUR", 300, 700)];
    const fields = filledFields([widget("Tx", "12", [200, 696, 280, 714])]);
    expect(pageTextWithFields(spaced, fields)).toBe("Total:  12 EUR");
  });
});
