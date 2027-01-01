import { describe, it, expect } from "vitest";
import { priceMatches } from "../course-price";

describe("priceMatches", () => {
  it("ዋጋው ሲመሳሰል true", () => {
    expect(priceMatches(999, 99900, 999)).toBe(true);
  });
  it("ነፃ ኮርስ (0) ሲመሳሰል true", () => {
    expect(priceMatches(0, 0, 0)).toBe(true);
  });
  it("ሳንቲም ሲለያይ false", () => {
    expect(priceMatches(999, 99800, 999)).toBe(false);
  });
  it("Chapa መጠን ሲለያይ false", () => {
    expect(priceMatches(999, 99900, 500)).toBe(false);
  });
  it("ቀድሞ ዋጋው ከተቀየረ (ለምሳሌ 1500→999) false", () => {
    expect(priceMatches(999, 150000, 999)).toBe(false);
  });
});
