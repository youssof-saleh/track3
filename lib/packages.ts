import rawPackages from "../packages_test.json";
import type {
  NetworkToolInput,
  NormalizedPackage,
  PackageJsonField,
  PackageTier,
  PackageToolInput,
  RawPackageData,
  TableFieldDefinition,
  TableFilter,
} from "./types";

export const PACKAGE_JSON_FIELDS: PackageJsonField[] = [
  "Product",
  "Network",
  "Annual Limit",
  "Room",
  "Deductible%",
  "Hospital deductible limit (Co-Pay)",
  "Optical Limit",
  "Dental deductible",
  "Dental Limit",
  "Metarnity",
];

export const NETWORK_TABLE_FIELDS: PackageJsonField[] = [
  "Network",
  "Product",
  "Room",
  "Hospital deductible limit (Co-Pay)",
  "Optical Limit",
  "Dental Limit",
  "Metarnity",
];

const packageData = rawPackages as RawPackageData;

export const NORMALIZED_PACKAGES: NormalizedPackage[] =
  packageData.insurance_packages.map((pkg, index) => {
    const tier = cleanPackageTier(pkg.package_type);
    const network = pkg.general_info.Network;
    const duplicateCount = packageData.insurance_packages
      .slice(0, index + 1)
      .filter((item) => item.package_type === pkg.package_type && item.general_info.Network === network)
      .length;

    return {
      id: `${tier.toLowerCase()}-${network.toLowerCase()}-${index}`,
      sourceIndex: index,
      packageType: pkg.package_type,
      tier,
      network,
      label:
        duplicateCount > 1
          ? `${tier} Package - Network ${network} - Option ${duplicateCount}`
          : `${tier} Package - Network ${network}`,
      fields: pkg.general_info,
      benefits: pkg.benefits,
    };
  });

export const BENEFIT_NAMES = [
  ...new Set(NORMALIZED_PACKAGES.flatMap((pkg) => pkg.benefits.map((benefit) => benefit.Benefit))),
].sort();

export const DEFAULT_PACKAGE_FIELD_IDS = [
  "package_label",
  "general:Network",
  "general:Annual Limit",
  "general:Room",
  "general:Hospital deductible limit (Co-Pay)",
  "general:Optical Limit",
  "general:Dental Limit",
  "general:Metarnity",
];

export const DEFAULT_NETWORK_FIELD_IDS = [
  "general:Network",
  "package_label",
  "general:Room",
  "general:Hospital deductible limit (Co-Pay)",
  "general:Optical Limit",
  "general:Dental Limit",
  "general:Metarnity",
];

const POPULAR_GENERAL_FIELDS = new Set<PackageJsonField>([
  "Network",
  "Annual Limit",
  "Room",
  "Hospital deductible limit (Co-Pay)",
  "Optical Limit",
  "Dental Limit",
  "Metarnity",
]);

const POPULAR_BENEFIT_FIELDS = new Set([
  "Maternity and Childcare",
  "Dental Care",
  "Optical Care",
  "Telemedicine",
  "Emergency Treatment",
  "Outpatient Services",
]);

const GENERAL_FIELD_LABELS: Record<PackageJsonField, string> = {
  Product: "Product",
  Network: "Package network tier",
  "Annual Limit": "Annual Limit",
  Room: "Room",
  "Deductible%": "Deductible %",
  "Hospital deductible limit (Co-Pay)": "Hospital co-pay",
  "Optical Limit": "Optical Limit",
  "Dental deductible": "Dental deductible",
  "Dental Limit": "Dental Limit",
  Metarnity: "Maternity Limit",
};

export const TABLE_FIELD_DEFINITIONS: TableFieldDefinition[] = [
  {
    id: "package_label",
    label: "Package",
    group: "Package fields",
    popular: true,
    getValue: (pkg) => pkg.label,
  },
  {
    id: "package_tier",
    label: "Package tier",
    group: "Package fields",
    popular: true,
    getValue: (pkg) => pkg.tier,
  },
  ...PACKAGE_JSON_FIELDS.map<TableFieldDefinition>((field) => ({
    id: `general:${field}`,
    label: GENERAL_FIELD_LABELS[field],
    group: "Package fields",
    popular: POPULAR_GENERAL_FIELDS.has(field),
    getValue: (pkg) => pkg.fields[field] || "-",
  })),
  ...BENEFIT_NAMES.map<TableFieldDefinition>((benefitName) => ({
    id: `benefit:${benefitName}`,
    label: benefitName,
    group: "Benefits",
    popular: POPULAR_BENEFIT_FIELDS.has(benefitName),
    getValue: (pkg) => {
      const benefit = pkg.benefits.find((item) => item.Benefit === benefitName);
      return benefit?.["Limit (SAR)"] || benefit?.["Covered Services"] || "-";
    },
  })),
];

const FIELD_BY_ID = new Map(TABLE_FIELD_DEFINITIONS.map((field) => [field.id, field]));

export function getTableFields(fieldIds: string[]): TableFieldDefinition[] {
  const fields = fieldIds.map((fieldId) => FIELD_BY_ID.get(fieldId)).filter(Boolean) as TableFieldDefinition[];
  return fields.length ? fields : getTableFields(DEFAULT_PACKAGE_FIELD_IDS);
}

export function getFieldById(fieldId: string): TableFieldDefinition | null {
  return FIELD_BY_ID.get(fieldId) ?? null;
}

export function getFieldValue(pkg: NormalizedPackage, fieldId: string): string {
  return getFieldById(fieldId)?.getValue(pkg) || "-";
}

export function getFilterValues(packages: NormalizedPackage[], fieldId: string): string[] {
  const field = getFieldById(fieldId);
  if (!field) return [];

  return [...new Set(packages.map((pkg) => normalizeTableValue(field.getValue(pkg))).filter(Boolean))].sort(
    compareFilterValues,
  );
}

export function applyTableFilters(packages: NormalizedPackage[], filters: TableFilter[]): NormalizedPackage[] {
  return packages.filter((pkg) =>
    filters.every((filter) => normalizeTableValue(getFieldValue(pkg, filter.fieldId)) === filter.value),
  );
}

export function getRequestedFieldIds(requestedMetrics: PackageJsonField[]): string[] {
  return requestedMetrics.map((field) => `general:${field}`).filter((fieldId) => FIELD_BY_ID.has(fieldId));
}

export function selectPackages(
  input?: Pick<PackageToolInput, "packageNames" | "networks"> | Pick<NetworkToolInput, "packageNames" | "networkTiers"> | null,
): NormalizedPackage[] {
  if (!input) return NORMALIZED_PACKAGES;

  const packageNames = "packageNames" in input ? input.packageNames : [];
  const networks = "networks" in input ? input.networks : "networkTiers" in input ? input.networkTiers : [];

  const filtered = NORMALIZED_PACKAGES.filter((pkg) => {
    const packageMatch = packageNames.length === 0 || packageNames.includes(pkg.tier);
    const networkMatch = networks.length === 0 || networks.includes(pkg.network);
    return packageMatch && networkMatch;
  });

  return filtered.length > 0 ? filtered : NORMALIZED_PACKAGES;
}

export function cleanPackageTier(value: string): PackageTier {
  const normalized = value.toLowerCase();
  if (normalized.includes("basic")) return "Basic";
  if (normalized.includes("bronze")) return "Bronze";
  if (normalized.includes("silver")) return "Silver";
  if (normalized.includes("gold")) return "Gold";
  return "Diamond";
}

function normalizeTableValue(value: string): string {
  const cleanValue = value.trim();
  return cleanValue || "-";
}

function compareFilterValues(a: string, b: string): number {
  const numericMatchA = a.match(/\d+(?:\.\d+)?/);
  const numericMatchB = b.match(/\d+(?:\.\d+)?/);
  const numericA = numericMatchA ? Number(numericMatchA[0]) : Number.NaN;
  const numericB = numericMatchB ? Number(numericMatchB[0]) : Number.NaN;
  if (Number.isFinite(numericA) && Number.isFinite(numericB) && numericA !== numericB) {
    return numericA - numericB;
  }
  return a.localeCompare(b);
}
