# Human Sentiment Analyzer

<!--
File: README.md
Role: Project documentation and quick start guide.
Defines: High-level description, directory layout, and quick start commands for backend and frontend.
API endpoints: Describes server endpoints (GET /, POST /predict) in the README for developers.
Connected to: All top-level project files; points developers to `backend/` and `frontend/` folders.
Responsibilities: Help developers get the project running locally and explain next steps and configuration.
-->

This repository contains a minimal, runnable scaffold for a Human Sentiment Analyzer — a web app that uses a Hugging Face transformer model (DistilBERT) in a FastAPI backend and a React + Tailwind frontend.

## Structure

- `backend/` — FastAPI server, model loader, requirements
- `frontend/` — React + Vite + Tailwind frontend

## Quick start (local)

1. Backend

```powershell
cd backend
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the frontend (Vite) URL (usually http://localhost:5173) and ensure the backend is running at http://localhost:8000.

## Notes
- The backend uses `distilbert-base-uncased-finetuned-sst-2-english` by default. To use a different local or HF model, set `HF_MODEL` env var before starting the backend.
- For production, prefer serving the model on GPU-enabled machines and pin package versions.

## Next steps / Enhancements
- Add unit tests for API and frontend components
- Add CI workflow
- Optionally fine-tune a BERT model and place the checkpoint into `models/` and set `HF_MODEL` accordingly
