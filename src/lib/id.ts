/**
 * RFC4122-shaped v4 id. Not cryptographically strong — these are local record keys,
 * never security tokens. Avoids a `uuid` dependency and its crypto polyfill on RN.
 */
export function uuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
