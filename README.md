# Hybrid Machine Learning Framework for Real-Time UPI Fraud Detection

A real-time, explainable machine-learning framework designed to identify, evaluate, and mitigate fraudulent UPI (Unified Payments Interface) transactions. This project integrates predictive machine learning models with standard business rules and local behavioral patterns to compute dynamic risk scores, supported by a glassmorphic React analytics dashboard.

---

## Key Features

*   **Real-Time API Inference:** Fast prediction endpoint using FastAPI to evaluate transactions prior to checkout execution.
*   **Predictive ML Modeling:** Implements an XGBoost classifier yielding **97.94% ROC-AUC** (outperforming Logistic Regression and Random Forests).
*   **Explainable AI (XAI):** Integrated SHAP (SHapley Additive exPlanations) attributions to explain *why* any specific transaction is flagged, assisting fraud analysts.
*   **Dynamic 0–100 Risk Scoring:** Derives a risk score combining ML prediction probabilities with weighted business rules:
    *   **LOW (score ≤ 30):** Safe status (Action: Allow transaction, generate dynamic UPI QR code, or trigger payment gateway).
    *   **MEDIUM (30 < score ≤ 55):** Cautionary status (Action: Challenge transaction, recommend a ₹1 test payment to verify recipient).
    *   **HIGH (score > 55):** Dangerous status (Action: Block payment, restrict QR rendering, alert user).
*   **Behavioral Deviation Tracking:** Measures transaction sizes against local history cached in `localStorage` to detect unusual payment anomalies.

---

## Tech Stack

### Backend & ML Pipeline
*   **FastAPI & Uvicorn:** Async REST backend server.
*   **Scikit-Learn:** Preprocessing, standard scaling, and training pipelines.
*   **XGBoost:** Primary gradient-boosted classification model.
*   **SMOTE (imbalanced-learn):** Over-sampling strategy to address severe transaction class imbalances (legitimate vs. fraudulent).
*   **SHAP:** Local and global model explainability.
*   **Pandas & NumPy:** Data wrangling, log transformations, and time indexing.
*   **Joblib:** Model binary serialization.

### Frontend Dashboard
*   **React 19 & Vite:** Frontend framework and build tool.
*   **Recharts:** Live analytics, ROC curve visualizations, and performance statistics.
*   **Axios:** Asynchronous client-server communication.
*   **qrcode.react:** Vector component to generate real-time UPI Intent QR codes.
*   **Razorpay SDK:** Integrates Razorpay checkout script in test sandbox mode.

---

## Folder Structure Overview

```
project-root/
├── backend/                  # Python FastAPI API & ML pipeline
│   ├── src/
│   │   ├── api/              # API endpoints and server initialization
│   │   ├── cleaning/         # Raw dataset deduplication and cleaning
│   │   ├── explainability/   # Model explanation scripts using SHAP
│   │   ├── features/         # Feature engineering (log transform, time/hour splitting)
│   │   ├── models/           # Model training and hyperparameter configuration
│   │   └── risk_scoring/     # Hybrid scoring logic (ML probability + business heuristics)
│   ├── models/saved/         # Directory containing trained scaler.pkl and model binaries (Git ignored)
│   └── requirements.txt      # Python dependencies
│
├── frontend/                 # React Vite application
│   ├── src/
│   │   ├── assets/           # Design layout resources
│   │   ├── App.jsx           # Main views, live feeds, custom parameter tests, payment tabs
│   │   ├── UserProfile.jsx   # Cache profile configurations and historical velocity analytics
│   │   └── QRPayment.jsx     # Handles UPI QR Code encoding (upi://pay?pa=...) and block overlays
│   ├── index.html            # Loads dashboard base and Razorpay CDN
│   ├── package.json          # Node dependencies
│   └── vite.config.js        # Vite compilation configuration
│
├── .gitignore                # Global project ignores
├── PROJECT_OVERVIEW.md       # Technical architectural details
└── README.md                 # Root documentation file (this document)
```

---

## Setup and Running Instructions

### 1. Backend Setup & Run

1.  Open a terminal and navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Initialize and activate a virtual environment:
    ```bash
    python -m venv venv
    # On Windows:
    venv\Scripts\activate
    # On macOS/Linux:
    source venv/bin/activate
    ```
3.  Install the required packages:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Train the Models:** Since trained model binary files (`.pkl` format) are excluded from Git to keep the repository lightweight, you must run the training script first to fit the scaler and generate the classifiers:
    ```bash
    python -m src.models.train
    ```
    *This runs the pipeline (data preprocessing → SMOTE → fitting) and exports model weights to `backend/models/saved/`.*
5.  Start the FastAPI server:
    ```bash
    uvicorn src.api.main:app --reload --port 8000
    ```
    *The API will start running at `http://localhost:8000` with interactive Swagger docs accessible at `http://localhost:8000/docs`.*

### 2. Frontend Setup & Run

1.  Open a new terminal window and navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Vite local development server:
    ```bash
    npm run dev
    ```
    *The dashboard will be active at `http://localhost:5173` (or the port displayed in your terminal).*
