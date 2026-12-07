# Namma Thoguthi MLA | நம்ம தொகுதி MLA

**Pennagaram Assembly Constituency (AC 058) — Digital Governance, Citizen Intelligence & Public Service Atlas**

- **Live Web App (GitHub Pages)**: https://kiru6006.github.io/namma-thoguthi-mla/
- **Stack**: React 19 + TypeScript + Vite + Tailwind CSS v4 (360px Mobile-First PWA) · Python FastAPI + PostgreSQL + PostGIS

## Documentation Map (`docs/`)

| Document | Purpose |
|---|---|
| [docs/BRD.md](./docs/BRD.md) | Consolidated Business Requirements Document (v1.0 Baseline + v2.0 Digital Atlas, Sections 1–24) |
| [docs/01-implementation-plan-and-ai-sdlc.md](./docs/01-implementation-plan-and-ai-sdlc.md) | Master Implementation Plan, Done vs Pending Gap Tracker & AI-SDLC |
| [docs/02-high-level-design.md](./docs/02-high-level-design.md) | High-Level Design (C4 Architecture, Officials Rapid Outreach, GIS, AI, Security) |
| [docs/03-low-level-design.md](./docs/03-low-level-design.md) | Low-Level Design (PostgreSQL/PostGIS DDL, REST API Contracts, State Machine) |
| [docs/IMPLEMENTATION_STATUS.md](./docs/IMPLEMENTATION_STATUS.md) | Work Package Status (WP0–WP8), QA Evidence & Non-Code Launch Blockers |

## Quick Start

```bash
# Frontend (React 19 PWA)
cd apps/web && npm install && npm run dev

# Backend (FastAPI)
cd apps/api && pip install -e ".[dev]" && uvicorn src.main:app --reload

# Full Local Stack (PostgreSQL + PostGIS + Redis + MinIO + API)
docker compose -f infra/docker-compose.yml up -d
```
