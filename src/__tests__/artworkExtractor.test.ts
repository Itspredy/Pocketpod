import { findEmbeddedImageBytes } from "@/lib/artworkExtractor";

describe("findEmbeddedImageBytes", () => {
  it("extracts JPEG image bytes when valid magic header and footer exist", () => {
    const header = new Uint8Array([0x00, 0x11, 0x22, 0xff, 0xd8, 0xff, 0xe0]);
    const body = new Uint8Array(1200).fill(0xaa);
    const footer = new Uint8Array([0xff, 0xd9, 0x00]);

    const buffer = new Uint8Array([...header, ...body, ...footer]);
    const result = findEmbeddedImageBytes(buffer);

    expect(result).not.toBeNull();
    expect(result?.extension).toBe("jpg");
    // Starts at FF D8 FF E0 (4 bytes), includes the 1200-byte body, and ends
    // after the FF D9 marker (2 bytes).
    expect(result?.data.length).toBe(4 + 1200 + 2);
  });

  it("extracts PNG image bytes when PNG header and IEND chunk exist", () => {
    const header = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const body = new Uint8Array(1200).fill(0xbb);
    const footer = new Uint8Array([0x49, 0x45, 0x4e, 0x44, 0x12, 0x34, 0x56, 0x78]);

    const buffer = new Uint8Array([...header, ...body, ...footer]);
    const result = findEmbeddedImageBytes(buffer);

    expect(result).not.toBeNull();
    expect(result?.extension).toBe("png");
    expect(result?.data.length).toBe(8 + 1200 + 8);
  });

  it("returns null when no valid image magic bytes exist", () => {
    const dummyBuffer = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(findEmbeddedImageBytes(dummyBuffer)).toBeNull();
  });
});
