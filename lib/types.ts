export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
};

export type ToolIntent =
  | "package_comparison"
  | "network_comparison"
  | "hospital_coverage"
  | "none";

export type IntentLanguage = "en" | "ar" | "mixed" | "unknown";

export type PackageTier = "Basic" | "Bronze" | "Silver" | "Gold" | "Diamond";

export type BudgetLevel = "low" | "mid" | "high";

export type ProviderType = "Hospital" | "Clinic" | "Workshop";

export type PackageJsonField =
  | "Product"
  | "Network"
  | "Annual Limit"
  | "Room"
  | "Deductible%"
  | "Hospital deductible limit (Co-Pay)"
  | "Optical Limit"
  | "Dental deductible"
  | "Dental Limit"
  | "Metarnity";

export type PackageGeneralInfo = Record<PackageJsonField, string>;

export type PackageBenefit = {
  Benefit: string;
  "Benefit Description": string;
  "Covered Services": string;
  "Limit (SAR)": string;
};

export type RawInsurancePackage = {
  package_type: string;
  general_info: PackageGeneralInfo;
  benefits: PackageBenefit[];
};

export type RawPackageData = {
  insurance_packages: RawInsurancePackage[];
};

export type NormalizedPackage = {
  id: string;
  sourceIndex: number;
  packageType: string;
  tier: PackageTier;
  network: string;
  label: string;
  fields: PackageGeneralInfo;
  benefits: PackageBenefit[];
};

export type TableFieldGroup = "Popular" | "Package fields" | "Benefits";

export type TableFieldDefinition = {
  id: string;
  label: string;
  group: TableFieldGroup;
  popular: boolean;
  getValue: (pkg: NormalizedPackage) => string;
};

export type TableFilter = {
  fieldId: string;
  value: string;
};

export type PackageToolInput = {
  kind: "package_comparison";
  packageNames: PackageTier[];
  networks: string[];
  city: string | null;
  familyMembers: number | null;
  children: number | null;
  budget: BudgetLevel | null;
  priorityBenefits: string[];
  requestedMetrics: PackageJsonField[];
  packageFields: PackageJsonField[];
  rawUserText: string;
};

export type NetworkToolInput = {
  kind: "network_comparison";
  networkTiers: string[];
  packageNames: PackageTier[];
  city: string | null;
  providerType: ProviderType | null;
  priorityMetrics: PackageJsonField[];
  selectedPackageFields: PackageJsonField[];
  rawUserText: string;
};

export type HospitalToolInput = {
  kind: "hospital_coverage";
  hospitalName: string | null;
  city: string | null;
  networkFilters: string[];
  packageNames: PackageTier[];
  specialty: string | null;
  radiusKm: number | null;
  rawUserText: string;
};

export type IntentAnalysis = {
  detected: boolean;
  intent: ToolIntent;
  confidence: number;
  language: IntentLanguage;
  reason: string;
  matchedSignals: string[];
  missingFields: string[];
  toolInput: PackageToolInput | NetworkToolInput | HospitalToolInput | null;
};
