import { clamp, formatMs, progressFraction } from "@/lib/time";

describe("formatMs", () => {
  it("formats under a minute", () => {
    expect(formatMs(0)).toBe("0:00");
    expect(formatMs(5_000)).toBe("0:05");
    expect(formatMs(59_999)).toBe("0:59");
  });

  it("formats minutes", () => {
    expect(formatMs(60_000)).toBe("1:00");
    expect(formatMs(303_000)).toBe("5:03"); // the "05:03" seen in the reference
  });

  it("adds an hours field past 60 minutes", () => {
    expect(formatMs(3_600_000)).toBe("1:00:00");
    expect(formatMs(3_723_000)).toBe("1:02:03");
  });

  // A progress label that renders "NaN:aN" while audio loads is a visible bug.
  it("never emits NaN or negative output", () => {
    expect(formatMs(NaN)).toBe("0:00");
    expect(formatMs(-1)).toBe("0:00");
    expect(formatMs(Infinity)).toBe("0:00");
  });
});

describe("clamp", () => {
  it("bounds a value", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });

  it("collapses NaN to the minimum", () => {
    expect(clamp(NaN, 2, 10)).toBe(2);
  });
});

describe("progressFraction", () => {
  it("computes a fraction", () => {
    expect(progressFraction(50, 100)).toBe(0.5);
  });

  it("returns 0 for an unusable duration", () => {
    expect(progressFraction(50, 0)).toBe(0);
    expect(progressFraction(50, NaN)).toBe(0);
  });

  it("stays within 0..1 when position overruns duration", () => {
    expect(progressFraction(150, 100)).toBe(1);
  });
});
