# Deployment Guide: UPI Fraud Detection System

This guide provides step-by-step instructions for running and deploying the UPI Fraud Detection System across different environments.

---

## 1. Running Locally (Currently Active)

The repository has been cloned, set up, and is **already running live**:
* **Frontend UI Dashboard:** [http://localhost:5173](http://localhost:5173)
* **FastAPI Backend:** [http://localhost:8000](http://localhost:8000)
* **Swagger API Documentation:** [http://localhost:8000/docs](http://localhost:8000/docs)
* **API Health Check:** [http://localhost:8000/health](http://localhost:8000/health)

### Quick Launch Scripts
You can stop or restart both servers anytime:
* Double-click [start_all.bat](file:///c:/Partition/Major_Project/start_all.bat) to launch both servers.
* Or run in terminal:
  ```powershell
  # Backend
  cd backend
  .\venv\Scripts\activate
  uvicorn src.api.main:app --port 8000 --reload

  # Frontend (in another terminal)
  cd frontend
  npm run dev
  ```

---

## 2. Containerized Deployment (Docker & Docker Compose)

Both services have been containerized with dedicated Dockerfiles and a root `docker-compose.yml`.

### Prerequisites
* Install [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Run with Docker Compose
From the project root:
```bash
docker compose up --build
```
This builds and spins up:
* `upi-fraud-backend` on port `8000`
* `upi-fraud-frontend` on port `5173` (served via high-performance Nginx)

---

## 3. Cloud Deployment (Free & Easy)

### Option A: Backend on Render / Railway + Frontend on Vercel

#### Step 1: Deploy Backend (Render.com)
1. Push this repository to your GitHub account.
2. Sign in to [Render](https://render.com) and create a **New Web Service**.
3. Connect your GitHub repository.
4. Set the following fields:
   * **Root Directory:** `backend`
   * **Runtime:** `Python 3`
   * **Build Command:** `pip install -r requirements.txt`
   * **Start Command:** `uvicorn src.api.main:app --host 0.0.0.0 --port $PORT`
5. Click **Create Web Service**. Note your backend URL (e.g., `https://upi-fraud-backend.onrender.com`).

#### Step 2: Deploy Frontend (Vercel)
1. Sign in to [Vercel](https://vercel.com) and click **Add New Project**.
2. Select your repository.
3. Configure project settings:
   * **Framework Preset:** `Vite`
   * **Root Directory:** `frontend`
4. Under **Environment Variables**, add:
   * `VITE_API_URL`: Your Render backend URL (e.g., `https://upi-fraud-backend.onrender.com`)
5. Click **Deploy**.

---

## 4. API Verification

Test the deployed backend endpoint with cURL or PowerShell:

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:8000/health" -Method Get

# Real-time inference
$body = @{
    V1 = -1.35; V2 = -0.07; V3 = 2.53; V4 = 1.37;
    V5 = -0.33; V6 = 0.46; V7 = 0.23; V8 = 0.09;
    V9 = 0.36; V10 = 0.09; V11 = -0.55; V12 = -0.61;
    V13 = -0.99; V14 = -0.31; V15 = 1.46; V16 = -0.47;
    V17 = 0.20; V18 = 0.02; V19 = 0.40; V20 = 0.25;
    V21 = -0.01; V22 = 0.27; V23 = -0.11; V24 = 0.06;
    V25 = 0.12; V26 = -0.18; V27 = 0.13; V28 = -0.02;
    amount_log = 5.0; amount_zscore = 0.2; is_high_amount = 0;
    hour = 14; is_night = 0
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/predict" -Method Post -ContentType "application/json" -Body $body
```
