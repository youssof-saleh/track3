# Track 3: Suhail Intent-to-Tool Prototype

This repo contains the Track 3 prototype for Tawuniya's Suhail assistant: a local chat UI that detects when a user is asking for a package comparison, network comparison, or hospital coverage check, then opens the matching tool workspace.

The prototype is designed to be integrated later with the real RAG chatbot being built by the wider team. For now, intent detection is local and deterministic, while package/network comparison uses the real local `packages_test.json` data.

## What It Does

- Detects three tool intents from English or Arabic chat:
  - Package comparison
  - Network comparison
  - Hospital coverage
- Auto-switches the active workspace whenever a new user message detects a different tool.
- Shows the structured `IntentAnalysis` JSON used to activate the tool.
- Renders package and network comparison tables from `packages_test.json`.
- Lets users add/remove table fields and exact-value filters from:
  - Package `general_info` fields
  - Benefit fields generated from the JSON benefits list
- Shows a mock hospital coverage map using local provider seed data.

## Tech Stack

- Next.js
- React
- TypeScript
- Vitest
- Local JSON data source: `packages_test.json`

## Project Structure

```text
app/
  page.tsx          Main prototype UI and tool workspaces
  layout.tsx        Next.js root layout
  globals.css      App styling

lib/
  intent.ts         Local intent analyzer and structured tool input extraction
  packages.ts      Package normalization, table fields, and filters
  hospitals.ts     Mock hospital/provider coverage data
  types.ts         Shared TypeScript contracts
  *.test.ts        Unit tests for analyzer and table behavior

packages_test.json Real local package/benefit data used by the tables
index.html         Legacy static prototype kept for reference
script.js          Legacy static prototype logic
styles.css         Legacy static prototype styles
```

## Getting Started

Install dependencies:

```bash
npm install
```

Run the local dev server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Useful Scripts

```bash
npm run dev      # Start Next.js dev server
npm run build    # Build production app
npm run start    # Start production server after build
npm run lint     # Type-check with TypeScript
npm run test     # Run Vitest tests
```

## Intent Analyzer Contract

The local analyzer returns a stable structured object that can later be replaced by a real RAG/LLM endpoint:

```ts
type ToolIntent =
  | "package_comparison"
  | "network_comparison"
  | "hospital_coverage"
  | "none";

type IntentAnalysis = {
  detected: boolean;
  intent: ToolIntent;
  confidence: number;
  language: "en" | "ar" | "mixed" | "unknown";
  reason: string;
  matchedSignals: string[];
  missingFields: string[];
  toolInput: PackageToolInput | NetworkToolInput | HospitalToolInput | null;
};
```

The current implementation is local-only by design. It prioritizes the latest user message so an older package/network conversation does not block a newer hospital question from opening the hospital coverage tool.

## Example Prompts

Package comparison:

```text
Compare Gold and Diamond packages for a family of 4 in Riyadh.
قارن بين الباقة الذهبية والفضية في الرياض
```

Network comparison:

```text
Which network tier is better in Riyadh?
قارن الشبكات في الرياض
```

Hospital coverage:

```text
Is Dallah Hospital covered?
Does Tawuniya cover Dallah?
هل مستشفى دله مغطى في الشبكة ٧؟
هل مستشفى الحبيب مقبول؟
```

## Current Limitations

- Hospital/provider data is mock local seed data in `lib/hospitals.ts`.
- No real RAG endpoint is connected yet.
- No map API is used; the hospital map is a CSS mock.
- `packages_test.json` is the current source of truth for package and benefit comparison data.

## Integration Notes

When the real chatbot is ready, the intended integration point is the analyzer contract in `lib/intent.ts`. The UI only needs an `IntentAnalysis` object; the local deterministic analyzer can be replaced by an async service that receives the chat transcript and returns the same shape.
