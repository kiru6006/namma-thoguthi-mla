# Namma Thoguthi MLA | நம்ம தொகுதி MLA

**Dharmapuri District (5 Assembly Constituencies: 057–061) — Digital Governance, Citizen Intelligence & Public Service Atlas**

- **Live Web App (GitHub Pages)**: https://kiru6006.github.io/namma-thoguthi-mla/
- **Stack**: React 19 + TypeScript + Vite + Tailwind CSS v4 (360px Mobile-First PWA) · Python FastAPI + PostgreSQL + PostGIS

## Documentation & Master Data Map (`docs/`)

| File | Purpose |
|---|---|
| [docs/BRD.md](./docs/BRD.md) | Consolidated Business Requirements Document (v3.0 District Override + v2.0 Digital Atlas + v1.0 Baseline) |
| [docs/01-implementation-plan-and-ai-sdlc.md](./docs/01-implementation-plan-and-ai-sdlc.md) | Master Implementation Plan, Gap Tracker & AI-SDLC |
| [docs/02-high-level-design.md](./docs/02-high-level-design.md) | High-Level Design (C4 Architecture, Officials Rapid Outreach, GIS, AI, Security) |
| [docs/03-low-level-design.md](./docs/03-low-level-design.md) | Low-Level Design (PostgreSQL/PostGIS DDL, REST API Contracts, State Machine) |
| [docs/IMPLEMENTATION_STATUS.md](./docs/IMPLEMENTATION_STATUS.md) | Work Package Status (v1.0 + v2.0 + v3.0), QA Evidence & Non-Code Launch Blockers |
| [docs/Dharmapuri_Panchayat_Master_v3.0.json](./docs/Dharmapuri_Panchayat_Master_v3.0.json) | Dharmapuri District 251 Village Panchayat Staging Master (JSON) |
| [docs/Dharmapuri_Panchayat_Master_v3.0.csv](./docs/Dharmapuri_Panchayat_Master_v3.0.csv) | Dharmapuri District 251 Village Panchayat Staging Master (CSV) |

## Quick Start

```bash
# Frontend (React 19 PWA)
cd apps/web && npm install && npm run dev

# Backend (FastAPI)
cd apps/api && pip install -e ".[dev]" && uvicorn src.main:app --reload

# Full Local Stack (PostgreSQL + PostGIS + Redis + MinIO + API)
docker compose -f infra/docker-compose.yml up -d
```
