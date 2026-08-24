import { useDeviceNavStore } from "@/store/deviceNavStore";

beforeEach(() => {
  useDeviceNavStore.setState({ stack: [{ name: "menu" }], selection: {} });
});

describe("deviceNavStore navigation", () => {
  it("pushes and pops", () => {
    useDeviceNavStore.getState().push({ name: "songs" });
    expect(useDeviceNavStore.getState().stack.map((r) => r.name)).toEqual([
      "menu",
      "songs",
    ]);
    useDeviceNavStore.getState().pop();
    expect(useDeviceNavStore.getState().stack.map((r) => r.name)).toEqual(["menu"]);
  });

  it("never pops the root", () => {
    useDeviceNavStore.getState().pop();
    expect(useDeviceNavStore.getState().stack).toHaveLength(1);
  });

  it("resets stack to root menu from any deep screen", () => {
    useDeviceNavStore.getState().push({ name: "settings" });
    useDeviceNavStore.getState().push({ name: "playlists" });
    expect(useDeviceNavStore.getState().stack).toHaveLength(3);
    useDeviceNavStore.getState().resetToRoot();
    expect(useDeviceNavStore.getState().stack.map((r) => r.name)).toEqual(["menu"]);
  });
});

describe("moveSelectionBy", () => {
  it("moves and clamps like the pure moveSelection helper", () => {
    const store = useDeviceNavStore.getState();
    store.moveSelectionBy("menu", 2, 5);
    expect(useDeviceNavStore.getState().selection.menu).toBe(2);
    store.moveSelectionBy("menu", 99, 5);
    expect(useDeviceNavStore.getState().selection.menu).toBe(4);
  });

  // Regression for B4: a wheel scrub calls this many times synchronously, faster
  // than any React render. Each call must see the previous call's result.
  it("accumulates across many synchronous calls instead of collapsing to one step", () => {
    const store = useDeviceNavStore.getState();
    for (let i = 0; i < 3; i++) {
      store.moveSelectionBy("menu", 1, 10);
    }
    expect(useDeviceNavStore.getState().selection.menu).toBe(3);
  });

  it("keeps other keys independent, e.g. per-playlist selection", () => {
    const store = useDeviceNavStore.getState();
    store.moveSelectionBy("playlistDetail:p1", 1, 5);
    store.moveSelectionBy("playlistDetail:p2", 3, 5);
    const { selection } = useDeviceNavStore.getState();
    expect(selection["playlistDetail:p1"]).toBe(1);
    expect(selection["playlistDetail:p2"]).toBe(3);
  });
});
