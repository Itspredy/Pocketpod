import {
  buildQueue,
  nextIndexOnEnd,
  nextIndexOnSkip,
  prevIndexOnSkip,
  pruneQueue,
  retargetForShuffleToggle,
  shouldRestartInsteadOfPrev,
  shuffle,
} from "@/lib/queue";

/** Deterministic RNG so shuffles are reproducible under test. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const IDS = ["a", "b", "c", "d", "e"];

describe("shuffle", () => {
  it("keeps every element exactly once", () => {
    const out = shuffle(IDS, seeded(1));
    expect(out.slice().sort()).toEqual(IDS.slice().sort());
  });

  it("does not mutate the input", () => {
    const input = IDS.slice();
    shuffle(input, seeded(2));
    expect(input).toEqual(IDS);
  });

  it("is deterministic for a given seed", () => {
    expect(shuffle(IDS, seeded(7))).toEqual(shuffle(IDS, seeded(7)));
  });

  it("handles empty and single-element inputs", () => {
    expect(shuffle([], seeded(1))).toEqual([]);
    expect(shuffle(["x"], seeded(1))).toEqual(["x"]);
  });
});

describe("buildQueue", () => {
  it("keeps order and finds the start index when not shuffling", () => {
    expect(buildQueue(IDS, "c", false)).toEqual({ queue: IDS, index: 2 });
  });

  it("falls back to index 0 when the start id is unknown", () => {
    expect(buildQueue(IDS, "zzz", false).index).toBe(0);
  });

  // Tapping a song and hearing a different one start is the classic shuffle bug.
  it("forces the tapped song to the front when shuffling", () => {
    const { queue, index } = buildQueue(IDS, "d", true, seeded(3));
    expect(queue[0]).toBe("d");
    expect(index).toBe(0);
    expect(queue.slice().sort()).toEqual(IDS.slice().sort());
  });

  it("handles an empty library", () => {
    expect(buildQueue([], null, true)).toEqual({ queue: [], index: 0 });
  });
});

describe("nextIndexOnEnd", () => {
  it("advances and then stops when repeat is off", () => {
    expect(nextIndexOnEnd(0, 3, "off")).toBe(1);
    expect(nextIndexOnEnd(2, 3, "off")).toBeNull();
  });

  it("wraps when repeat is all", () => {
    expect(nextIndexOnEnd(2, 3, "all")).toBe(0);
  });

  it("stays put when repeat is one", () => {
    expect(nextIndexOnEnd(1, 3, "one")).toBe(1);
    expect(nextIndexOnEnd(2, 3, "one")).toBe(2);
  });

  it("returns null for an empty queue", () => {
    expect(nextIndexOnEnd(0, 0, "all")).toBeNull();
  });
});

describe("nextIndexOnSkip / prevIndexOnSkip", () => {
  // Repeat-one loops a track that ends, but must not trap a user who presses skip.
  it("still advances under repeat one", () => {
    expect(nextIndexOnSkip(1, 3, "one")).toBe(2);
  });

  it("clamps at the end when repeat is off", () => {
    expect(nextIndexOnSkip(2, 3, "off")).toBe(2);
  });

  it("wraps at the end when repeat is all", () => {
    expect(nextIndexOnSkip(2, 3, "all")).toBe(0);
    expect(prevIndexOnSkip(0, 3, "all")).toBe(2);
  });

  it("clamps at the start when repeat is off", () => {
    expect(prevIndexOnSkip(0, 3, "off")).toBe(0);
  });
});

describe("shouldRestartInsteadOfPrev", () => {
  it("restarts the track past 3 seconds", () => {
    expect(shouldRestartInsteadOfPrev(3001)).toBe(true);
    expect(shouldRestartInsteadOfPrev(2999)).toBe(false);
  });
});

describe("retargetForShuffleToggle", () => {
  it("keeps the current song playing when shuffle turns on", () => {
    const { queue, index } = retargetForShuffleToggle(IDS, "c", true, seeded(5));
    expect(queue[index]).toBe("c");
  });

  it("restores the original order and position when shuffle turns off", () => {
    const { queue, index } = retargetForShuffleToggle(IDS, "d", false);
    expect(queue).toEqual(IDS);
    expect(index).toBe(3);
  });

  it("survives an empty queue", () => {
    expect(retargetForShuffleToggle([], null, true)).toEqual({ queue: [], index: 0 });
  });
});

describe("pruneQueue", () => {
  const playable = (id: string) => id !== "c";

  it("drops unplayable ids and follows the current track", () => {
    const { queue, index } = pruneQueue(IDS, 3, playable);
    expect(queue).toEqual(["a", "b", "d", "e"]);
    expect(queue[index]).toBe("d");
  });

  it("holds the ordinal position when the current track disappears", () => {
    const { queue, index } = pruneQueue(IDS, 2, playable);
    expect(queue).toEqual(["a", "b", "d", "e"]);
    expect(index).toBe(2);
  });

  it("returns an empty queue when nothing is playable", () => {
    expect(pruneQueue(IDS, 0, () => false)).toEqual({ queue: [], index: 0 });
  });
});
