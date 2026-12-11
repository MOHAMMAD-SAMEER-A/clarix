# Clarix — Client-to-Team Alignment Platform

**Never disturb a client twice.** Clarix solves meeting information loss and misalignment across **Google Meet**, **Zoom**, and **Microsoft Teams** using one AI intelligence engine with three role-based views.

## Problem Statement

B2B delivery teams lose critical requirements, budgets, and hard compliance dates inside hour-long client calls:
1. **Vague client remarks slip into sprints** (*"make onboarding super fast"*, *"keep Phase 1 lean"*) and force awkward follow-up emails days later.
2. **Meeting hosts cannot simultaneously lead calls and police teammate notes**, allowing silent contradictions (e.g., May 20 vs. May 12) to derail delivery.
3. **Multitasking or late attendees miss half the call** and waste hours scrubbing recordings instead of shipping.

## Three Role-Based Views

- **Client-to-Execution Brief (Core Engine):** Converts unstructured call transcripts into a structured 1-page source of truth (Confirmed Requirements, Hard Constraints, Budget Signals, Deadlines) plus an **Ambiguity Radar** with one-click copyable clarification questions.
- **Host Alignment Audit (Host / PM View):** Cross-checks pasted or uploaded teammate manual notes against the ground-truth transcript, outputting an **Alignment Score (%)**, Verified Items, Missed Critical Details, and Misheard/Conflicting Facts.
- **50% → 100% Instant Catch-Up (Attendee View):** Delivers a 2-minute *"What Did I Miss?"* brief, a key-decisions timeline, and a **Transcript-Grounded Q&A Assistant** with clickable `[MM:SS]` citations linked to the slide-out Ground-Truth Transcript drawer.

## System Architecture

```mermaid
flowchart LR
    A["Call Capture / Ingestion\n(Paste, .txt/.vtt, Live Connector)"] --> B["Transcript Parser\n(Speaker Diarization + Timestamps)"]
    B --> C{"Dual-Mode AI Engine\n(/api/analyze, /api/audit, /api/chat)"}
    C -- "GEMINI_API_KEY present" --> D["Google Gemini 2.5 Flash\n(@google/generative-ai)"]
    C -- "Missing key / fallback" --> E["Deterministic Smart Analyzer\n(Rule + Token Diff Engine)"]
    D --> F["Clarix Local Store\n(localStorage + Seeded Demo Data)"]
    E --> F
    F --> G["1. Client Brief + Ambiguity Radar"]
    F --> H["2. Host Alignment Audit"]
    F --> I["3. 50%→100% Catch-Up & Grounded Q&A"]
```

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling & Icons:** Tailwind CSS v4, Lucide React, `Inter` + `JetBrains Mono`
- **Theme Engine:** `next-themes` Light & Dark mode synced with Tailwind `class` strategy
- **Analytics:** Recharts (Alignment score & audit signal breakdown)
- **AI Engine:** `@google/generative-ai` (`gemini-2.5-flash`) with seamless deterministic fallback

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/MOHAMMAD-SAMEER-A/clarix.git
   cd clarix
   npm install
   ```

2. Configure your Gemini API key (optional—Clarix works out-of-the-box via its deterministic fallback engine if omitted):
   ```bash
   cp .env.example .env.local
   # Edit .env.local and set GEMINI_API_KEY=your_actual_key
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploy on Render

Clarix includes a [`render.yaml`](./render.yaml) Blueprint and a `/api/health` check endpoint for zero-config deployment on **Render**:

### Option A: Render Blueprint (Recommended)
1. In the [Render Dashboard](https://dashboard.render.com/), click **New + → Blueprint**.
2. Connect your GitHub repository (`MOHAMMAD-SAMEER-A/clarix`).
3. Render automatically reads `render.yaml`, installs dependencies, builds the app, and checks `/api/health`.
4. (Optional) Add `GEMINI_API_KEY` when prompted—without it, Clarix automatically runs on its deterministic fallback engine.

### Option B: Manual Render Web Service
- **Environment:** `Node` (`.node-version` pins Node `22`)
- **Build Command:** `npm ci && npm run build`
- **Start Command:** `npm run start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** `NODE_ENV=production`, `GEMINI_API_KEY=<your_key>` (optional)
