# Namma Thoguthi MLA | நம்ம தொகுதி MLA

**Pennagaram MLA Digital Governance & Constituency Intelligence Platform**

> Citizen Grievances • Government Officials Rapid Outreach Directory • Department Accountability • Development Works • Fund Monitoring • Government Schemes • Village 360° • Grounded AI Intelligence

- **Live Web App (GitHub Pages)**: https://kiru6006.github.io/namma-thoguthi-mla/
- **Architecture Docs**:
  - [Implementation Plan & AI-SDLC](./docs/01-implementation-plan-and-ai-sdlc.md)
  - [High-Level Design (HLD)](./docs/02-high-level-design.md)
  - [Low-Level Design (LLD)](./docs/03-low-level-design.md)

## Tech Stack
- **Web / PWA**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts, Offline-First PWA
- **Backend**: Python 3.12, FastAPI (Modular Monolith), SQLAlchemy 2.0, Pydantic v2
- **Database & GIS**: PostgreSQL 16 + PostGIS + pgvector
- **Queues & Storage**: Redis 7, MinIO / S3
- **AI**: LangGraph, Whisper/AI4Bharat (Tamil STT), IndicTrans2, Grounded Ask Constituency AI

## Quick Start (Local)
```bash
# 1. Frontend (React 19)
cd apps/web && npm install && npm run dev

# 2. Backend (FastAPI)
cd apps/api && pip install -e ".[dev]" && uvicorn src.main:app --reload

# 3. Full Stack via Docker Compose
docker compose -f infra/docker-compose.yml up -d
```
