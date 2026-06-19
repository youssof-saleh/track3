import { describe, expect, it } from "vitest";
import {
  BENEFIT_NAMES,
  NORMALIZED_PACKAGES,
  PACKAGE_JSON_FIELDS,
  TABLE_FIELD_DEFINITIONS,
  applyTableFilters,
  getFilterValues,
  getTableFields,
  selectPackages,
} from "./packages";

describe("package table fields", () => {
  it("exposes every general_info field as a selectable table field", () => {
    const fieldIds = new Set(TABLE_FIELD_DEFINITIONS.map((field) => field.id));

    PACKAGE_JSON_FIELDS.forEach((field) => {
      expect(fieldIds.has(`general:${field}`)).toBe(true);
    });
  });

  it("exposes all benefit names as addable table fields", () => {
    const benefitFieldIds = TABLE_FIELD_DEFINITIONS.filter((field) => field.group === "Benefits").map(
      (field) => field.id,
    );

    expect(benefitFieldIds).toHaveLength(23);
    BENEFIT_NAMES.forEach((benefitName) => {
      expect(benefitFieldIds).toContain(`benefit:${benefitName}`);
    });
  });

  it("keeps all 8 package variants visible before filters", () => {
    expect(selectPackages(null)).toHaveLength(8);
  });

  it("filters by network exact value", () => {
    const filtered = applyTableFilters(NORMALIZED_PACKAGES, [{ fieldId: "general:Network", value: "7" }]);

    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.tier).toBe("Diamond");
  });

  it("filters by room exact value", () => {
    const filtered = applyTableFilters(NORMALIZED_PACKAGES, [{ fieldId: "general:Room", value: "Private" }]);

    expect(filtered).toHaveLength(2);
    expect(filtered.map((pkg) => pkg.tier)).toEqual(["Gold", "Diamond"]);
  });

  it("filters by a benefit field exact value", () => {
    const values = getFilterValues(NORMALIZED_PACKAGES, "benefit:Telemedicine");
    const filtered = applyTableFilters(NORMALIZED_PACKAGES, [
      { fieldId: "benefit:Telemedicine", value: values[0] ?? "" },
    ]);

    expect(values.length).toBeGreaterThan(0);
    expect(filtered.length).toBeGreaterThan(0);
  });

  it("resolves selected field definitions in order", () => {
    const fields = getTableFields(["package_label", "general:Network", "benefit:Dental Care"]);

    expect(fields.map((field) => field.label)).toEqual(["Package", "Package network tier", "Dental Care"]);
  });
});
