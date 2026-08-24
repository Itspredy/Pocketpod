import {
  contrastInk,
  darken,
  hexToHsv,
  hsvToHex,
  isNearWhite,
  lighten,
  parseHex,
  rgbToHex,
} from "@/lib/color";

describe("parseHex", () => {
  it("accepts 6-digit, 3-digit, and bare forms", () => {
    expect(parseHex("#ff0000")).toEqual({ r: 255, g: 0, b: 0 });
    expect(parseHex("#f00")).toEqual({ r: 255, g: 0, b: 0 });
    expect(parseHex("48f6e4")).toEqual({ r: 0x48, g: 0xf6, b: 0xe4 });
    expect(parseHex("  #FFFFFF  ")).toEqual({ r: 255, g: 255, b: 255 });
  });

  // The hex field is edited keystroke by keystroke: partial input must not throw.
  it("returns null for partial or invalid input instead of throwing", () => {
    expect(parseHex("#a")).toBeNull();
    expect(parseHex("")).toBeNull();
    expect(parseHex("#gggggg")).toBeNull();
    expect(parseHex("#12345")).toBeNull();
  });
});

describe("hsv round trip", () => {
  it("survives a round trip for saturated colours", () => {
    for (const hex of ["#ff0000", "#00ff00", "#0000ff", "#48f6e4", "#6e1e1e"]) {
      const hsv = hexToHsv(hex);
      expect(hsv).not.toBeNull();
      expect(hsvToHex(hsv!)).toBe(hex);
    }
  });

  it("handles greys, where hue is undefined", () => {
    expect(hsvToHex(hexToHsv("#808080")!)).toBe("#808080");
    expect(hsvToHex(hexToHsv("#000000")!)).toBe("#000000");
    expect(hsvToHex(hexToHsv("#ffffff")!)).toBe("#ffffff");
  });

  it("normalises hue outside 0..360", () => {
    expect(hsvToHex({ h: 360, s: 1, v: 1 })).toBe("#ff0000");
    expect(hsvToHex({ h: -120, s: 1, v: 1 })).toBe("#0000ff");
  });
});

describe("darken / lighten", () => {
  it("darkens toward black", () => {
    expect(darken("#ffffff", 0.5)).toBe("#808080");
    expect(darken("#000000", 0.5)).toBe("#000000");
  });

  it("lightens toward white", () => {
    expect(lighten("#000000", 0.5)).toBe("#808080");
  });

  it("passes invalid input through untouched", () => {
    expect(darken("nope", 0.5)).toBe("nope");
  });
});

describe("isNearWhite", () => {
  // A white wheel needs a grey centre, not a "12% darker white" one that vanishes.
  it("flags whites that need a grey centre button", () => {
    expect(isNearWhite("#ffffff")).toBe(true);
    expect(isNearWhite("#fdfdfd")).toBe(true);
    expect(isNearWhite("#cccccc")).toBe(false);
    expect(isNearWhite("#48f6e4")).toBe(false);
  });
});

describe("contrastInk", () => {
  it("picks dark ink on light fills and white on dark", () => {
    expect(contrastInk("#ffffff")).toBe("#1C1C1E");
    expect(contrastInk("#2C2C2C")).toBe("#FFFFFF");
    expect(contrastInk("#A855F7")).toBe("#FFFFFF");
  });
});

describe("rgbToHex", () => {
  it("clamps and rounds out-of-range channels", () => {
    expect(rgbToHex({ r: -5, g: 300, b: 127.6 })).toBe("#00ff80");
  });
});
