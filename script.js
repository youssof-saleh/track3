const PACKAGE_FIELDS = [
  ["Annual limit", "Annual Limit"],
  ["Network", "Network"],
  ["Room", "Room"],
  ["Deductible", "Deductible%"],
  ["Hospital co-pay", "Hospital deductible limit (Co-Pay)"],
  ["Optical limit", "Optical Limit"],
  ["Dental limit", "Dental Limit"],
  ["Maternity limit", "Metarnity"],
];

const DEFAULT_BENEFITS = [
  "Maternity and Childcare",
  "Dental Care",
  "Optical Care",
  "Telemedicine",
];

const PROVIDERS = [
  {
    name: "Riyadh Medical Provider Sample",
    city: "Riyadh",
    type: "Hospital",
    network: "7",
    covered: true,
    sample: true,
  },
  {
    name: "Riyadh Premium Clinic Sample",
    city: "Riyadh",
    type: "Clinic",
    network: "6",
    covered: true,
    sample: true,
  },
  {
    name: "Riyadh Family Clinic Sample",
    city: "Riyadh",
    type: "Clinic",
    network: "3",
    covered: true,
    sample: true,
  },
  {
    name: "DAR SALAMAT WORKSHOP FOR CARS SERVICES",
    city: "Riyadh",
    type: "Workshop",
    network: "M",
    covered: true,
  },
  {
    name: "International Car Maintenance Center",
    city: "Khobar",
    type: "Workshop",
    network: "R",
    covered: true,
  },
  {
    name: "Universal Car Maintenance",
    city: "Jeddah",
    type: "Workshop",
    network: "S",
    covered: true,
  },
  {
    name: "Al Mulhim Auto Service Co.",
    city: "Dammam",
    type: "Workshop",
    network: "S",
    covered: true,
  },
  {
    name: "Makkah Medical Provider Sample",
    city: "Makkah",
    type: "Clinic",
    network: "1",
    covered: true,
    sample: true,
  },
];

const state = {
  packages: [],
  profile: {
    city: "Riyadh",
    members: 4,
    children: 2,
    budget: "Mid",
    priority: "Balanced coverage",
  },
  view: "package",
  selectedBenefits: [...DEFAULT_BENEFITS],
  started: false,
  activeTool: null,
  activeToolLabel: "",
  toolLoading: false,
};

const el = {};

document.addEventListener("DOMContentLoaded", async () => {
  bindElements();
  bindEvents();
  await loadPackages();
  resetConversation();
});

function bindElements() {
  [
    "assistantShell",
    "compactToggle",
    "resetDemo",
    "findPlanBtn",
    "entryPanel",
    "messages",
    "suggestionRow",
    "composer",
    "chatInput",
    "dashboardTitle",
    "sourcePill",
    "profileCity",
    "profileMembers",
    "profileChildren",
    "profileBudget",
    "profilePriority",
    "profileConfidence",
    "packagePreset",
    "highlightMetric",
    "recommendationStrip",
    "packageCards",
    "benefitPackageSet",
    "benefitPicker",
    "benefitChips",
    "benefitMatrix",
    "networkCity",
    "providerType",
    "networkTier",
    "networkSummary",
    "providerList",
    "toolCall",
    "toolCallText",
    "plansLoaded",
    "profileSignal",
    "compactToolPanel",
    "compactToolTitle",
    "compactToolGrid",
    "expandToolsBtn",
  ].forEach((id) => {
    el[id] = document.getElementById(id);
  });
}

function bindEvents() {
  el.findPlanBtn.addEventListener("click", startPlanFlow);
  el.resetDemo.addEventListener("click", resetConversation);

  el.compactToggle.addEventListener("click", () => {
    if (!state.activeTool) return;
    el.assistantShell.classList.toggle("expanded");
    updateToolToggleLabel();
  });

  el.expandToolsBtn.addEventListener("click", () => {
    el.assistantShell.classList.add("expanded");
    updateToolToggleLabel();
  });

  el.composer.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = el.chatInput.value.trim();
    if (!text) return;
    el.chatInput.value = "";
    handleUserMessage(text);
  });

  document.querySelectorAll(".tool-tab").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view, true));
  });

  [el.profileCity, el.profileMembers, el.profileChildren, el.profileBudget, el.profilePriority].forEach(
    (control) => {
      ["input", "change"].forEach((eventName) => {
        control.addEventListener(eventName, () => {
          syncProfileFromControls();
          markProfileUpdated();
          renderAll();
        });
      });
    }
  );

  [el.packagePreset, el.highlightMetric, el.benefitPackageSet].forEach((control) => {
    control.addEventListener("change", () => {
      renderAll();
    });
  });

  [el.networkCity, el.providerType, el.networkTier].forEach((control) => {
    control.addEventListener("change", () => {
      renderNetworkTools();
      renderCompactToolPanel();
    });
  });

  el.benefitPicker.addEventListener("change", () => {
    const benefit = el.benefitPicker.value;
    if (benefit && !state.selectedBenefits.includes(benefit)) {
      state.selectedBenefits.push(benefit);
      renderBenefitTools();
      renderCompactToolPanel();
    }
    el.benefitPicker.value = "";
  });
}

async function loadPackages() {
  try {
    const response = await fetch("packages_test.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load packages_test.json");
    const data = await response.json();
    state.packages = normalizePackages(data.insurance_packages || []);
    el.plansLoaded.textContent = String(state.packages.length);
    populateNetworkFilter();
    populateBenefitPicker();
    renderAll();
  } catch (error) {
    addMessage(
      "assistant",
      "I could not load the local package JSON. Start the app from a local server so the browser can fetch packages_test.json."
    );
    console.error(error);
  }
}

function normalizePackages(packages) {
  const labelCounts = new Map();
  return packages.map((pkg, index) => {
    const network = pkg.general_info?.Network || "N/A";
    const tier = cleanPackageName(pkg.package_type || `Package ${index + 1}`);
    const baseLabel = `${tier} · Network ${network}`;
    const count = (labelCounts.get(baseLabel) || 0) + 1;
    labelCounts.set(baseLabel, count);
    return {
      id: `package-${index}`,
      index,
      tier,
      rawType: pkg.package_type,
      network,
      label: count > 1 ? `${baseLabel} · Option ${count}` : baseLabel,
      info: pkg.general_info || {},
      benefits: pkg.benefits || [],
    };
  });
}

function cleanPackageName(name) {
  return name
    .replace(/^[A-Z]\.\s*/, "")
    .replace("Pacakge", "Package")
    .replace("Package", "")
    .trim();
}

function resetConversation() {
  state.started = false;
  state.view = "package";
  state.selectedBenefits = [...DEFAULT_BENEFITS];
  state.activeTool = null;
  state.activeToolLabel = "";
  state.toolLoading = false;
  state.profile = {
    city: "Riyadh",
    members: 4,
    children: 2,
    budget: "Mid",
    priority: "Balanced coverage",
  };
  el.messages.innerHTML = "";
  el.entryPanel.classList.remove("is-hidden");
  el.assistantShell.classList.remove("expanded");
  el.compactToolPanel.hidden = true;
  syncControlsFromProfile();
  updateToolToggleLabel();
  addMessage(
    "assistant",
    "Welcome. I can help you find a family health plan and compare packages, benefits, and network access."
  );
  setSuggestions([
    "I have a family of 4 in Riyadh, two kids, mid budget. Help me find a plan.",
    "Can you run package comparison between Bronze, Silver, Gold, and Diamond?",
  ]);
  renderAll();
}

function startPlanFlow() {
  if (state.started) return;
  state.started = true;
  el.entryPanel.classList.add("is-hidden");
  addMessage("user", "Find your plan");
  queueMessages([
    [
      "assistant",
      "Great. I will guide this like a quick advisor flow. Tell me your family size, city, budget, and anything important like maternity, dental, optical, or premium network access.",
      450,
    ],
  ]);
  setSuggestions([
    "I have a family of 4 in Riyadh, two kids, mid budget. Help me find a plan.",
    "Compare maternity, dental, optical, and telemedicine benefits.",
    "Which network is better for Riyadh providers?",
  ]);
}

function handleUserMessage(text) {
  if (!state.started) {
    state.started = true;
    el.entryPanel.classList.add("is-hidden");
  }
  addMessage("user", text);
  extractProfile(text);
  const intent = detectIntent(text);

  if (intent === "package") {
    runTool("package_comparison", "Packages", () => {
      el.packagePreset.value = text.toLowerCase().includes("all") ? "all" : "recommended";
      switchView("package");
      addMessage(
        "assistant",
        "I compared the package variants using structured plan data. The compact result is here; use View expanded tools for the editable dashboard."
      );
      setSuggestions([
        "Compare maternity, dental, optical, and telemedicine benefits.",
        "Which network is better for Riyadh providers?",
      ]);
    });
    return;
  }

  if (intent === "benefit") {
    runTool("benefit_comparison", "Benefits", () => {
      const requestedBenefits = inferBenefits(text);
      if (requestedBenefits.length) state.selectedBenefits = requestedBenefits;
      switchView("benefit");
      addMessage(
        "assistant",
        "I built a benefit comparison around those priorities. Open the expanded tools to add or remove benefits and watch the cards update live."
      );
      setSuggestions([
        "Can you run package comparison between Bronze, Silver, Gold, and Diamond?",
        "Which network is better for Riyadh providers?",
      ]);
    });
    return;
  }

  if (intent === "network") {
    runTool("network_comparison", "Network", () => {
      switchView("network");
      addMessage(
        "assistant",
        "I filtered the network view around the profile city and package network tiers. The compact summary stays in chat; the expanded view shows editable filters."
      );
      setSuggestions([
        "Compare maternity, dental, optical, and telemedicine benefits.",
        "Can you run package comparison between Bronze, Silver, Gold, and Diamond?",
      ]);
    });
    return;
  }

  if (hasProfileSignal(text)) {
    runTool("package_comparison", "Packages", () => {
      switchView("package");
      addMessage(
        "assistant",
        `I captured this profile: ${state.profile.members} members, ${state.profile.children} children, ${state.profile.city}, ${state.profile.budget.toLowerCase()} budget. Silver and Gold are a strong starting point, and you can tune the profile on the dashboard.`
      );
      setSuggestions([
        "Can you run package comparison between Bronze, Silver, Gold, and Diamond?",
        "Compare maternity, dental, optical, and telemedicine benefits.",
        "Which network is better for Riyadh providers?",
      ]);
    });
    return;
  }

  queueMessages([
    [
      "assistant",
      "I can answer in chat, or open a comparison tool when you ask for package comparison, benefit comparison, or network comparison.",
      420,
    ],
  ]);
}

function extractProfile(text) {
  const lower = text.toLowerCase();
  const membersMatch =
    lower.match(/family of\s+(\d+)/) ||
    lower.match(/(\d+)\s+(people|members|family members)/);
  const kidsMatch = lower.match(/(\d+)\s+(kids|children|child)/);
  const cities = ["riyadh", "jeddah", "dammam", "khobar", "makkah"];
  const city = cities.find((item) => lower.includes(item));
  const budget = ["low", "mid", "high"].find((item) => lower.includes(item));

  if (membersMatch) state.profile.members = Number(membersMatch[1]);
  if (kidsMatch) state.profile.children = Number(kidsMatch[1]);
  if (city) state.profile.city = titleCase(city);
  if (budget) state.profile.budget = titleCase(budget);
  if (lower.includes("maternity")) state.profile.priority = "Maternity";
  if (lower.includes("dental") || lower.includes("optical")) {
    state.profile.priority = "Dental and optical";
  }
  if (lower.includes("network") || lower.includes("provider")) {
    state.profile.priority = "Premium network";
  }

  syncControlsFromProfile();
  renderAll();
}

function hasProfileSignal(text) {
  const lower = text.toLowerCase();
  return (
    lower.includes("family") ||
    lower.includes("kids") ||
    lower.includes("children") ||
    lower.includes("budget") ||
    lower.includes("riyadh") ||
    lower.includes("jeddah")
  );
}

function detectIntent(text) {
  const lower = text.toLowerCase();
  if (
    lower.includes("benefit comparison") ||
    lower.includes("compare maternity") ||
    lower.includes("telemedicine") ||
    lower.includes("dental") ||
    lower.includes("optical")
  ) {
    return "benefit";
  }
  if (
    lower.includes("network comparison") ||
    lower.includes("provider") ||
    lower.includes("providers") ||
    lower.includes("network is better")
  ) {
    return "network";
  }
  if (
    lower.includes("package comparison") ||
    lower.includes("compare package") ||
    lower.includes("bronze") ||
    lower.includes("silver") ||
    lower.includes("gold") ||
    lower.includes("diamond")
  ) {
    return "package";
  }
  return "chat";
}

function inferBenefits(text) {
  const lower = text.toLowerCase();
  const allBenefitNames = getAllBenefitNames();
  const matches = allBenefitNames.filter((benefit) => {
    const tokens = benefit.toLowerCase().split(/[^a-z]+/).filter(Boolean);
    return tokens.some((token) => token.length > 4 && lower.includes(token));
  });

  if (lower.includes("maternity")) matches.push("Maternity and Childcare");
  if (lower.includes("dental")) matches.push("Dental Care");
  if (lower.includes("optical") || lower.includes("vision")) matches.push("Optical Care");
  if (lower.includes("telemedicine")) matches.push("Telemedicine");
  return [...new Set(matches)].slice(0, 8);
}

function runTool(toolName, viewName, callback) {
  state.activeTool = toolName;
  state.activeToolLabel = `${viewName} comparison`;
  state.toolLoading = true;
  el.compactToolPanel.hidden = false;
  renderCompactToolPanel();
  updateToolToggleLabel();
  addMessage("tool", `Calling ${toolName}`);
  el.toolCall.hidden = false;
  el.toolCallText.textContent = `Calling ${toolName}`;
  window.setTimeout(() => {
    el.toolCallText.textContent = `Reading structured package data`;
  }, 420);
  window.setTimeout(() => {
    el.toolCall.hidden = true;
    state.toolLoading = false;
    callback();
    renderAll();
    updateToolToggleLabel();
  }, 950);
  el.dashboardTitle.textContent = `${viewName} comparison`;
}

function queueMessages(items) {
  items.forEach(([role, text, delay], index) => {
    window.setTimeout(() => addMessage(role, text), delay + index * 180);
  });
}

function addMessage(role, text) {
  const message = document.createElement("div");
  message.className = `message ${role}`;
  if (role === "tool") {
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    message.append(spinner);
    const label = document.createElement("span");
    label.textContent = text;
    message.append(label);
  } else {
    message.textContent = text;
  }
  el.messages.append(message);
  el.messages.scrollTop = el.messages.scrollHeight;
}

function setSuggestions(suggestions) {
  el.suggestionRow.innerHTML = "";
  suggestions.forEach((suggestion) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = suggestion;
    button.addEventListener("click", () => handleUserMessage(suggestion));
    el.suggestionRow.append(button);
  });
}

function switchView(view, userInitiated = false) {
  state.view = view;
  state.activeTool = `${view}_comparison`;
  state.activeToolLabel = {
    package: "Package comparison",
    benefit: "Benefit comparison",
    network: "Network comparison",
  }[view];
  el.compactToolPanel.hidden = false;
  document.querySelectorAll(".tool-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `${view}View`);
  });
  const titles = {
    package: "Package comparison",
    benefit: "Benefit comparison",
    network: "Network comparison",
  };
  el.dashboardTitle.textContent = titles[view];
  if (userInitiated) el.assistantShell.classList.add("expanded");
  updateToolToggleLabel();
  renderAll();
}

function syncControlsFromProfile() {
  el.profileCity.value = state.profile.city;
  el.profileMembers.value = state.profile.members;
  el.profileChildren.value = state.profile.children;
  el.profileBudget.value = state.profile.budget;
  el.profilePriority.value = state.profile.priority;
  el.networkCity.value = state.profile.city;
}

function syncProfileFromControls() {
  state.profile.city = el.profileCity.value;
  state.profile.members = clamp(Number(el.profileMembers.value) || 1, 1, 12);
  state.profile.children = clamp(Number(el.profileChildren.value) || 0, 0, 8);
  state.profile.budget = el.profileBudget.value;
  state.profile.priority = el.profilePriority.value;
  el.networkCity.value = state.profile.city;
}

function renderAll() {
  renderProfileSignals();
  renderPackageTools();
  renderBenefitTools();
  renderNetworkTools();
  renderCompactToolPanel();
  updateToolToggleLabel();
}

function renderProfileSignals() {
  el.profileSignal.textContent = `${state.profile.city}, ${state.profile.members} members`;
  if (!el.profileConfidence.dataset.manualText) {
    el.profileConfidence.textContent = state.started ? "Captured" : "Draft";
  }
}

function renderPackageTools() {
  const packages = getPackagesForPreset(el.packagePreset.value || "recommended");
  const recommendedId = getRecommendedPackage(packages)?.id;
  renderRecommendationStrip(packages, recommendedId);
  renderPackageCards(packages, recommendedId);
}

function renderRecommendationStrip(packages, recommendedId) {
  const recommended = packages.find((pkg) => pkg.id === recommendedId) || packages[0];
  const networkCount = new Set(packages.map((pkg) => pkg.network)).size;
  const priorityBenefit = state.profile.priority.includes("Dental")
    ? "Dental Care"
    : state.profile.priority.includes("Maternity")
      ? "Maternity and Childcare"
      : "Telemedicine";

  el.recommendationStrip.innerHTML = "";
  [
    [
      "Best current match",
      recommended ? `${recommended.tier} on Network ${recommended.network}` : "No packages loaded",
    ],
    ["Compared variants", `${packages.length} packages across ${networkCount} networks`],
    ["Priority check", getBenefitLimit(recommended, priorityBenefit)],
  ].forEach(([title, value]) => {
    el.recommendationStrip.append(createInsightCard(title, value));
  });
}

function renderBenefitTools() {
  renderBenefitChips();
  const packages = getPackagesForPreset(el.benefitPackageSet.value || "recommended");
  renderBenefitMatrix(packages);
}

function renderPackageCards(packages, recommendedId) {
  el.packageCards.innerHTML = "";
  packages.forEach((pkg) => {
    const card = document.createElement("article");
    card.className = "plan-card";
    if (pkg.id === recommendedId) card.classList.add("is-recommended");

    const top = document.createElement("div");
    top.className = "plan-card-top";
    const titleWrap = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = pkg.label;
    const subtitle = document.createElement("p");
    subtitle.textContent = recommendationReason(pkg);
    titleWrap.append(title, subtitle);
    const network = document.createElement("span");
    network.className = "network-badge";
    network.textContent = `N${pkg.network}`;
    top.append(titleWrap, network);

    const metrics = document.createElement("div");
    metrics.className = "metric-grid";
    [
      ["Room", pkg.info.Room],
      ["Co-pay", pkg.info["Hospital deductible limit (Co-Pay)"]],
      ["Optical", pkg.info["Optical Limit"]],
      ["Dental", pkg.info["Dental Limit"]],
      ["Maternity", pkg.info.Metarnity],
      ["Annual", pkg.info["Annual Limit"]],
    ].forEach(([label, value]) => metrics.append(createMetric(label, value || "-")));

    if (pkg.id === recommendedId) {
      const badge = document.createElement("div");
      badge.className = "recommendation-badge";
      badge.textContent = "Best match for current profile";
      card.append(top, metrics, badge);
    } else {
      card.append(top, metrics);
    }

    el.packageCards.append(card);
  });
}

function renderBenefitMatrix(packages) {
  el.benefitMatrix.innerHTML = "";
  state.selectedBenefits.forEach((benefitName) => {
    const row = document.createElement("article");
    row.className = "benefit-card";
    const title = document.createElement("h3");
    title.textContent = benefitName;
    const values = document.createElement("div");
    values.className = "benefit-values";
    packages.forEach((pkg) => {
      const value = document.createElement("div");
      value.className = "benefit-value";
      const label = document.createElement("strong");
      label.textContent = `${pkg.tier} · N${pkg.network}`;
      const detail = document.createElement("span");
      const benefit = pkg.benefits.find((item) => item.Benefit === benefitName);
      detail.textContent = benefit ? benefit["Limit (SAR)"] || benefit["Covered Services"] || "Covered" : "-";
      value.append(label, detail);
      values.append(value);
    });
    row.append(title, values);
    el.benefitMatrix.append(row);
  });
}

function renderBenefitChips() {
  el.benefitChips.innerHTML = "";
  state.selectedBenefits.forEach((benefit) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    const label = document.createElement("span");
    label.textContent = benefit;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${benefit}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      state.selectedBenefits = state.selectedBenefits.filter((item) => item !== benefit);
      renderBenefitTools();
    });
    chip.append(label, remove);
    el.benefitChips.append(chip);
  });
}

function renderNetworkTools() {
  const city = el.networkCity.value;
  const type = el.providerType.value;
  const tier = el.networkTier.value;
  const filtered = PROVIDERS.filter((provider) => {
    const cityMatch = city === "All cities" || provider.city === city;
    const typeMatch = type === "All types" || provider.type === type;
    const tierMatch = tier === "All networks" || provider.network === tier;
    return cityMatch && typeMatch && tierMatch;
  });

  const networks = new Set(filtered.map((provider) => provider.network));
  el.networkSummary.innerHTML = "";
  [
    ["Provider examples", `${filtered.length} visible`],
    ["Networks represented", networks.size ? [...networks].join(", ") : "None"],
    ["Profile city", state.profile.city],
  ].forEach(([title, value]) => {
    el.networkSummary.append(createInsightCard(title, value));
  });

  el.providerList.innerHTML = "";
  filtered.forEach((provider) => {
    const card = document.createElement("article");
    card.className = "provider-card";
    const title = document.createElement("h3");
    title.textContent = provider.name;
    const meta = document.createElement("div");
    meta.className = "provider-meta";
    [
      provider.city,
      provider.type,
      `Network ${provider.network}`,
      provider.covered ? "Covered" : "Not covered",
      provider.sample ? "Demo sample" : "Public network example",
    ].forEach((item) => {
      const pill = document.createElement("span");
      pill.textContent = item;
      if (item === "Covered") pill.className = "covered";
      meta.append(pill);
    });
    card.append(title, meta);
    el.providerList.append(card);
  });
}

function renderCompactToolPanel() {
  if (!state.activeTool) {
    el.compactToolPanel.hidden = true;
    return;
  }

  el.compactToolPanel.hidden = false;
  el.compactToolTitle.textContent = state.activeToolLabel || "Comparison tool";
  el.compactToolGrid.innerHTML = "";

  if (state.toolLoading) {
    const loading = document.createElement("div");
    loading.className = "compact-loading";
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.textContent = "Reading structured data and preparing the view";
    loading.append(spinner, label);
    el.compactToolGrid.append(loading);
    return;
  }

  getCompactInsights().forEach(([title, value]) => {
    el.compactToolGrid.append(createCompactInsight(title, value));
  });
}

function getCompactInsights() {
  if (state.activeTool.startsWith("benefit")) {
    const packages = getPackagesForPreset(el.benefitPackageSet.value || "recommended");
    return [
      ["Benefits", state.selectedBenefits.join(", ")],
      ["Compared", `${packages.length} package variants`],
      ["Profile", `${state.profile.members} members, ${state.profile.children} children`],
    ];
  }

  if (state.activeTool.startsWith("network")) {
    const city = el.networkCity.value;
    const type = el.providerType.value;
    const tier = el.networkTier.value;
    const visible = PROVIDERS.filter((provider) => {
      const cityMatch = city === "All cities" || provider.city === city;
      const typeMatch = type === "All types" || provider.type === type;
      const tierMatch = tier === "All networks" || provider.network === tier;
      return cityMatch && typeMatch && tierMatch;
    });
    return [
      ["City", city],
      ["Visible providers", `${visible.length} examples`],
      ["Network filter", tier],
    ];
  }

  const packages = getPackagesForPreset(el.packagePreset.value || "recommended");
  const recommended = getRecommendedPackage(packages);
  return [
    ["Best match", recommended ? `${recommended.tier} · Network ${recommended.network}` : "-"],
    ["Why", recommended ? recommendationReason(recommended) : "Waiting for package data"],
    ["Profile", `${state.profile.city}, ${state.profile.members} members, ${state.profile.budget} budget`],
  ];
}

function getPackagesForPreset(preset) {
  const packages = state.packages;
  if (preset === "all") return packages;
  if (preset === "premium") {
    return packages.filter((pkg) => ["Gold", "Diamond"].includes(pkg.tier));
  }
  const names = state.profile.budget === "High"
    ? ["Silver", "Gold", "Diamond"]
    : state.profile.budget === "Low"
      ? ["Basic", "Bronze", "Silver"]
      : ["Bronze", "Silver", "Gold", "Diamond"];
  return packages.filter((pkg) => names.includes(pkg.tier));
}

function getRecommendedPackage(packages) {
  if (!packages.length) return null;
  const budget = state.profile.budget;
  const priority = state.profile.priority;
  const scores = packages.map((pkg) => {
    let score = 0;
    const networkValue = networkRank(pkg.network);
    const familyLoad = state.profile.members + state.profile.children;
    if (budget === "Low") score += pkg.tier === "Bronze" || pkg.tier === "Basic" ? 3 : 0;
    if (budget === "Mid") score += pkg.tier === "Silver" || pkg.tier === "Gold" ? 3 : 0;
    if (budget === "High") score += pkg.tier === "Gold" || pkg.tier === "Diamond" ? 3 : 0;
    if (familyLoad >= 6) score += pkg.tier === "Gold" || pkg.tier === "Diamond" ? 2 : 0;
    if (state.profile.children > 0) score += moneyValue(pkg.info["Optical Limit"]) / 700;
    if (priority === "Premium network") score += networkValue;
    if (priority === "Dental and optical") score += moneyValue(pkg.info["Optical Limit"]) / 500;
    if (priority === "Maternity") score += pkg.tier === "Gold" || pkg.tier === "Diamond" ? 2 : 1;
    if (el.highlightMetric.value === "network") score += networkValue;
    if (el.highlightMetric.value === "copay") score += moneyValue(pkg.info["Hospital deductible limit (Co-Pay)"]) <= 100 ? 4 : 0;
    if (el.highlightMetric.value === "optical") score += moneyValue(pkg.info["Optical Limit"]) / 400;
    return { pkg, score };
  });
  return scores.sort((a, b) => b.score - a.score || b.pkg.index - a.pkg.index)[0].pkg;
}

function populateBenefitPicker() {
  const benefits = getAllBenefitNames();
  el.benefitPicker.innerHTML = `<option value="">Select benefit</option>`;
  benefits.forEach((benefit) => {
    const option = document.createElement("option");
    option.value = benefit;
    option.textContent = benefit;
    el.benefitPicker.append(option);
  });
}

function populateNetworkFilter() {
  const networks = [...new Set(state.packages.map((pkg) => pkg.network))]
    .filter(Boolean)
    .sort((a, b) => networkRank(a) - networkRank(b));
  el.networkTier.innerHTML = `<option>All networks</option>`;
  networks.forEach((network) => {
    const option = document.createElement("option");
    option.textContent = network;
    el.networkTier.append(option);
  });
}

function getAllBenefitNames() {
  return [
    ...new Set(
      state.packages.flatMap((pkg) => pkg.benefits.map((benefit) => benefit.Benefit).filter(Boolean))
    ),
  ].sort();
}

function getBenefitLimit(pkg, benefitName) {
  if (!pkg) return "-";
  const benefit = pkg.benefits.find((item) => item.Benefit === benefitName);
  return benefit ? benefit["Limit (SAR)"] || "Covered" : "-";
}

function createInsightCard(title, value) {
  const card = document.createElement("div");
  card.className = "insight-card";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const span = document.createElement("span");
  span.textContent = value;
  card.append(strong, span);
  return card;
}

function createCompactInsight(title, value) {
  const card = document.createElement("div");
  card.className = "compact-insight";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const span = document.createElement("span");
  span.textContent = value;
  card.append(strong, span);
  return card;
}

function createMetric(label, value) {
  const metric = document.createElement("div");
  metric.className = "metric";
  const key = document.createElement("span");
  key.textContent = label;
  const val = document.createElement("strong");
  val.textContent = value;
  metric.append(key, val);
  return metric;
}

function recommendationReason(pkg) {
  const reasons = [];
  if (state.profile.budget === "Low" && ["Basic", "Bronze", "Silver"].includes(pkg.tier)) {
    reasons.push("budget-conscious");
  }
  if (state.profile.budget === "Mid" && ["Silver", "Gold"].includes(pkg.tier)) {
    reasons.push("balanced budget");
  }
  if (state.profile.budget === "High" && ["Gold", "Diamond"].includes(pkg.tier)) {
    reasons.push("premium fit");
  }
  if (state.profile.children > 0 && moneyValue(pkg.info["Optical Limit"]) >= 1500) {
    reasons.push("strong optical");
  }
  if (state.profile.members >= 5 && ["Gold", "Diamond"].includes(pkg.tier)) {
    reasons.push("larger-family fit");
  }
  if (state.profile.priority === "Premium network" && networkRank(pkg.network) >= 8) {
    reasons.push("strongest network");
  }
  if (state.profile.priority === "Dental and optical" && moneyValue(pkg.info["Optical Limit"]) >= 1500) {
    reasons.push("dental/optical priority");
  }
  if (state.profile.priority === "Maternity") {
    reasons.push("maternity covered");
  }
  return reasons.slice(0, 2).join(" + ") || "profile-based match";
}

function markProfileUpdated() {
  el.profileConfidence.textContent = "Updated live";
  el.profileConfidence.dataset.manualText = "true";
  window.clearTimeout(markProfileUpdated.timer);
  markProfileUpdated.timer = window.setTimeout(() => {
    delete el.profileConfidence.dataset.manualText;
    renderProfileSignals();
  }, 1000);
}

function updateToolToggleLabel() {
  el.compactToggle.disabled = !state.activeTool;
  if (!state.activeTool) {
    el.compactToggle.textContent = "Tools";
    return;
  }
  el.compactToggle.textContent = el.assistantShell.classList.contains("expanded")
    ? "Compact view"
    : "View expanded tools";
}

function networkRank(value) {
  const ranks = { M: 1, R: 2, S: 3 };
  if (ranks[value]) return ranks[value];
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric + 3 : 0;
}

function moneyValue(value) {
  if (!value) return 0;
  const match = String(value).replace(/,/g, "").match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
