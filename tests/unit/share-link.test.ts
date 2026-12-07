import { describe, expect, it, vi } from "vitest";
import { copyTextToClipboard } from "../../src/ui/clipboard";

describe("copyTextToClipboard", () => {
  it("reports successful clipboard writes", async () => {
    const clipboard = { writeText: vi.fn().mockResolvedValue(undefined) };

    await expect(copyTextToClipboard("https://example.test/app", clipboard)).resolves.toBe(true);
    expect(clipboard.writeText).toHaveBeenCalledWith("https://example.test/app");
  });

  it("reports clipboard denial so the UI can expose its selectable fallback", async () => {
    const clipboard = { writeText: vi.fn().mockRejectedValue(new Error("denied")) };

    await expect(copyTextToClipboard("https://example.test/app", clipboard)).resolves.toBe(false);
  });
});
