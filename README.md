# Predictive Transaction Intelligence for BFSI (FraudGuard)

A proof-of-concept fraud monitoring dashboard: a Next.js front end, a small FastAPI scoring service and Python training scripts.

**Infosys Springboard Internship Project (Sept–Dec 2025)** — Engineered as a Proof of Concept (POC) for real-time fraud detection in BFSI domain. Optimized inference latency <100ms using ONNX Runtime; built scalable microservices and full-stack dashboard.

It is a demo, not a fraud detection product. Read [Limits](#limits) before relying on any number it shows.

Live demo of the front end: https://v0-bfsi-transaction-intelligence.vercel.app (it may not match this branch).

## What it does

- **Scoring API** (`scripts/fastapi_server.py`): scores a transaction with a fixed weighted formula and returns a probability, a risk category and a recommended action.
- **Fraud Detection page** (`/fraud-detection`): sends 50 randomly generated transactions to the API and shows the scores. The radar chart and "Risk Signatures" are static.
- **Training scripts**: build ten small decision trees in plain Python and write evaluation metrics to `public/model_info.json`. The API reports those metrics; it does **not** use the trees to score.
- **CSV upload** (`/data`): saves a CSV (50 MB maximum) to `data/uploads/`. Nothing processes the file afterwards.
- **Dashboard, Analytics and Alerts pages**: static sample data.

### Scoring formula

| Input | Weight | Scaled as |
|-------|--------|-----------|
| `amount` | 25% | `amount / 5000`, capped at 1 |
| `velocity` | 20% | `velocity / 10`, capped at 1 |
| `auth_risk` | 20% | 0 or 1 |
| `amount_zscore` | 20% | `abs(z) / 3`, capped at 1 |
| `distance_from_prev` | 15% | `distance / 1000`, capped at 1 |

Low is below 0.4 (Allow), Medium is 0.4 to below 0.7 (Review), High is 0.7 and above (Block).

## Setup

Needs Python 3.10+, Node.js 20.9+ and [pnpm](https://pnpm.io).

### API

```bash
pip install -r requirements.txt
python scripts/train_model_standalone.py   # optional: writes public/model_info.json
python scripts/fastapi_server.py
```

Run both from the repository root. The API listens on `http://127.0.0.1:8000`; interactive docs are at `/docs`.

To train on your own data, put it in `public/data/transactions.csv` and run `python scripts/train_randomforest_model.py`. Columns read: `Transaction_ID` (optional), `Transaction_Amount`, `Transaction_Location`, `Transaction_Time` (`HH:MM:SS`), `Card_Type`, `Authentication_Method`, `Transaction_Velocity`, `Distance_Between_Transactions_km`, `isFraud` (`Yes`/`No`).

### Front end

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## Environment variables

All are optional. See `.env.example`.

| Variable | Used by | Default |
|----------|---------|---------|
| `NEXT_PUBLIC_API_URL` | front end (`.env.local`, read at build time) | `http://localhost:8000` |
| `CORS_ORIGINS` | API, comma separated | `http://localhost:3000` |
| `API_HOST` | API | `127.0.0.1` |
| `API_PORT` | API | `8000` |

## API

| Method and path | Purpose |
|-----------------|---------|
| `GET /api/health` | Status, and whether metrics from a training run are loaded |
| `GET /api/model-metrics` | Metrics from `public/model_info.json`, empty if not trained |
| `POST /api/predict` | Score one transaction |
| `POST /api/predict-batch` | Score `{"transactions": [...]}` |

```bash
curl -X POST http://127.0.0.1:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"amount": 5000, "velocity": 3, "distance_from_prev": 250, "auth_risk": 0, "amount_zscore": 1.5}'
```

## Checks

```bash
pnpm typecheck
pnpm build
python -m unittest discover -s scripts
```

## Limits

- The data built into `train_model_standalone.py` is 30 rows that are **all labelled fraud**. The metrics it produces say nothing about detection quality.
- This repository contains no ONNX Runtime code, microservices or latency benchmark.
- No dataset ships with the repository, so no accuracy figure is claimed here.
- The reported "AUC" is accuracy under another name, not a real ROC AUC.
- The "confidence" value is a heuristic, not a calibrated probability.
- No authentication or rate limiting. Do not expose the API or the upload route to the internet as they are.
- Buttons such as Export Report, Generate Report, Block and Configure Channels are not wired up.
- `scripts/train-fraud-model.js` (tab-separated input) and the `/api/fraud-predictions` route that reads its output are not used by the dashboard.
- The other guides (`QUICK_START.md`, `DEPLOYMENT_GUIDE.md`, `SYSTEM_OVERVIEW.md`, `ML_TRAINING_GUIDE.md`, `INTEGRATION_CHECKLIST.md`) are older and overstate what the code does. This README takes precedence.

## 👤 Author

**Mayank Nishad**  
Software Engineering Intern | Infosys Springboard (FraudGuard BFSI)  
Currently: Software Engineering Expert @ xAI (SpacexAI)  
📧 mayankn051@gmail.com  
🔗 [GitHub @Mayanknishad9](https://github.com/Mayanknishad9) | [LinkedIn](https://linkedin.com/in/mayanknishad)

## License & Attribution

Built for BFSI Transaction Intelligence Platform / Infosys Springboard Internship.

MIT License, see [LICENSE.txt](LICENSE.txt).
