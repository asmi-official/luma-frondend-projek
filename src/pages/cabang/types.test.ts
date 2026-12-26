import { describe, expect, it } from "vitest";
import { formatTaxRateInput, parseTaxRate } from "./types";

describe("tax rate field", () => {
  it("reads what people type, with a comma or a dot", () => {
    expect(["", "11", "2,5", "2.25", "100"].map(parseTaxRate)).toEqual([0, 11, 2.5, 2.25, 100]);
  });

  it("refuses anything else", () => {
    expect(["101", "-1", "abc", "1,234", "10%"].every((text) => Number.isNaN(parseTaxRate(text)))).toBe(true);
  });

  it("shows the saved rate the way it is typed", () => {
    expect(["0.00", "11.00", "2.50"].map(formatTaxRateInput)).toEqual(["", "11", "2,5"]);
  });
});
