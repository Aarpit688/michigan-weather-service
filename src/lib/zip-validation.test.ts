import { describe, expect, it } from "bun:test";
import { getZipValidationError, isValidMichiganZip } from "./zip-validation";

describe("isValidMichiganZip", () => {
  it("accepts valid 5-digit Michigan ZIP codes at boundaries and in range", () => {
    expect(isValidMichiganZip("48001")).toBe(true);
    expect(isValidMichiganZip("48104")).toBe(true);
    expect(isValidMichiganZip("49971")).toBe(true);
    expect(isValidMichiganZip(" 48823 ")).toBe(true);
  });

  it("rejects out-of-state, incomplete, and non-numeric ZIP codes", () => {
    expect(isValidMichiganZip("48000")).toBe(false);
    expect(isValidMichiganZip("49972")).toBe(false);
    expect(isValidMichiganZip("10001")).toBe(false);
    expect(isValidMichiganZip("4810")).toBe(false);
    expect(isValidMichiganZip("481041")).toBe(false);
    expect(isValidMichiganZip("abcde")).toBe(false);
    expect(isValidMichiganZip("")).toBe(false);
  });
});

describe("getZipValidationError", () => {
  it("returns an inline message for invalid or out-of-state numeric ZIP inputs", () => {
    expect(getZipValidationError("10001")).toBe(
      "Please enter a valid 5-digit Michigan ZIP code (48001–49971).",
    );
    expect(getZipValidationError("481")).toBe(
      "Please enter a valid 5-digit Michigan ZIP code (48001–49971).",
    );
    expect(getZipValidationError("48104")).toBeNull();
    expect(getZipValidationError("Ann Arbor")).toBeNull();
  });
});
