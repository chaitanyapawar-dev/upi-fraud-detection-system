# UPI Fraud Detection System — Project Overview

This document provides a comprehensive technical overview of the **UPI Fraud Detection System** project. The project is designed as an end-to-end, real-time, explainable machine-learning system for detecting fraudulent UPI (Unified Payments Interface) transactions. It combines multiple machine-learning models, a dynamic risk-scoring engine, and an interactive React dashboard.

---

## 1. Project Overview
The core objective of this project is to flag and prevent fraudulent UPI transactions in real-time. Since UPI transactions are processed instantly, traditional post-facto fraud analysis is insufficient. This system intercepts transaction data before final execution, runs it through an ML model, combines the prediction with business rules to calculate a **0–100 Risk Score**, and decides whether to **Allow**, **Challenge (Verification)**, or **Block** the payment.

### Key Problems Solved:
*   **Real-time Fraud Identification:** High-speed single-transaction inference to detect fraud instantly.
*   **Explainable AI (XAI):** Uses SHAP (SHapley Additive exPlanations) values to explain why a transaction was flagged, adding transparency for fraud analysts.
*   **Imbalanced Data Handling:** Addresses the extreme rarity of fraud cases using advanced oversampling techniques.
*   **Dynamic Business Rule Integration:** Merges machine learning probabilities with real-world contextual metrics (time-of-day, transaction size, and deviations from normal user behavior).

---

## 2. Tech Stack

### Backend & Machine Learning Pipeline
*   **Programming Language:** Python 3.10+
*   **Framework:** FastAPI (for high-performance asynchronous REST endpoints)
*   **Server:** Uvicorn (ASGI server implementation)
*   **ML Libraries:**
    *   `scikit-learn`: Scalers, Logistic Regression, Random Forest, Model Evaluation
    *   `xgboost`: Extreme Gradient Boosting classifier (primary model)
    *   `imbalanced-learn`: Synthetic Minority Over-sampling Technique (SMOTE)
    *   `shap`: Feature attribution and model interpretability
    *   `pandas` & `numpy`: Data cleaning, feature engineering, and matrix operations
    *   `joblib`: Serialization and loading of models and scalers
*   **Utilities:** `python-dotenv`, `requests`, `matplotlib`, `seaborn`

### Frontend Dashboard
*   **Framework:** React 19 (Vite-powered Single Page Application)
*   **Styling:** Vanilla CSS (Glassmorphic dark-theme UI layout)
*   **Routing/Communication:** Axios (for communication with FastAPI backend)
*   **Visualizations:** Recharts (for real-time line charts, pie charts, and bar graphs)
*   **Libraries:**
    *   `qrcode.react` (Vite-compatible component for rendering dynamic UPI QR codes)
    *   Razorpay Checkout SDK (`https://checkout.razorpay.com/v1/checkout.js` loaded externally)

---

## 3. Dataset Details
*   **Source:** The model is trained on a Credit Card Fraud Detection dataset (commonly sourced from Kaggle) as a proxy for transaction behavior.
*   **Size:** Approximately ~284,807 transactions.
*   **Class Distribution:** Extremely imbalanced with only ~492 fraud cases (~0.172% of total transactions).
*   **Input Features:**
    *   `V1` to `V28`: Anonymized features obtained via Principal Component Analysis (PCA) dimensionality reduction.
    *   `Time`: Elapsed seconds since the first transaction in the dataset.
    *   `Amount`: Transaction value in local currency.
*   **Target Variable:** `Class` (0 = Legitimate, 1 = Fraudulent).
*   **Preprocessing Steps:**
    *   **Duplicate Removal:** Dropping exact identical transaction logs.
    *   **Scaling:** Applying standard scaling (`StandardScaler`) to features.
    *   **Feature Engineering:** Deriving new temporal and numerical features (details below).

---

## 4. ML/AI Approach

### Algorithms & Performance
Three classification models were trained and compared using 5-fold evaluation metrics. Below are their evaluated performance statistics (loaded from fallback metrics in the codebase):

| Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC | Avg Inference Latency |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Logistic Regression** | 96.34% | 0.8900 | 0.8100 | 0.8500 | 96.34% | ~0.112 ms |
| **Random Forest** | 96.07% | 0.9300 | 0.8500 | 0.8900 | 96.07% | ~7.751 ms |
| **XGBoost (Selected)** | **97.94%** | **0.9500** | **0.9000** | **0.9200** | **97.94%** | **~0.459 ms** |

*Note: XGBoost was selected for deployment due to its superior F1-Score and fast inference times suitable for instant payments.*

### Feature Engineering
The raw `Time` and `Amount` fields are transformed into five contextual features:
1.  `amount_log`: Normalized transaction size computed via `log1p(Amount)` to compress skewness.
2.  `amount_zscore`: Z-Score standard deviation deviation indicator: `(Amount - mean) / std`.
3.  `is_high_amount`: A boolean flag indicating if the transaction falls into the top 5% of historical transaction amounts.
4.  `hour`: Calculated modulo 24 representing the hour of day: `(Time % 86400) // 3600`.
5.  `is_night`: A boolean flag triggering for transactions made between 10:00 PM and 6:00 AM (`hour < 6` or `hour >= 22`).

*The original `Time` and `Amount` features are dropped post-engineering to prevent overfitting on specific timestamps.*

### Handling Class Imbalance
To ensure the models do not classify all inputs as legitimate, **SMOTE** (Synthetic Minority Over-sampling Technique) is applied to the training set. This synthesizes mock fraudulent samples along the line segments joining k-nearest neighbors of existing fraud cases, balancing the training classes 50/50 prior to fitting.

---

## 5. Project Architecture / File Structure

Below is the directory tree of the workspace with explanations of key scripts:

```
final-year-project/
├── Upi_Fraud_Detection/                   # Backend Application
│   ├── models/
│   │   └── saved/                         # Saved .pkl classifiers and scaler
│   ├── reports/                           # Output metrics, plots, and documentation assets
│   │   ├── images/
│   │   │   └── banner.jpg                 # Project dashboard banner
│   │   └── shap_summary.png               # Computed global feature importance chart
│   ├── src/
│   │   ├── api/
│   │   │   └── main.py                    # REST API providing FastAPI routes (/predict, /health, /stats)
│   │   ├── cleaning/
│   │   │   └── cleaner.py                 # Loads raw creditcard.csv, cleans and saves output
│   │   ├── explainability/
│   │   │   └── explainer.py               # Generates global SHAP summary explanations
│   │   ├── features/
│   │   │   └── engineer.py                # Performs feature transformations (log, z-score, hour, night)
│   │   ├── models/
│   │   │   └── train.py                   # Splitting, SMOTE, training loop, and scoring exports
│   │   └── risk_scoring/
│   │       └── scorer.py                  # Core logic combining ML output with rules for 0-100 score
│   ├── requirements.txt                   # Backend packages
│   └── README.md                          # Main repository readme
│
├── fraud-dashboard/                       # React Frontend Application
│   ├── public/                            # Static assets
│   ├── src/
│   │   ├── assets/                        # Design icons and images
│   │   ├── App.jsx                        # Main frontend routing, tabs, simulated transaction loop
│   │   ├── App.css                        # Glassmorphism visual styling sheet
│   │   ├── QRPayment.jsx                  # Dynamic UPI Intent QR Code generator
│   │   ├── UserProfile.jsx                # Profile creator and localStorage-backed transaction history
│   │   ├── index.css                      # Global UI reset stylesheets
│   │   └── main.jsx                       # Application entry mount point
│   ├── index.html                         # Base HTML containing Razorpay.js injection
│   ├── vite.config.js                     # Vite build configurations
│   └── package.json                       # Node dependencies (React 19, Recharts, Axios, etc.)
└── PROJECT_OVERVIEW.md                    # This document
```

---

## 6. Pipeline Flow

```mermaid
graph TD
    A[Raw Transaction Input] --> B[Data Cleaning & Deduplication]
    B --> C[Feature Engineering: Log, Z-Score, Hour, Night]
    C --> D[StandardScaler Scaling]
    D --> E[XGBoost Classifier Inference]
    E -- Fraud Probability --> F[Risk Scoring Engine]
    C -- High Amount / Night / Z-Score --> F
    F --> G{Calculated Score 0-100}
    G -- "Score <= 30" --> H[ALLOW Tier]
    G -- "30 < Score <= 55" --> I[CHALLENGE Tier]
    G -- "Score > 55" --> J[BLOCK Tier]
    H --> K[Render UPI QR Code / Trigger Razorpay]
    I --> L[Prompt Step-up Auth / ₹1 Test Payment Recommendation]
    J --> M[Block QR Code & Restrict Actions]
```

---

## 7. API / Backend Details

The backend API is served via FastAPI. When running, interactive swagger documentation is served automatically at `http://localhost:8000/docs`.

### Core Endpoints

*   **`GET /`**:
    *   *Purpose:* Simple API health/root ping.
    *   *Response:* `{"message": "UPI Fraud Detection API running"}`
*   **`GET /health`**:
    *   *Purpose:* Diagnostic check of model statuses.
    *   *Response:* Status (`ok`/`degraded`), active model (`XGBoost`), and load confirmation of both scaler and model weights.
*   **`GET /stats`**:
    *   *Purpose:* Fetches evaluated performance details (Accuracy, Precision, Recall, F1, AUC, Latency) for comparative models.
*   **`POST /predict`**:
    *   *Purpose:* Evaluates an incoming transaction, computes probability, and returns final risk scores.
    *   *Request Format (JSON):*
        ```json
        {
          "V1": -1.3598, "V2": -0.0727, ..., "V28": 0.0125,
          "amount_log": 4.6151,
          "amount_zscore": 0.244,
          "is_high_amount": 0,
          "hour": 14,
          "is_night": 0
        }
        ```
    *   *Response Format (JSON):*
        ```json
        {
          "fraud_probability": 0.0123,
          "risk_score": 6.15,
          "risk_level": "LOW",
          "action": "ALLOW"
        }
        ```

---

## 8. Frontend / UI Details

The user interface is designed with a premium, dark glassmorphic styling, and includes the following views:

1.  **Login Portal:** Sign-in screen supporting two demo credential roles: `admin` (username: `admin` / pass: `admin123`) and `analyst` (username: `analyst` / pass: `analyst123`).
2.  **Live Transaction Feed (`live` Tab):** A simulated dashboard generating mock transactions in real time every 1.8 seconds. It calls `/predict` to analyze payments, displays an alert for `BLOCK` tiers, and charts current fraud trends using Recharts.
3.  **Model Analytics (`models` Tab):** Visualizes ROC-AUC values, precision, recall, and single-transaction inference speeds (ms) comparing Logistic Regression, Random Forest, and XGBoost.
4.  **Parameter Tester (`test` Tab):** A playground allowing user-defined transactions (Amount, Hour of transaction, Night status) to manually evaluate the model response.
5.  **Simulated Payment Terminal (`pay` Tab):** Let's users initiate simulated payments to a custom UPI ID:
    *   Sends transaction metrics to `/predict` for pre-payment inspection.
    *   If **Allowed**, shows dynamic **UPI QR Code** (encoded as `upi://pay?pa=...`) or triggers **Razorpay Test Checkout Modal** for testing transactions.
    *   If **Challenged**, flags warnings and advises sending a `₹1` test payment first.
    *   If **Blocked**, prevents payment processing and secures credentials.
6.  **UPI Profile (`profile` Tab):** Custom user profile creator (backed by `localStorage`) where users specify average amounts. The application monitors transaction deviation relative to this baseline (e.g., if a transaction is significantly higher than the user's average, the system raises the risk tier).

---

## 9. Key Files and Their Code Summary

*   [`cleaner.py`](file:///c:/Users/chait/Downloads/final%20year%20peoject/Upi_Fraud_Detection/src/cleaning/cleaner.py): Standardizes input, drops duplicate rows, logs dataset summaries, and generates a cleaner CSV.
*   [`engineer.py`](file:///c:/Users/chait/Downloads/final%20year%20peoject/Upi_Fraud_Detection/src/features/engineer.py): Performs log transformation, Z-Score math, high amount thresholding (95th percentile), and splits the elapsed time variable into standard hour features.
*   [`explainer.py`](file:///c:/Users/chait/Downloads/final%20year%20peoject/Upi_Fraud_Detection/src/explainability/explainer.py): Generates an offline global interpretation using SHAP's `TreeExplainer` on XGBoost and saves a scatter summary plot to reports.
*   [`train.py`](file:///c:/Users/chait/Downloads/final%20year%20peoject/Upi_Fraud_Detection/src/models/train.py): Standardizes features with `StandardScaler`, runs synthetic oversampling with `SMOTE`, trains all three models, benchmarks performance metrics, and exports metrics.
*   [`scorer.py`](file:///c:/Users/chait/Downloads/final%20year%20peoject/Upi_Fraud_Detection/src/risk_scoring/scorer.py): The risk-scoring calculator which implements this algorithm:
    $$\text{Risk Score} = (P(\text{Fraud}) \times 50) + (\text{IsHigh} \times 25) + (\text{IsNight} \times 15) + \min(|Z_{\text{amount}}| \times 8, 25)$$
*   [`main.py`](file:///c:/Users/chait/Downloads/final%20year%20peoject/Upi_Fraud_Detection/src/api/main.py): Sets up FastAPI, loads joblib binary models, exposes prediction and health checkpoints, and computes active single-row inference speeds.
*   [`App.jsx`](file:///c:/Users/chait/Downloads/final%20year%20peoject/fraud-dashboard/src/App.jsx): Controls the dashboard states, handles live simulation loops, runs network requests using Axios, and coordinates Razorpay calls.

---

## 10. Known Limitations / Assumptions

*   **PCA Component Scarcity:** Features `V1` to `V28` represent PCA outputs from credit card transactions. When generating transactions in simulated UI or API modes, these PCA parameters are generated synthetically or left randomized, which can reduce raw ML model accuracy compared to real-world deployment.
*   **Proxy Dataset:** The model is trained on Kaggle's Credit Card Fraud dataset, which acts as a proxy for UPI transactions. Actual UPI networks exhibit different behaviors (e.g. device fingerprinting, bank-to-bank response codes, VPA domain rankings) not represented in the training set.
*   **Static Local Profile:** User averages and history are stored directly inside the browser's `localStorage` rather than a persistent database.
*   **Streaming Limits:** There is no message broker (e.g., Kafka) or WebSocket stream implemented; updates in the feed are simulated via polling loops.

---

## 11. How to Run the Project

### Prerequisites
*   Python 3.10 or higher
*   Node.js (v18+) and npm

### Step 1: Run the Backend API
1.  Open a terminal inside the backend directory:
    ```bash
    cd Upi_Fraud_Detection
    ```
2.  Set up and activate a Python virtual environment:
    ```bash
    python -m venv venv
    # On Windows:
    venv\Scripts\activate
    # On macOS/Linux:
    source venv/bin/activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  *(Optional)* Train models and generate files:
    ```bash
    python -m src.models.train
    ```
5.  Start the FastAPI application:
    ```bash
    uvicorn src.api.main:app --reload --port 8000
    ```
    *The API will be live at `http://localhost:8000` with documentation at `http://localhost:8000/docs`.*

### Step 2: Run the Frontend Dashboard
1.  Open a new terminal inside the frontend directory:
    ```bash
    cd fraud-dashboard
    ```
2.  Install packages:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    *The dashboard will be live at `http://localhost:5173` (or the port specified by Vite).*
