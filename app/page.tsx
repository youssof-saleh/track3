"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { HOSPITALS } from "../lib/hospitals";
import { analyzeConversation } from "../lib/intent";
import {
  BENEFIT_NAMES,
  DEFAULT_NETWORK_FIELD_IDS,
  DEFAULT_PACKAGE_FIELD_IDS,
  NORMALIZED_PACKAGES,
  TABLE_FIELD_DEFINITIONS,
  applyTableFilters,
  getFilterValues,
  getRequestedFieldIds,
  getTableFields,
  selectPackages,
} from "../lib/packages";
import type {
  ChatMessage,
  HospitalToolInput,
  IntentAnalysis,
  NetworkToolInput,
  NormalizedPackage,
  PackageToolInput,
  TableFieldDefinition,
  TableFilter,
  ToolIntent,
} from "../lib/types";

type WorkspaceMode = "compact" | "expanded";

const EMPTY_ANALYSIS = analyzeConversation([]);

const DEMO_PROMPTS = [
  "Compare Gold and Diamond packages for a family of 4 in Riyadh with mid budget.",
  "قارن بين الباقة الذهبية والفضية في الرياض",
  "Which network is better in Riyadh?",
  "هل مستشفى دله مغطى؟",
];

const TOOL_LABELS: Record<ToolIntent, string> = {
  package_comparison: "Package comparison",
  network_comparison: "Network comparison",
  hospital_coverage: "Hospital coverage",
  none: "No tool",
};

export default function IntentToolPrototype() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    createMessage(
      "assistant",
      "Welcome. Ask about Tawuniya packages, network tiers, or whether a hospital is covered. I will detect the intent and open the matching tool.",
    ),
  ]);
  const [draft, setDraft] = useState("");
  const [analysis, setAnalysis] = useState<IntentAnalysis>(EMPTY_ANALYSIS);
  const [activeAnalysis, setActiveAnalysis] = useState<IntentAnalysis | null>(null);
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>("compact");

  function sendUserMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed) return;

    const userMessage = createMessage("user", trimmed);
    const nextMessages = [...messages, userMessage];
    const nextAnalysis = analyzeConversation(nextMessages);
    const assistantMessage = createMessage("assistant", assistantReply(nextAnalysis));

    setMessages([...nextMessages, assistantMessage]);
    setAnalysis(nextAnalysis);
    if (nextAnalysis.detected) {
      setActiveAnalysis(nextAnalysis);
      setWorkspaceMode("expanded");
    }
    setDraft("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendUserMessage(draft);
  }

  const activeIntent = activeAnalysis?.intent ?? "none";

  return (
    <main className={`prototype-shell ${workspaceMode}`}>
      <section className="tool-side" aria-label="Intent and tool workspace">
        <IntentDashboard analysis={analysis} activeIntent={activeIntent} />

        <section className="workspace-card" aria-label="Active tool workspace">
          <div className="workspace-header">
            <div>
              <p className="eyebrow">Active tool</p>
              <h2>{activeAnalysis ? TOOL_LABELS[activeAnalysis.intent] : "Waiting for detected tool"}</h2>
            </div>
            <button
              className="secondary-button"
              type="button"
              onClick={() => setWorkspaceMode((mode) => (mode === "expanded" ? "compact" : "expanded"))}
              disabled={!activeAnalysis}
            >
              {workspaceMode === "expanded" ? "Compact" : "Expand"}
            </button>
          </div>

          <ActiveWorkspace analysis={activeAnalysis} mode={workspaceMode} />
        </section>
      </section>

      <aside className="chat-side" aria-label="Local chat transcript">
        <div className="chat-header">
          <div>
            <p className="eyebrow">Local transcript analyzer</p>
            <h1>Suhail</h1>
          </div>
          <span className="status-pill">Local analyzer</span>
        </div>

        <div className="messages" aria-live="polite">
          {messages.map((message) => (
            <div className={`message ${message.role}`} key={message.id} dir="auto">
              {message.content}
            </div>
          ))}
        </div>

        <div className="suggestion-row" aria-label="Demo prompts">
          {DEMO_PROMPTS.map((prompt) => (
            <button key={prompt} type="button" onClick={() => sendUserMessage(prompt)} dir="auto">
              {prompt}
            </button>
          ))}
        </div>

        <form className="composer" onSubmit={handleSubmit}>
          <input
            dir="auto"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask in English or Arabic"
            aria-label="Message"
          />
          <button type="submit">Send</button>
        </form>
      </aside>
    </main>
  );
}

function IntentDashboard({
  analysis,
  activeIntent,
}: {
  analysis: IntentAnalysis;
  activeIntent: ToolIntent;
}) {
  return (
    <section className="intent-card" aria-label="Intent detection dashboard">
      <div className="intent-topline">
        <div>
          <p className="eyebrow">Intent detection</p>
          <h2>{analysis.detected ? TOOL_LABELS[analysis.intent] : "Not detected"}</h2>
        </div>
        <span className={`intent-status ${analysis.detected ? "detected" : ""}`}>
          {analysis.detected ? "Detected" : "Not detected"}
        </span>
      </div>

      <div className="confidence-row" aria-label={`Confidence ${analysis.confidence}`}>
        <span>Confidence</span>
        <strong>{Math.round(analysis.confidence * 100)}%</strong>
        <div className="confidence-track">
          <div style={{ width: `${Math.round(analysis.confidence * 100)}%` }} />
        </div>
      </div>

      <div className="status-grid">
        <StatusTile label="Language" value={analysis.language} />
        <StatusTile label="Active tool" value={TOOL_LABELS[activeIntent]} />
        <StatusTile label="Packages loaded" value={String(NORMALIZED_PACKAGES.length)} />
        <StatusTile label="Tool views" value={`3 views, ${BENEFIT_NAMES.length} benefits`} />
      </div>

      <p className="reason-copy">{analysis.reason}</p>

      <ChipBlock title="Matched signals" items={analysis.matchedSignals} emptyText="No matched signals yet." />
      <ChipBlock title="Missing fields" items={analysis.missingFields} emptyText="No missing fields." tone="warning" />

      <div className={`auto-activate-note ${analysis.detected ? "detected" : ""}`}>
        {analysis.detected
          ? "Auto-activated: the workspace has switched to this tool."
          : "No workspace switch until package, network, or hospital intent is detected."}
      </div>

      <div className="json-panel">
        <div className="json-title">
          <span>Returned JSON</span>
          <span>{analysis.toolInput?.kind ?? "none"}</span>
        </div>
        <pre>{JSON.stringify(analysis, null, 2)}</pre>
      </div>
    </section>
  );
}

function StatusTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="status-tile">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ChipBlock({
  title,
  items,
  emptyText,
  tone,
}: {
  title: string;
  items: string[];
  emptyText: string;
  tone?: "warning";
}) {
  return (
    <div className="chip-block">
      <h3>{title}</h3>
      <div className="chip-row">
        {items.length ? (
          items.map((item) => (
            <span className={`chip ${tone ?? ""}`} key={item}>
              {item}
            </span>
          ))
        ) : (
          <span className="muted">{emptyText}</span>
        )}
      </div>
    </div>
  );
}

function ActiveWorkspace({ analysis, mode }: { analysis: IntentAnalysis | null; mode: WorkspaceMode }) {
  if (!analysis?.toolInput) {
    return (
      <div className="empty-workspace">
        <h3>No tool activated</h3>
        <p>Send a message that asks for a package comparison, network comparison, or hospital coverage check.</p>
      </div>
    );
  }

  if (analysis.toolInput.kind === "network_comparison") {
    return <NetworkWorkspace input={analysis.toolInput} mode={mode} />;
  }

  if (analysis.toolInput.kind === "hospital_coverage") {
    return <HospitalWorkspace input={analysis.toolInput} mode={mode} />;
  }

  return <PackageWorkspace input={analysis.toolInput} mode={mode} />;
}

function PackageWorkspace({ input, mode }: { input: PackageToolInput; mode: WorkspaceMode }) {
  const requestedFieldIds = useMemo(() => getRequestedFieldIds(input.requestedMetrics), [input.requestedMetrics]);
  const initialFieldIds = useMemo(
    () => mergeFieldIds(DEFAULT_PACKAGE_FIELD_IDS, requestedFieldIds),
    [requestedFieldIds],
  );
  const [selectedFieldIds, setSelectedFieldIds] = useState(initialFieldIds);
  const [filters, setFilters] = useState<TableFilter[]>([]);
  const packages = useMemo(() => selectPackages(input), [input]);
  const filteredPackages = useMemo(() => applyTableFilters(packages, filters), [packages, filters]);
  const tiers = [...new Set(filteredPackages.map((pkg) => pkg.tier))];
  const networks = [...new Set(filteredPackages.map((pkg) => pkg.network))];

  useEffect(() => {
    setSelectedFieldIds(initialFieldIds);
    setFilters([]);
  }, [initialFieldIds]);

  if (mode === "compact") {
    return (
      <CompactToolSummary
        title="Package comparison ready"
        rows={[
          ["Visible rows", `${filteredPackages.length} of ${packages.length}`],
          ["Packages", tiers.join(", ") || "All"],
          ["Package network tiers", formatNetworkTierList(networks)],
        ]}
        input={input}
      />
    );
  }

  return (
    <div className="tool-view">
      <div className="tool-summary">
        <StatusTile label="Rows" value={`${filteredPackages.length} of ${packages.length}`} />
        <StatusTile label="Package filters" value={input.packageNames.join(", ") || "All"} />
        <StatusTile label="Package network tiers" value={formatNetworkTierList(input.networks)} />
      </div>
      <DynamicPackageTable
        packages={packages}
        filteredPackages={filteredPackages}
        selectedFieldIds={selectedFieldIds}
        filters={filters}
        onSelectedFieldIdsChange={setSelectedFieldIds}
        onFiltersChange={setFilters}
      />
    </div>
  );
}

function NetworkWorkspace({ input, mode }: { input: NetworkToolInput; mode: WorkspaceMode }) {
  const requestedFieldIds = useMemo(() => getRequestedFieldIds(input.priorityMetrics), [input.priorityMetrics]);
  const initialFieldIds = useMemo(
    () => mergeFieldIds(DEFAULT_NETWORK_FIELD_IDS, requestedFieldIds),
    [requestedFieldIds],
  );
  const [selectedFieldIds, setSelectedFieldIds] = useState(initialFieldIds);
  const [filters, setFilters] = useState<TableFilter[]>([]);
  const packages = useMemo(() => selectPackages(input), [input]);
  const filteredPackages = useMemo(() => applyTableFilters(packages, filters), [packages, filters]);
  const networks = [...new Set(filteredPackages.map((pkg) => pkg.network))];

  useEffect(() => {
    setSelectedFieldIds(initialFieldIds);
    setFilters([]);
  }, [initialFieldIds]);

  if (mode === "compact") {
    return (
      <CompactToolSummary
        title="Network comparison ready"
        rows={[
          ["Visible rows", `${filteredPackages.length} of ${packages.length}`],
          ["Package network tiers", formatNetworkTierList(networks)],
          ["City", input.city ?? "Not provided"],
        ]}
        input={input}
      />
    );
  }

  return (
    <div className="tool-view">
      <div className="tool-summary">
        <StatusTile label="Rows" value={`${filteredPackages.length} of ${packages.length}`} />
        <StatusTile label="City" value={input.city ?? "Not provided"} />
        <StatusTile label="Provider type" value={input.providerType ?? "Any"} />
      </div>
      <DynamicPackageTable
        packages={packages}
        filteredPackages={filteredPackages}
        selectedFieldIds={selectedFieldIds}
        filters={filters}
        onSelectedFieldIdsChange={setSelectedFieldIds}
        onFiltersChange={setFilters}
      />
    </div>
  );
}

function DynamicPackageTable({
  packages,
  filteredPackages,
  selectedFieldIds,
  filters,
  onSelectedFieldIdsChange,
  onFiltersChange,
}: {
  packages: NormalizedPackage[];
  filteredPackages: NormalizedPackage[];
  selectedFieldIds: string[];
  filters: TableFilter[];
  onSelectedFieldIdsChange: (fieldIds: string[]) => void;
  onFiltersChange: (filters: TableFilter[]) => void;
}) {
  const [fieldToAdd, setFieldToAdd] = useState("");
  const [filterFieldId, setFilterFieldId] = useState("general:Network");
  const [filterValue, setFilterValue] = useState("");
  const selectedFields = getTableFields(selectedFieldIds);
  const filterValues = getFilterValues(packages, filterFieldId);

  useEffect(() => {
    if (filterValues.length === 0) {
      setFilterValue("");
      return;
    }
    if (!filterValues.includes(filterValue)) {
      setFilterValue(filterValues[0]);
    }
  }, [filterValue, filterValues]);

  function addField() {
    if (!fieldToAdd || selectedFieldIds.includes(fieldToAdd)) return;
    onSelectedFieldIdsChange([...selectedFieldIds, fieldToAdd]);
    setFieldToAdd("");
  }

  function removeField(fieldId: string) {
    if (selectedFieldIds.length === 1) return;
    onSelectedFieldIdsChange(selectedFieldIds.filter((id) => id !== fieldId));
  }

  function addFilter() {
    if (!filterFieldId || !filterValue) return;
    const nextFilter = { fieldId: filterFieldId, value: filterValue };
    const withoutDuplicate = filters.filter(
      (filter) => !(filter.fieldId === nextFilter.fieldId && filter.value === nextFilter.value),
    );
    onFiltersChange([...withoutDuplicate, nextFilter]);
  }

  function removeFilter(filterToRemove: TableFilter) {
    onFiltersChange(
      filters.filter(
        (filter) => !(filter.fieldId === filterToRemove.fieldId && filter.value === filterToRemove.value),
      ),
    );
  }

  return (
    <div className="dynamic-table-shell">
      <div className="table-controls" aria-label="Table field and filter controls">
        <div className="control-row">
          <label>
            Add field
            <select value={fieldToAdd} onChange={(event) => setFieldToAdd(event.target.value)}>
              <option value="">Choose a field</option>
              <FieldOptions selectedFieldIds={selectedFieldIds} />
            </select>
          </label>
          <button className="secondary-action" type="button" onClick={addField} disabled={!fieldToAdd}>
            Add field
          </button>
        </div>

        <div className="control-row filter-row">
          <label>
            Filter field
            <select value={filterFieldId} onChange={(event) => setFilterFieldId(event.target.value)}>
              <FieldOptions selectedFieldIds={[]} />
            </select>
          </label>
          <label>
            Filter value
            <select value={filterValue} onChange={(event) => setFilterValue(event.target.value)}>
              {filterValues.map((value) => (
                <option key={value} value={value}>
                  {formatFieldValue(filterFieldId, value)}
                </option>
              ))}
            </select>
          </label>
          <button className="secondary-action" type="button" onClick={addFilter} disabled={!filterValue}>
            Add filter
          </button>
        </div>

        <FieldChipList
          fields={selectedFields}
          onRemove={removeField}
          canRemove={selectedFieldIds.length > 1}
        />

        <FilterChipList filters={filters} onRemove={removeFilter} onClear={() => onFiltersChange([])} />
      </div>

      {filteredPackages.length ? (
        <DataTable
          columns={selectedFields.map((field) => field.label)}
          rows={filteredPackages.map((pkg) =>
            selectedFields.map((field) => formatFieldValue(field.id, field.getValue(pkg))),
          )}
        />
      ) : (
        <div className="empty-table-state">
          <h3>No rows match these filters</h3>
          <p>Clear the active filters to return to the package variants from the current tool input.</p>
          <button className="secondary-action" type="button" onClick={() => onFiltersChange([])}>
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}

function FieldOptions({ selectedFieldIds }: { selectedFieldIds: string[] }) {
  const selected = new Set(selectedFieldIds);
  const popularFields = TABLE_FIELD_DEFINITIONS.filter((field) => field.popular && !selected.has(field.id));
  const packageFields = TABLE_FIELD_DEFINITIONS.filter(
    (field) => field.group === "Package fields" && !field.popular && !selected.has(field.id),
  );
  const benefitFields = TABLE_FIELD_DEFINITIONS.filter(
    (field) => field.group === "Benefits" && !field.popular && !selected.has(field.id),
  );

  return (
    <>
      <FieldOptionGroup label="Popular" fields={popularFields} />
      <FieldOptionGroup label="Package fields" fields={packageFields} />
      <FieldOptionGroup label="Benefits" fields={benefitFields} />
    </>
  );
}

function FieldOptionGroup({ label, fields }: { label: string; fields: TableFieldDefinition[] }) {
  if (!fields.length) return null;

  return (
    <optgroup label={label}>
      {fields.map((field) => (
        <option key={`${label}-${field.id}`} value={field.id}>
          {field.label}
        </option>
      ))}
    </optgroup>
  );
}

function FieldChipList({
  fields,
  onRemove,
  canRemove,
}: {
  fields: TableFieldDefinition[];
  onRemove: (fieldId: string) => void;
  canRemove: boolean;
}) {
  return (
    <div className="table-chip-block">
      <h3>Selected fields</h3>
      <div className="table-chip-row">
        {fields.map((field) => (
          <span className="table-chip" key={field.id}>
            {field.label}
            <button
              type="button"
              onClick={() => onRemove(field.id)}
              aria-label={`Remove ${field.label}`}
              disabled={!canRemove}
            >
              x
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

function FilterChipList({
  filters,
  onRemove,
  onClear,
}: {
  filters: TableFilter[];
  onRemove: (filter: TableFilter) => void;
  onClear: () => void;
}) {
  return (
    <div className="table-chip-block">
      <div className="table-chip-heading">
        <h3>Active filters</h3>
        {filters.length ? (
          <button type="button" onClick={onClear}>
            Clear all
          </button>
        ) : null}
      </div>
      <div className="table-chip-row">
        {filters.length ? (
          filters.map((filter) => {
            const field = TABLE_FIELD_DEFINITIONS.find((item) => item.id === filter.fieldId);
            return (
              <span className="table-chip filter" key={`${filter.fieldId}-${filter.value}`}>
                {field?.label ?? filter.fieldId}: {formatFieldValue(filter.fieldId, filter.value)}
                <button
                  type="button"
                  onClick={() => onRemove(filter)}
                  aria-label={`Remove ${field?.label ?? filter.fieldId} filter`}
                >
                  x
                </button>
              </span>
            );
          })
        ) : (
          <span className="muted">No active filters.</span>
        )}
      </div>
    </div>
  );
}

function HospitalWorkspace({ input, mode }: { input: HospitalToolInput; mode: WorkspaceMode }) {
  const [query, setQuery] = useState(input.hospitalName ?? "");

  useEffect(() => {
    setQuery(input.hospitalName ?? "");
  }, [input.hospitalName]);

  const filteredHospitals = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return HOSPITALS.filter((hospital) => {
      const queryMatch =
        !normalizedQuery ||
        hospital.name.toLowerCase().includes(normalizedQuery) ||
        hospital.aliases.some((alias) => alias.toLowerCase().includes(normalizedQuery));
      const cityMatch = !input.city || hospital.city === input.city;
      const networkMatch =
        input.networkFilters.length === 0 ||
        input.networkFilters.some((network) => hospital.supportedNetworks.includes(network));
      const packageMatch =
        input.packageNames.length === 0 || input.packageNames.some((tier) => hospital.packageTiers.includes(tier));
      const specialtyMatch = !input.specialty || hospital.specialties.includes(input.specialty);
      return queryMatch && cityMatch && networkMatch && packageMatch && specialtyMatch;
    });
  }, [input, query]);

  if (mode === "compact") {
    return (
      <CompactToolSummary
        title="Hospital coverage map ready"
        rows={[
          ["Visible providers", String(filteredHospitals.length)],
          ["Hospital", input.hospitalName ?? "Search required"],
          ["City", input.city ?? "Any city"],
        ]}
        input={input}
      />
    );
  }

  return (
    <div className="tool-view hospital-view">
      <div className="hospital-controls">
        <label>
          Search hospital
          <input
            dir="auto"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Dallah Hospital / مستشفى دله"
          />
        </label>
        <StatusTile label="Visible providers" value={String(filteredHospitals.length)} />
        <StatusTile label="City filter" value={input.city ?? "Any"} />
      </div>

      <div className="fake-map" aria-label="Mock hospital coverage map">
        <div className="map-grid" />
        {filteredHospitals.map((hospital) => (
          <button
            className={`map-pin ${hospital.covered ? "covered" : "uncovered"}`}
            key={hospital.id}
            style={{
              left: `${hospital.mapPosition.x}%`,
              top: `${hospital.mapPosition.y}%`,
            }}
            type="button"
            title={hospital.name}
          >
            <span>{hospital.name}</span>
          </button>
        ))}
      </div>

      <div className="hospital-list">
        {filteredHospitals.map((hospital) => (
          <article className="hospital-card" key={hospital.id}>
            <div>
              <h3>{hospital.name}</h3>
              <p>{hospital.address}</p>
            </div>
            <div className="hospital-tags">
              <span>{hospital.city}</span>
              <span>{hospital.covered ? "Covered" : "Not covered"}</span>
              <span>Network tiers {hospital.supportedNetworks.join(", ") || "None"}</span>
              <span>{hospital.packageTiers.join(", ") || "No packages"}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function CompactToolSummary({
  title,
  rows,
  input,
}: {
  title: string;
  rows: Array<[string, string]>;
  input: PackageToolInput | NetworkToolInput | HospitalToolInput;
}) {
  return (
    <div className="compact-summary">
      <h3>{title}</h3>
      <div className="compact-grid">
        {rows.map(([label, value]) => (
          <StatusTile key={label} label={label} value={value} />
        ))}
      </div>
      <div className="json-panel compact-json">
        <div className="json-title">
          <span>Active tool input</span>
          <span>{input.kind}</span>
        </div>
        <pre>{JSON.stringify(input, null, 2)}</pre>
      </div>
    </div>
  );
}

function DataTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={`${row[0]}-${rowIndex}`}>
              {row.map((cell, cellIndex) => (
                <td key={`${cell}-${cellIndex}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function mergeFieldIds(defaultFieldIds: string[], requestedFieldIds: string[]): string[] {
  return [...new Set([...defaultFieldIds, ...requestedFieldIds])];
}

function formatFieldValue(fieldId: string, value: string): string {
  if (fieldId === "general:Network") return formatNetworkTier(value);
  return value;
}

function formatNetworkTierList(networks: string[]): string {
  return networks.length ? networks.map(formatNetworkTier).join(", ") : "All";
}

function formatNetworkTier(network: string): string {
  return network ? `Network tier ${network}` : "All";
}

function createMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    role,
    content,
    createdAt: Date.now(),
  };
}

function assistantReply(analysis: IntentAnalysis): string {
  if (!analysis.detected) {
    return "I did not detect a tool intent yet. Try asking for package comparison, network comparison, or hospital coverage.";
  }

  return `${TOOL_LABELS[analysis.intent]} detected. I returned the structured JSON on the left and opened the matching workspace.`;
}
