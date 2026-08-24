import {
  accumulateTicks,
  angleFromCenter,
  createAccumulator,
  deltaAngle,
  moveSelection,
  zoneForTouch,
} from "@/lib/wheel";

const G = { cx: 100, cy: 100, outerRadius: 60, centerRadius: 20 };

describe("angleFromCenter", () => {
  it("puts 0° at 12 o'clock and increases clockwise", () => {
    expect(angleFromCenter(100, 40, 100, 100)).toBeCloseTo(0); // up
    expect(angleFromCenter(160, 100, 100, 100)).toBeCloseTo(90); // right
    expect(angleFromCenter(100, 160, 100, 100)).toBeCloseTo(180); // down
    expect(angleFromCenter(40, 100, 100, 100)).toBeCloseTo(270); // left
  });

  it("always returns [0, 360)", () => {
    for (let i = 0; i < 360; i += 7) {
      const rad = (i * Math.PI) / 180;
      const a = angleFromCenter(
        100 + Math.sin(rad) * 50,
        100 - Math.cos(rad) * 50,
        100,
        100
      );
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(360);
    }
  });
});

describe("deltaAngle", () => {
  it("returns the signed short way round", () => {
    expect(deltaAngle(10, 30)).toBe(20);
    expect(deltaAngle(30, 10)).toBe(-20);
  });

  // This is the bug the module exists to prevent: a naive `to - from` gives -359
  // here, which would fling the selection to the far end of the list.
  it("does not blow up crossing the 0/360 seam", () => {
    expect(deltaAngle(359, 1)).toBe(2);
    expect(deltaAngle(1, 359)).toBe(-2);
    expect(deltaAngle(350, 10)).toBe(20);
    expect(deltaAngle(10, 350)).toBe(-20);
  });

  it("stays within (-180, 180]", () => {
    for (let a = 0; a < 360; a += 13) {
      for (let b = 0; b < 360; b += 17) {
        const d = deltaAngle(a, b);
        expect(d).toBeGreaterThan(-180.0001);
        expect(d).toBeLessThanOrEqual(180.0001);
      }
    }
  });
});

describe("zoneForTouch", () => {
  it("detects the centre button", () => {
    expect(zoneForTouch(100, 100, G)).toBe("center");
    expect(zoneForTouch(110, 100, G)).toBe("center");
  });

  it("maps each ring sector to its label", () => {
    expect(zoneForTouch(100, 55, G)).toBe("menu"); // top
    expect(zoneForTouch(145, 100, G)).toBe("next"); // right
    expect(zoneForTouch(100, 145, G)).toBe("playPause"); // bottom
    expect(zoneForTouch(55, 100, G)).toBe("prev"); // left
  });

  it("ignores touches outside the wheel", () => {
    expect(zoneForTouch(100, 10, G)).toBeNull();
    expect(zoneForTouch(200, 200, G)).toBeNull();
  });

  it("keeps each label at the centre of its own sector", () => {
    // 44° from the top is still MENU; 46° has crossed into NEXT.
    const at = (deg: number) => {
      const rad = (deg * Math.PI) / 180;
      return zoneForTouch(100 + Math.sin(rad) * 40, 100 - Math.cos(rad) * 40, G);
    };
    expect(at(44)).toBe("menu");
    expect(at(46)).toBe("next");
    expect(at(316)).toBe("menu");
    expect(at(314)).toBe("prev");
  });
});

describe("accumulateTicks", () => {
  it("emits nothing below the threshold", () => {
    const acc = createAccumulator(0);
    expect(accumulateTicks(acc, 10).ticks).toBe(0);
  });

  it("emits one tick per 18° of travel", () => {
    const acc = createAccumulator(0);
    expect(accumulateTicks(acc, 18).ticks).toBe(1);
    expect(accumulateTicks(acc, 54).ticks).toBe(3);
  });

  it("is negative anticlockwise", () => {
    const acc = createAccumulator(100);
    expect(accumulateTicks(acc, 82).ticks).toBe(-1);
  });

  // Without carrying the remainder, a slow drag rounds to zero on every sample and
  // the wheel feels dead.
  it("carries sub-tick rotation between samples", () => {
    let acc = createAccumulator(0);
    let total = 0;
    for (let i = 1; i <= 18; i++) {
      const r = accumulateTicks(acc, i); // 1° at a time
      total += r.ticks;
      acc = r.next;
    }
    expect(total).toBe(1);
  });

  it("accumulates correctly across the seam", () => {
    let acc = createAccumulator(350);
    const r = accumulateTicks(acc, 8); // +18° through 0
    expect(r.ticks).toBe(1);
  });
});

describe("moveSelection", () => {
  it("moves within bounds", () => {
    expect(moveSelection(0, 1, 5)).toBe(1);
    expect(moveSelection(3, -2, 5)).toBe(1);
  });

  it("clamps instead of wrapping", () => {
    expect(moveSelection(0, -1, 5)).toBe(0);
    expect(moveSelection(4, 1, 5)).toBe(4);
    expect(moveSelection(0, 99, 5)).toBe(4);
  });

  it("handles an empty list", () => {
    expect(moveSelection(0, 1, 0)).toBe(0);
  });
});
