import { describe, expect, it } from "vitest";
import { formValue, safeRedirectPath } from "../../src/infrastructure/supabase/auth-path";

describe("safeRedirectPath", () => {
  it("keeps local paths with query strings", () => {
    expect(safeRedirectPath("/dashboard?tab=cycles#active")).toBe(
      "/dashboard?tab=cycles#active",
    );
  });

  it.each([
    "https://attacker.example",
    "//attacker.example/path",
    "/\\attacker.example/path",
    "not-a-path",
  ])("uses the fallback for an unsafe redirect: %s", (value) => {
    expect(safeRedirectPath(value, "/")).toBe("/");
  });
});

describe("formValue", () => {
  it("returns only string form values", () => {
    const formData = new FormData();
    formData.set("email", "owner@example.test");
    formData.set("attachment", new File(["data"], "secret.txt"));

    expect(formValue(formData, "email")).toBe("owner@example.test");
    expect(formValue(formData, "attachment")).toBe("");
  });
});
