/* eslint-env jest, node */
const {
  pdfText,
  fieldLabel,
  widgetValue,
  filledFields,
} = require("../../../../processSingleFile/convert/asPDF/PDFLoader/formFields");

// A widget annotation as page.getAnnotations() returns it.
const widget = (fieldType, fieldValue, extra = {}) => ({
  subtype: "Widget",
  fieldType,
  fieldValue,
  fieldName: "field",
  alternativeText: "",
  ...extra,
});

describe("widgetValue", () => {
  it("returns the text of a filled text field", () => {
    expect(widgetValue(widget("Tx", " Erika "))).toBe("Erika");
  });

  it("returns null for an empty text field", () => {
    expect(widgetValue(widget("Tx", ""))).toBeNull();
    expect(widgetValue(widget("Tx", "   "))).toBeNull();
  });

  it("gives Yes for a checked checkbox and ignores an unchecked one", () => {
    const box = (value) => widget("Btn", value, { checkBox: true });
    expect(widgetValue(box("Yes"))).toBe("Yes");
    expect(widgetValue(box("1"))).toBe("Yes");
    expect(widgetValue(box("2"), true)).toBe("2");
    expect(widgetValue(box("Off"))).toBeNull();
    expect(widgetValue(box(null))).toBeNull();
  });

  it("gives the option of the selected radio button only", () => {
    const radio = (buttonValue) =>
      widget("Btn", "Standard", {
        radioButton: true,
        buttonValue,
      });
    expect(widgetValue(radio("Standard"))).toBe("Standard");
    expect(widgetValue(radio("Express"))).toBeNull();
  });

  it("ignores buttons that are neither checkbox nor radio button", () => {
    expect(widgetValue(widget("Btn", ""))).toBeNull();
  });

  it("ignores a checkbox whose value is not a name", () => {
    expect(widgetValue(widget("Btn", 1, { checkBox: true }))).toBeNull();
  });

  it("returns the display text of the selected choice options", () => {
    const options = [
      { exportValue: "r", displayValue: "Research" },
      { exportValue: "s", displayValue: "Sales" },
    ];
    expect(widgetValue(widget("Ch", ["r"], { options }))).toBe("Research");
    expect(widgetValue(widget("Ch", ["r", "s"], { options }))).toBe(
      "Research, Sales"
    );
    expect(widgetValue(widget("Ch", [], { options }))).toBeNull();
  });

  it("ignores annotations that are not form fields", () => {
    expect(widgetValue({ subtype: "Link" })).toBeNull();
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

describe("fieldLabel", () => {
  it("uses the tooltip when there is one", () => {
    expect(
      fieldLabel({ alternativeText: "Cost centre", fieldName: "f1_01[0]" })
    ).toBe("Cost centre");
  });

  it("falls back to the last part of the field name", () => {
    expect(
      fieldLabel({
        alternativeText: "",
        fieldName: "topmostSubform[0].Page1[0].f1_01[0]",
      })
    ).toBe("f1_01[0]");
    expect(fieldLabel({ fieldName: "cost_centre" })).toBe("cost_centre");
  });

  it("keeps a label on one line without a trailing colon", () => {
    expect(fieldLabel({ alternativeText: "Name of\n applicant:" })).toBe(
      "Name of applicant"
    );
  });
});

describe("filledFields", () => {
  it("gives one label: value line per filled field", () => {
    expect(
      filledFields([
        widget("Tx", "CC-4711", {
          alternativeText: "Cost centre",
        }),
        widget("Tx", ""),
        { subtype: "FreeText" },
        widget("Btn", "Express", {
          fieldName: "delivery",
          radioButton: true,
          buttonValue: "Express",
        }),
        widget("Btn", "Express", {
          fieldName: "delivery",
          radioButton: true,
          buttonValue: "Standard",
        }),
      ])
    ).toEqual(["Cost centre: CC-4711", "delivery: Express"]);
  });

  it("gives a checkbox field with several boxes once, as its value", () => {
    const box = () =>
      widget("Btn", "Large", {
        checkBox: true,
        fieldName: "size",
        alternativeText: "Size",
      });
    expect(filledFields([box(), box()])).toEqual(["Size: Large"]);
  });

  it("keeps different fields that share a label and a value", () => {
    const state = (fieldName) =>
      widget("Tx", "AK", { fieldName, alternativeText: "State" });
    expect(filledFields([state("state1"), state("state2")])).toEqual([
      "State: AK",
      "State: AK",
    ]);
  });

  it("puts a multiline value on one line", () => {
    expect(
      filledFields([widget("Tx", "Building B\r\nRoom 4", { fieldName: "n" })])
    ).toEqual(["n: Building B Room 4"]);
  });

  it("lists a field once when several of its widgets show the value", () => {
    const notes = widget("Tx", "B", { alternativeText: "Notes" });
    expect(filledFields([notes, notes])).toEqual(["Notes: B"]);
  });
});
