import { HOSPITALS } from "./hospitals";
import { PACKAGE_JSON_FIELDS, NETWORK_TABLE_FIELDS } from "./packages";
import type {
  BudgetLevel,
  ChatMessage,
  HospitalToolInput,
  IntentAnalysis,
  IntentLanguage,
  NetworkToolInput,
  PackageJsonField,
  PackageTier,
  PackageToolInput,
  ProviderType,
  ToolIntent,
} from "./types";

type SignalDefinition = {
  label: string;
  terms: string[];
};

type SlotState = {
  packageNames: PackageTier[];
  networks: string[];
  city: string | null;
  familyMembers: number | null;
  children: number | null;
  budget: BudgetLevel | null;
  priorityBenefits: string[];
  requestedMetrics: PackageJsonField[];
  providerType: ProviderType | null;
  hospitalName: string | null;
  specialty: string | null;
  radiusKm: number | null;
};

const PACKAGE_SIGNALS: SignalDefinition[] = [
  {
    label: "package comparison",
    terms: [
      "package comparison",
      "compare package",
      "compare packages",
      "plan comparison",
      "benefit comparison",
      "compare benefits",
      "package",
      "packages",
      "plans",
      "benefits",
    ],
  },
  {
    label: "Arabic package comparison",
    terms: ["باقة", "الباقة", "باقات", "الباقات", "قارن الباقات", "مقارنة الباقات", "الخطة", "المزايا", "المنافع"],
  },
];

const NETWORK_SIGNALS: SignalDefinition[] = [
  {
    label: "network comparison",
    terms: [
      "network comparison",
      "network is better",
      "which network",
      "provider network",
      "provider",
      "providers",
      "network",
      "networks",
    ],
  },
  {
    label: "Arabic network comparison",
    terms: ["شبكة", "الشبكة", "الشبكات", "قارن الشبكات", "مقارنة الشبكات", "مقدمي الخدمة"],
  },
];

const HOSPITAL_SIGNALS: SignalDefinition[] = [
  {
    label: "hospital coverage",
    terms: [
      "hospital coverage",
      "hospital covered",
      "is covered",
      "covered",
      "coverage",
      "does tawuniya cover",
      "cover",
      "accepted",
      "accept",
      "in network",
      "hospital",
      "clinic",
    ],
  },
  {
    label: "Arabic hospital coverage",
    terms: ["مستشفى", "مستشفي", "عيادة", "تغطية", "مغطى", "مغطاة", "هل يغطي", "هل مغطى", "مقبول", "يشمل", "يغطي"],
  },
];

const CITY_TERMS: Array<{ city: string; terms: string[] }> = [
  { city: "Riyadh", terms: ["riyadh", "الرياض"] },
  { city: "Jeddah", terms: ["jeddah", "jeddahh", "جدة", "جده"] },
  { city: "Dammam", terms: ["dammam", "الدمام"] },
  { city: "Khobar", terms: ["khobar", " الخبر"] },
  { city: "Makkah", terms: ["makkah", "mecca", "مكة", "مكه"] },
];

const PACKAGE_TERMS: Array<{ tier: PackageTier; terms: string[] }> = [
  { tier: "Basic", terms: ["basic", "اساسي", "أساسي", "الأساسية", "الاساسيه"] },
  { tier: "Bronze", terms: ["bronze", "برونز", "برونزية", "البرونزية"] },
  { tier: "Silver", terms: ["silver", "فضي", "فضية", "الفضية"] },
  { tier: "Gold", terms: ["gold", "ذهبي", "ذهبية", "الذهبية"] },
  { tier: "Diamond", terms: ["diamond", "diamand", "ألماسي", "الماسي", "ألماسية", "الماسية"] },
];

const BUDGET_TERMS: Array<{ budget: BudgetLevel; terms: string[] }> = [
  { budget: "low", terms: ["low budget", "cheap", "affordable", "منخفض", "رخيص", "اقتصادي"] },
  { budget: "mid", terms: ["mid budget", "medium budget", "balanced", "متوسط", "متوسطة"] },
  { budget: "high", terms: ["high budget", "premium", "best coverage", "عالي", "مرتفعة", "فاخر"] },
];

const BENEFIT_TERMS: Array<{ benefit: string; terms: string[] }> = [
  { benefit: "Maternity and Childcare", terms: ["maternity", "pregnancy", "childcare", "ولادة", "حمل", "امومة", "أمومة"] },
  { benefit: "Dental Care", terms: ["dental", "teeth", "اسنان", "أسنان"] },
  { benefit: "Optical Care", terms: ["optical", "vision", "eye", "eyes", "نظر", "عيون"] },
  { benefit: "Telemedicine", terms: ["telemedicine", "remote care", "عن بعد", "طب عن بعد"] },
  { benefit: "Emergency Treatment", terms: ["emergency", "urgent", "طوارئ"] },
  { benefit: "Outpatient Services", terms: ["outpatient", "clinic visit", "خارجي", "عيادات"] },
];

const METRIC_TERMS: Array<{ field: PackageJsonField; terms: string[] }> = [
  { field: "Product", terms: ["product", "package name", "اسم الباقة"] },
  { field: "Network", terms: ["network", "tier", "شبكة"] },
  { field: "Annual Limit", terms: ["annual", "limit", "coverage limit", "الحد السنوي"] },
  { field: "Room", terms: ["room", "private room", "shared room", "غرفة"] },
  { field: "Deductible%", terms: ["deductible", "deductible percent", "تحمل"] },
  { field: "Hospital deductible limit (Co-Pay)", terms: ["copay", "co-pay", "hospital deductible", "مشاركة"] },
  { field: "Optical Limit", terms: ["optical", "vision", "نظر", "عيون"] },
  { field: "Dental deductible", terms: ["dental deductible", "تحمل الاسنان", "تحمل الأسنان"] },
  { field: "Dental Limit", terms: ["dental", "teeth", "اسنان", "أسنان"] },
  { field: "Metarnity", terms: ["maternity", "pregnancy", "ولادة", "حمل"] },
];

const SPECIALTY_TERMS: Array<{ specialty: string; terms: string[] }> = [
  { specialty: "Emergency", terms: ["emergency", "urgent", "طوارئ"] },
  { specialty: "Maternity", terms: ["maternity", "pregnancy", "ولادة", "حمل"] },
  { specialty: "Dental", terms: ["dental", "اسنان", "أسنان"] },
  { specialty: "Optical", terms: ["optical", "vision", "نظر", "عيون"] },
  { specialty: "Pediatrics", terms: ["pediatric", "children doctor", "اطفال", "أطفال"] },
  { specialty: "Cardiology", terms: ["cardiology", "heart", "قلب"] },
];

export function analyzeConversation(messages: ChatMessage[]): IntentAnalysis {
  return analyzeLatestMessage(messages);
}

export function analyzeLatestMessage(messages: ChatMessage[]): IntentAnalysis {
  const userMessages = messages.filter((message) => message.role === "user");
  const rawUserText = userMessages.at(-1)?.content.trim() ?? "";
  const contextText = userMessages
    .slice(Math.max(0, userMessages.length - 4), -1)
    .map((message) => message.content)
    .join("\n");
  const latestText = normalizeSearchText(rawUserText);
  const contextSearchText = normalizeSearchText(contextText);
  const language = detectLanguage(`${rawUserText}\n${contextText}`);
  const latestSlots = extractSlots(latestText, latestText, rawUserText);
  const contextSlots = extractSlots(contextSearchText, contextSearchText, contextText);
  const slots = mergeSlots(latestSlots, contextSlots);

  const latestPackageSignals = collectSignals(latestText, PACKAGE_SIGNALS);
  const latestNetworkSignals = collectSignals(latestText, NETWORK_SIGNALS);
  const latestHospitalSignals = collectSignals(latestText, HOSPITAL_SIGNALS);
  const contextPackageSignals = collectSignals(contextSearchText, PACKAGE_SIGNALS);
  const contextNetworkSignals = collectSignals(contextSearchText, NETWORK_SIGNALS);
  const contextHospitalSignals = collectSignals(contextSearchText, HOSPITAL_SIGNALS);
  const latestHasCoverageQuestion = hasCoverageQuestion(latestText);
  const latestMentionsComparison = mentionsComparison(latestText);

  const scores: Record<Exclude<ToolIntent, "none">, number> = {
    package_comparison:
      latestPackageSignals.length * 2 +
      latestSlots.packageNames.length * 1.7 +
      latestSlots.priorityBenefits.length * 0.6 +
      (latestMentionsComparison && (latestPackageSignals.length > 0 || latestSlots.packageNames.length > 0) ? 1.4 : 0) +
      contextPackageSignals.length * 0.2 +
      contextSlots.packageNames.length * 0.15,
    network_comparison:
      latestNetworkSignals.length * 1.7 +
      latestSlots.networks.length * 0.9 +
      (latestSlots.providerType ? 0.3 : 0) +
      (latestMentionsComparison && latestNetworkSignals.length > 0 ? 1.5 : 0) +
      contextNetworkSignals.length * 0.18 +
      contextSlots.networks.length * 0.12,
    hospital_coverage:
      latestHospitalSignals.length * 2.1 +
      (latestSlots.hospitalName ? 2.8 : 0) +
      (latestSlots.providerType === "Hospital" || latestSlots.providerType === "Clinic" ? 0.7 : 0) +
      (latestSlots.specialty ? 0.4 : 0) +
      (latestHasCoverageQuestion ? 1.9 : 0) +
      contextHospitalSignals.length * 0.2 +
      (contextSlots.hospitalName ? 0.35 : 0),
  };

  const winner = Object.entries(scores).sort((a, b) => b[1] - a[1])[0] as [
    Exclude<ToolIntent, "none">,
    number,
  ];

  if (!rawUserText || winner[1] < 1.4) {
    return {
      detected: false,
      intent: "none",
      confidence: rawUserText ? 0.18 : 0,
      language,
      reason: rawUserText
        ? "No package, network, or hospital coverage intent crossed the activation threshold."
        : "Waiting for the first user message.",
      matchedSignals: [],
      missingFields: [],
      toolInput: null,
    };
  }

  const intent = winner[0];
  const missingFields = getMissingFields(intent, slots);
  const matchedSignals = getMatchedSignals(
    intent,
    [...latestPackageSignals, ...contextPackageSignals.map((signal) => `context:${signal}`)],
    [...latestNetworkSignals, ...contextNetworkSignals.map((signal) => `context:${signal}`)],
    [...latestHospitalSignals, ...contextHospitalSignals.map((signal) => `context:${signal}`)],
    slots,
    latestHasCoverageQuestion,
  );
  const confidence = clamp(round2(0.42 + winner[1] * 0.11 - missingFields.length * 0.025), 0.49, 0.97);
  const toolInput = buildToolInput(intent, slots, rawUserText);

  return {
    detected: true,
    intent,
    confidence,
    language,
    reason: buildReason(intent, matchedSignals, missingFields),
    matchedSignals,
    missingFields,
    toolInput,
  };
}

function mergeSlots(latestSlots: SlotState, contextSlots: SlotState): SlotState {
  return {
    packageNames: unique([...latestSlots.packageNames, ...contextSlots.packageNames]),
    networks: unique([...latestSlots.networks, ...contextSlots.networks]),
    city: latestSlots.city ?? contextSlots.city,
    familyMembers: latestSlots.familyMembers ?? contextSlots.familyMembers,
    children: latestSlots.children ?? contextSlots.children,
    budget: latestSlots.budget ?? contextSlots.budget,
    priorityBenefits: unique([...latestSlots.priorityBenefits, ...contextSlots.priorityBenefits]),
    requestedMetrics: unique([...latestSlots.requestedMetrics, ...contextSlots.requestedMetrics]),
    providerType: latestSlots.providerType ?? contextSlots.providerType,
    hospitalName: latestSlots.hospitalName ?? contextSlots.hospitalName,
    specialty: latestSlots.specialty ?? contextSlots.specialty,
    radiusKm: latestSlots.radiusKm ?? contextSlots.radiusKm,
  };
}

function extractSlots(searchableText: string, latestText: string, rawUserText: string): SlotState {
  return {
    packageNames: unique(PACKAGE_TERMS.filter((item) => hasAny(searchableText, item.terms)).map((item) => item.tier)),
    networks: extractNetworks(searchableText),
    city: CITY_TERMS.find((item) => hasAny(searchableText, item.terms))?.city ?? null,
    familyMembers: extractNumber(searchableText, [
      /family of\s+(\d+)/,
      /(\d+)\s+(people|members|persons|family members)/,
      /عائله من\s+(\d+)/,
      /اسره من\s+(\d+)/,
      /(\d+)\s+(افراد|أفراد|اشخاص|أشخاص)/,
    ]),
    children: extractChildren(searchableText),
    budget: BUDGET_TERMS.find((item) => hasAny(searchableText, item.terms))?.budget ?? null,
    priorityBenefits: unique(BENEFIT_TERMS.filter((item) => hasAny(searchableText, item.terms)).map((item) => item.benefit)),
    requestedMetrics: unique(METRIC_TERMS.filter((item) => hasAny(searchableText, item.terms)).map((item) => item.field)),
    providerType: extractProviderType(searchableText),
    hospitalName: extractHospitalName(searchableText, rawUserText),
    specialty: SPECIALTY_TERMS.find((item) => hasAny(searchableText, item.terms))?.specialty ?? null,
    radiusKm: extractNumber(latestText, [/(\d+)\s*(km|kilometer|kilometers|كيلو)/]),
  };
}

function buildToolInput(
  intent: Exclude<ToolIntent, "none">,
  slots: SlotState,
  rawUserText: string,
): PackageToolInput | NetworkToolInput | HospitalToolInput {
  if (intent === "network_comparison") {
    return {
      kind: "network_comparison",
      networkTiers: slots.networks,
      packageNames: slots.packageNames,
      city: slots.city,
      providerType: slots.providerType,
      priorityMetrics: slots.requestedMetrics,
      selectedPackageFields: NETWORK_TABLE_FIELDS,
      rawUserText,
    };
  }

  if (intent === "hospital_coverage") {
    return {
      kind: "hospital_coverage",
      hospitalName: slots.hospitalName,
      city: slots.city,
      networkFilters: slots.networks,
      packageNames: slots.packageNames,
      specialty: slots.specialty,
      radiusKm: slots.radiusKm,
      rawUserText,
    };
  }

  return {
    kind: "package_comparison",
    packageNames: slots.packageNames,
    networks: slots.networks,
    city: slots.city,
    familyMembers: slots.familyMembers,
    children: slots.children,
    budget: slots.budget,
    priorityBenefits: slots.priorityBenefits,
    requestedMetrics: slots.requestedMetrics,
    packageFields: PACKAGE_JSON_FIELDS,
    rawUserText,
  };
}

function getMissingFields(intent: Exclude<ToolIntent, "none">, slots: SlotState): string[] {
  if (intent === "hospital_coverage") {
    return [
      !slots.hospitalName ? "hospital_name" : null,
      !slots.city ? "city" : null,
      slots.networks.length === 0 && slots.packageNames.length === 0 ? "network_or_package_filter" : null,
    ].filter(Boolean) as string[];
  }

  if (intent === "network_comparison") {
    return [
      !slots.city ? "city" : null,
      slots.networks.length === 0 && slots.packageNames.length === 0 ? "network_tiers_or_package_names" : null,
    ].filter(Boolean) as string[];
  }

  return [
    slots.packageNames.length === 0 && slots.networks.length === 0 ? "package_names_or_networks" : null,
    !slots.city ? "city" : null,
    !slots.budget ? "budget" : null,
  ].filter(Boolean) as string[];
}

function getMatchedSignals(
  intent: Exclude<ToolIntent, "none">,
  packageSignals: string[],
  networkSignals: string[],
  hospitalSignals: string[],
  slots: SlotState,
  latestHasCoverageQuestion: boolean,
): string[] {
  const baseSignals =
    intent === "hospital_coverage"
      ? hospitalSignals
      : intent === "network_comparison"
        ? networkSignals
        : packageSignals;

  return unique([
    ...baseSignals,
    ...slots.packageNames.map((tier) => `package:${tier}`),
    ...slots.networks.map((network) => `network:${network}`),
    slots.city ? `city:${slots.city}` : null,
    slots.hospitalName ? `hospital:${slots.hospitalName}` : null,
    slots.budget ? `budget:${slots.budget}` : null,
    latestHasCoverageQuestion && intent === "hospital_coverage" ? "coverage-question" : null,
  ].filter(Boolean) as string[]);
}

function buildReason(intent: Exclude<ToolIntent, "none">, matchedSignals: string[], missingFields: string[]): string {
  const label = {
    package_comparison: "Package comparison intent",
    network_comparison: "Network comparison intent",
    hospital_coverage: "Hospital coverage intent",
  }[intent];

  const signalCopy = matchedSignals.length
    ? `Matched ${matchedSignals.slice(0, 4).join(", ")}.`
    : "Matched a general intent phrase.";
  const missingCopy = missingFields.length ? ` Still missing ${missingFields.join(", ")}.` : " Enough fields are present to activate.";
  return `${label} detected. ${signalCopy}${missingCopy}`;
}

function collectSignals(text: string, definitions: SignalDefinition[]): string[] {
  return definitions.filter((definition) => hasAny(text, definition.terms)).map((definition) => definition.label);
}

function extractNetworks(text: string): string[] {
  const matches = [
    ...Array.from(text.matchAll(/\bnetwork\s*(?:tier\s*)?([mrs]|\d{1,2})\b/g)),
    ...Array.from(text.matchAll(/\bn\s*([mrs]|\d{1,2})\b/g)),
    ...Array.from(text.matchAll(/(?:ال)?شبكه\s*([mrs]|\d{1,2})/g)),
  ];

  return unique(matches.map((match) => match[1].toUpperCase()));
}

function extractChildren(text: string): number | null {
  if (text.includes("طفلين")) return 2;
  if (text.includes("طفل واحد")) return 1;
  return extractNumber(text, [/(\d+)\s+(kids|children|child)/, /(\d+)\s+(اطفال|أطفال|طفل)/]);
}

function extractProviderType(text: string): ProviderType | null {
  if (hasAny(text, ["hospital", "مستشفى", "مستشفي"])) return "Hospital";
  if (hasAny(text, ["clinic", "عيادة"])) return "Clinic";
  if (hasAny(text, ["workshop", "garage", "ورشة"])) return "Workshop";
  return null;
}

function extractHospitalName(searchableText: string, rawUserText: string): string | null {
  const directMatch = HOSPITALS.find((hospital) => hasAny(searchableText, [hospital.name, ...hospital.aliases]));
  if (directMatch) return directMatch.name;

  const englishMatch = rawUserText.match(/(?:hospital|clinic)\s+([A-Z][\w.'-]+(?:\s+[A-Z][\w.'-]+){0,3})/);
  if (englishMatch) return englishMatch[1].trim();
  return null;
}

function extractNumber(text: string, patterns: RegExp[]): number | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return Number(match[1]);
  }
  return null;
}

function mentionsComparison(text: string): boolean {
  return hasAny(text, ["compare", "comparison", "better", "best", "قارن", "مقارنة", "افضل", "أفضل"]);
}

function hasCoverageQuestion(text: string): boolean {
  return hasAny(text, [
    "covered",
    "coverage",
    "cover",
    "accepted",
    "accept",
    "in network",
    "مغطي",
    "مغطاه",
    "تغطيه",
    "يغطي",
    "تغطي",
    "يشمل",
    "مقبول",
    "مقبوله",
  ]);
}

function detectLanguage(text: string): IntentLanguage {
  const hasArabic = /[\u0600-\u06FF]/.test(text);
  const hasEnglish = /[A-Za-z]/.test(text);
  if (hasArabic && hasEnglish) return "mixed";
  if (hasArabic) return "ar";
  if (hasEnglish) return "en";
  return "unknown";
}

function normalizeSearchText(value: string): string {
  return normalizeDigits(value)
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u065F]/g, "")
    .replace(/[^\p{L}\p{N}\s%.-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeDigits(value: string): string {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  return value.replace(/[٠-٩۰-۹]/g, (digit) => {
    const arabicIndex = arabicDigits.indexOf(digit);
    if (arabicIndex >= 0) return String(arabicIndex);
    return String(persianDigits.indexOf(digit));
  });
}

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(normalizeSearchText(term)));
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
