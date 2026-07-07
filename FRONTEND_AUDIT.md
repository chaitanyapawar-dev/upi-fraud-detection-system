# UPI Fraud Detection System — Frontend Audit (Functional Inventory)

This document serves as the absolute source of truth for the frontend application of the **UPI Fraud Detection System**. It catalogs every view, component, user input, interactive state, backend integration, dynamic rule, and simulated behavior. Refer to this inventory before and during any UI redesign to ensure 100% feature parity.

---

## 1. Page, Tab, and View Inventory

The frontend is built as a single-page React app with three primary outer routing states, governed by user authentication and configuration flags:
1.  **UPI Profile Setup View:** Displayed if no profile exists in local storage. Forces the user to configure their baseline transacting parameters.
2.  **Login Portal View:** Displayed if a profile exists but no session user is authenticated.
3.  **Core Dashboard View:** Renders the main analytics and payment workspace, containing six toggleable views via a sub-navigation tab bar:
    *   **⚡ Live Feed (default tab):** Visualizes live transaction analysis from an automated background simulator. Includes trend line charts, decision distribution graphs, and a real-time table of evaluated payments.
    *   **💳 Pay Tab:** Interactive simulation of making a payment. Users input payment details, run a pre-payment AI fraud scan, inspect warnings, generate dynamic UPI Intent QR codes, or trigger a Razorpay test checkout.
    *   **🧪 Test Tab:** A playground for developers/analysts to manually input specific transaction parameters (Amount, Hour, Night Status) and see the immediate model classification, risk score, and confidence percentage.
    *   **🤖 Models Tab (Admin Only):** Displays comparative metrics (Accuracy, Precision, Recall, F1-Score, ROC-AUC, Latency) for Logistic Regression, Random Forest, and XGBoost.
    *   **📈 Analytics Tab:** Houses advanced Recharts charts representing fraud probabilities over time, hour-of-day fraud rates, risk level ratios, and decision counts.
    *   **📋 History Tab:** Lists user-executed payments stored inside the browser's local storage.

---

## 2. Component Architecture Breakdown

### 2.1. App Component (Root)
*   **File:** [`App.jsx`](file:///c:/Users/chait/Downloads/Final%20Year%20Project/frontend/src/App.jsx) (Root Function)
*   **Renders:** Mount point selector for outer layouts.
*   **State Managed:**
    *   `user` (object | null): Session user credentials (`{username, role, name}`).
    *   `profileDone` (boolean): Flags whether a UPI profile exists (`!!localStorage.getItem("upi_profile")`).
*   **Child Components Used:** `<ProfileSetup />`, `<Dashboard />`, `<LoginPage />`.

### 2.2. LoginPage Component
*   **File:** [`App.jsx`](file:///c:/Users/chait/Downloads/Final%20Year%20Project/frontend/src/App.jsx)
*   **Renders:** Credentials entry screen and a demo quick-select panel.
*   **Props Received:**
    *   `onLogin` (function): Sets the authenticated session user.
*   **State Managed:**
    *   `username` (string): Username field text.
    *   `password` (string): Password field text.
    *   `error` (string): Warning alert message when auth fails.
    *   `loading` (boolean): Triggers mock authentication delay spinner.
*   **Child Components Used:** None.

### 2.3. Dashboard Component
*   **File:** [`App.jsx`](file:///c:/Users/chait/Downloads/Final%20Year%20Project/frontend/src/App.jsx)
*   **Renders:** Core workspace, stats summary header, tab-switcher, and sub-views.
*   **Props Received:**
    *   `user` (object): Session user details.
    *   `onLogout` (function): Resets session user state.
*   **State Managed:**
    *   `txns` (array): Live feed history (maximum 200 items in memory).
    *   `stats` (object): Counters: `{ ALLOW: 0, CHALLENGE: 0, BLOCK: 0 }`.
    *   `statsAtHourStart` (object): Rolling hourly baseline to compute performance trends.
    *   `tab` (string): Active toggle tab (`"live"`, `"pay"`, `"tester"`, `"models"`, `"analytics"`, `"history"`).
    *   `filter` (string): Current feed category filters: Admin defaults to `"ALL"`, Analyst defaults to `"BLOCK"`.
    *   `selected` (object | null): Active transaction detail object for the details modal.
    *   `alert` (object | null): Displays transient modal banner when a transaction is `BLOCK`ed.
    *   `trendData` (array): Feeds Recharts with last 30 probabilities.
    *   `form` (object): Param tester values: `{ amount: 1000, hour: 12, is_night: 0 }`.
    *   `result` (object | null): Classification outputs for manual parameter testing.
    *   `loading` (boolean): Param tester spinner flag.
    *   `testProgress` (number): Mock tester progress tracker (0-100).
    *   `counter` (number): Cumulative transaction count.
    *   `health` (object): Backend health state: `{ backend: null, model: null, modelName: "" }`.
    *   `apiOk` (boolean | null): Connectivity status.
    *   `modelStats` (object | null): Metrics dataset parsed from backend.
*   **Child Components Used:** `<SystemHealth />`, `<PayTab />`, `<TransactionHistory />`, Recharts components (`LineChart`, `BarChart`, `PieChart`, etc.).

### 2.4. PayTab Component
*   **File:** [`App.jsx`](file:///c:/Users/chait/Downloads/Final%20Year%20Project/frontend/src/App.jsx)
*   **Renders:** Payment form, pre-payment inspection console, alerts, and action buttons.
*   **State Managed:**
    *   `step` (string): Workflow state (`"form"`, `"scanning"`, `"result"`).
    *   `form` (object): Payment details: `{ upiId: "", name: "", amount: "", note: "", hour: hh, is_night: 0 }`.
    *   `result` (object | null): Risk evaluations, list of reasons, and active action plan configurations.
    *   `scanProgress` (number): Pre-payment inspection progress tracker (0-100).
*   **Child Components Used:** `<QRPayment />`.

### 2.5. QRPayment Component
*   **File:** [`QRPayment.jsx`](file:///c:/Users/chait/Downloads/Final%20Year%20Project/frontend/src/QRPayment.jsx)
*   **Renders:** Dynanic QR Code block and risk caution overlays.
*   **Props Received:**
    *   `amount` (number): Payment amount.
    *   `upiId` (string): Destination VPA address.
    *   `name` (string): Recipient name.
    *   `riskResult` (object): Decision parameters and risk action levels.
*   **State Managed:**
    *   `show` (boolean): Toggles visibility of the SVG QR element.
*   **Child Components Used:** `<QRCodeSVG />`.

### 2.6. ProfileSetup Component
*   **File:** [`UserProfile.jsx`](file:///c:/Users/chait/Downloads/Final%20Year%20Project/frontend/src/UserProfile.jsx)
*   **Renders:** Initial setup fields.
*   **Props Received:**
    *   `onComplete` (function): Signals setup completion.
*   **State Managed:**
    *   `form` (object): Profile fields: `{ name: "", upiId: "", phone: "", avgAmount: 500 }`.
*   **Child Components Used:** None.

### 2.7. TransactionHistory Component
*   **File:** [`UserProfile.jsx`](file:///c:/Users/chait/Downloads/Final%20Year%20Project/frontend/src/UserProfile.jsx)
*   **Renders:** History table of manual user payments.
*   **Props Received:** None (directly uses `useProfile` storage handler).
*   **State Managed:** None.
*   **Child Components Used:** None.

---

## 3. Interactive Element Catalog

### 3.1. Profile Setup View
*   **Input Fields:**
    *   "Your Name": Text input (`form.name`).
    *   "Your UPI ID": Text input (`form.upiId`).
    *   "Phone Number": Tel input (`form.phone`).
    *   "Your Usual Transaction Amount (₹)": Number input (`form.avgAmount`).
*   **Button:**
    *   "Save Profile & Continue →": Validates inputs, saves configurations, and invokes `onComplete()`. Enabled only if Name and UPI ID are not empty.

### 3.2. Login Portal
*   **Input Fields:**
    *   "Username": Text input (`username`).
    *   "Password": Password input (`password`).
*   **Buttons:**
    *   "Sign In →": Submits form, validates against mock users, and calls `onLogin` callback.
    *   "👑 Admin" Quick Select: Populates fields with `admin` / `admin123`.
    *   "🔍 Analyst" Quick Select: Populates fields with `analyst` / `analyst123`.

### 3.3. Main Dashboard Header
*   **Buttons:**
    *   "Logout": Resets user session state.
    *   Tab Switchers: Switch views by calling `setTab(id)`. Identifiers:
        *   "⚡ Live Feed"
        *   "💳 Pay"
        *   "🧪 Test"
        *   "🤖 Models" (Admin only)
        *   "📈 Analytics"
        *   "📋 History"

### 3.4. Live Feed Tab
*   **Buttons (Filter Bar):**
    *   "ALL" (Admin only): Shows all transaction logs.
    *   "ALLOW" (Admin only): Filters to green allow flags.
    *   "CHALLENGE" (Available to all): Filters to warning challenges.
    *   "BLOCK" (Available to all): Filters to blocked alerts.
*   **Clickable List Rows:**
    *   Clicking a transaction row in the feed list populates the `selected` transaction state, opening the transaction detail modal.

### 3.5. Pay Tab

#### Phase A: payment Form
*   **Input Fields:**
    *   "Recipient UPI ID": Text input (`form.upiId`).
    *   "Recipient Name (optional)": Text input (`form.name`).
    *   "Amount (₹)": Number input (`form.amount`).
    *   "Note (optional)": Text input (`form.note`).
    *   "Hour": Number input (`form.hour`, min: 0, max: 23).
*   **Dropdown:**
    *   "Night?": Selection menu (`form.is_night`, values: 0/1).
*   **Button:**
    *   "🔍 Scan & Check Before Paying": Submits details, runs prediction, and progresses step to `"scanning"`. Enabled only if UPI ID and Amount are provided.

#### Phase B: Scan Result Pane
*   **Buttons (Actions map depending on Action Plan):**
    *   *If Allow:*
        *   "💸 Proceed to Pay": Calls `openRazorpay` with input amount.
        *   "Cancel": Resets form (`reset()`).
    *   *If Challenge:*
        *   "🧪 Send ₹1 Test First": Triggers `reset()`. *(Note: Does not call Razorpay with ₹1 in code; triggers a reset)*.
        *   "Proceed Anyway": Calls `openRazorpay` with input amount.
        *   "Cancel Payment": Resets form (`reset()`).
    *   *If Block:*
        *   "🛑 Cancel Payment": Resets form (`reset()`).
        *   "🔒 Secure My Account": Resets form (`reset()`).
        *   "📢 Report Fraud": Resets form (`reset()`).
        *   "Proceed at Own Risk": Calls `openRazorpay` with input amount.
    *   *System Toggle:*
        *   "📱 Show UPI QR Code" / "Hide QR Code": Displays Dynamic QR layout. Hidden if transaction is `BLOCK`ed.
        *   "← Start New Payment": Resets form and restarts payment flow.

### 3.6. Test Tab
*   **Input Fields:**
    *   "Amount (₹)": Number input (`form.amount`).
    *   "Hour (0-23)": Number input (`form.hour`).
*   **Dropdown:**
    *   "Night?": Selection menu (`form.is_night`, values: 0/1).
*   **Button:**
    *   "🔍 Analyze" (or "🔄 Analyzing..." when loading): Initiates call to `/predict` and loads progress spinner.

---

## 4. Popups, Modals, and Alerts

*   **Transient Alert Banner ("🚨 FRAUD BLOCKED"):**
    *   *Trigger:* Simulation loop encounters a transaction classified as `BLOCK`.
    *   *Behavior:* Renders in top-right corner; automatically unmounts after 4 seconds.
    *   *Displays:* Transaction ID, Amount, and the Risk Score.
*   **Transaction Details Modal:**
    *   *Trigger:* User clicks a transaction row in the Live Feed table.
    *   *Behavior:* Centered overlay covering background. Clicking outside or clicking "Close" resets the `selected` state to `null`.
    *   *Displays:* ID, Amount, Time, Risk Score, Decision, and (Admin only) the raw Fraud Probability.
*   **Razorpay Payment Widget:**
    *   *Trigger:* User clicks an action button containing "Proceed" (e.g., "💸 Proceed to Pay", "Proceed Anyway", "Proceed at Own Risk").
    *   *Behavior:* Opens the official external Razorpay payment gateway window in sandbox test mode.
    *   *Displays:* UPI Fraud Detection Demo description, amount, pre-populated mock credentials. Returns alert box indicating success and Payment ID on completion.
*   **Dynamic QR Risk Overlays:**
    *   *Trigger:* Displayed inside the QR segment if dynamic QR is active.
    *   *Displays:*
        *   If `ALLOW`: "✅ AI Verified — Safe to scan" (green theme).
        *   If `CHALLENGE`: "⚠️ Proceed with caution" (yellow theme).
        *   If `BLOCK`: "🚫 QR blocked — High risk transaction detected" (red theme; QR code generation is completely disabled).

---

## 5. Backend API Connections

### 5.1. Connectivity Check
*   **Function:** `useEffect` loop in Dashboard.
*   **Endpoint:** `GET /health` (timeout: 4000ms).
*   **Frequency:** Runs on mount and polls every 8 seconds.
*   **Usage:** Checks if model and scaler are loaded on backend. Updates `health` state. Sets `health.backend = false` on failure.

### 5.2. Metrics Extraction
*   **Function:** `useEffect` loop in Dashboard.
*   **Endpoint:** `GET /stats` (timeout: 4000ms).
*   **Frequency:** Runs once on mount.
*   **Usage:** Downloads accuracy, precision, recall, f1, roc-auc, and inference latency configurations for all three classifiers. Updates `modelStats` state.

### 5.3. Predict API
*   **Caller A: Background Simulator**
    *   *Frequency:* Every 1.8 seconds.
    *   *Data Sent:* Complete transaction features (simulated PCA floats V1-V28, amount log/z-score, is_high_amount indicator, random hour, is_night status).
    *   *Usage:* Updates transaction feed arrays, computes graphs, triggers alerts if `BLOCK`ed.
*   **Caller B: Parameter Tester**
    *   *Frequency:* On click of "Analyze".
    *   *Data Sent:* Standard feature dictionary containing custom amount, hour, and night properties, with V1-V28 populated by random mock floats between -2.0 and +2.0.
    *   *Usage:* Displays risk outputs and confidence indicators.
*   **Caller C: Pay Terminal**
    *   *Frequency:* On click of "Scan & Check".
    *   *Data Sent:* User payment amounts and times, with V1-V28 populated by random mock floats.
    *   *Usage:* Computes action plans, generates QR code options, and checks profile averages.
*   **Payload Schema (JSON):**
    ```json
    {
      "V1": float, "V2": float, ..., "V28": float,
      "amount_log": float,
      "amount_zscore": float,
      "is_high_amount": int (0/1),
      "hour": int (0-23),
      "is_night": int (0/1)
    }
    ```
*   **Response Schema (JSON):**
    ```json
    {
      "fraud_probability": float,
      "risk_score": float,
      "risk_level": "LOW" | "MEDIUM" | "HIGH",
      "action": "ALLOW" | "CHALLENGE" | "BLOCK"
    }
    ```
*   **Error Handling:** Displays browser alerts if API is down, catches connection timeouts, and sets degraded states in `result` fields.

---

## 6. State Management and Persistence

### 6.1. Component Hooks
*   `useState`: Governs temporary values like input texts, tabs, selection states, loading indicators, and temporary calculations.
*   `useEffect`: Manages background polling routines (8s health polling, 1.8s feed simulation, 1h stats snapping).

### 6.2. Local Storage Persistence
*   `localStorage.getItem("upi_profile")` / `setItem("upi_profile")`: Stores user details: `{ name, upiId, phone, avgAmount, setupDone }`. If missing, redirect to Setup profile.
*   `localStorage.getItem("upi_history")` / `setItem("upi_history")`: Caches the list of user-initiated transactions (capped at 100 entries).

### 6.3. User Heuristics Logic
*   **Average Deviation Checking (`getUserRisk`):**
    *   If history contains less than 3 payments, return standard baseline `{ deviation: 0, avg: 500, isNew: true }`.
    *   Else, compute average: `avg = sum(amounts) / count`.
    *   Compute deviation: `deviation = |amount - avg| / avg`.
    *   If `deviation > 2.0` (more than 2x the normal average), the system dynamically appends a reason code `"AMOUNT_DEVIATION"` to the list of risk warnings, which can escalate the UI response tier.

---

## 7. Simulated and Mock Behaviors

*   **Live Transaction Feed Simulator:**
    *   Operates inside a `setInterval` running every 1800ms.
    *   Calls `randomTxn()` to generate:
        *   `V1` to `V28`: Floats generated randomly between `-2.0` and `+2.0`.
        *   `amount`: Float between `100.0` and `8100.0`.
        *   `amount_log`: Calculated via `log1p(amount)`.
        *   `amount_zscore`: Calculated via `(amount - 88) / 250`.
        *   `is_high_amount`: `1` if amount > 4750 else `0`.
        *   `hour`: Random integer between 0 and 23.
        *   `is_night`: `1` if `hour < 6` or `hour >= 22` else `0`.
    *   Posts this to `/predict`. On response, creates feed entry:
        ```javascript
        {
          id: "TXN" + random_5_digit_number,
          amount: amount,
          time: locale_time_string,
          hour: hour,
          prob: fraud_probability,
          action: action,
          risk: risk_level,
          score: risk_score
        }
        ```
*   **Tester & Payment Form PCA Mocking:**
    *   Since user inputs do not contain PCA dimensions `V1` to `V28`, the frontend dynamically populates these keys with mock floats between `-2.0` and `+2.0` during submissions to satisfy the API schema.
*   **Mock Verification Progress Bars:**
    *   When checking transaction data inside the Tester or Pay tabs, a `setInterval` increments a progress bar from 0 to 100. Checkpoints (checking velocity, running XGBoost, calculating SHAP) light up based on progress triggers (`>15`, `>35`, `>55`, etc.) to simulate deep AI scanning.

---

## 8. Styling and UI Layout Notes

*   **Layout Wrapper:** Fixed maximum width container (`1126px`), centered in page with side borders.
*   **Color Theme:** Sleek dark navy (`#0a0f1e` page background) with dark slate glass cards (`#1e293b` with `#334155` border).
*   **Colors System:**
    *   **ALLOW / LOW:** `#00C49F` (Green)
    *   **CHALLENGE / MEDIUM:** `#FFBB28` (Yellow/Orange)
    *   **BLOCK / HIGH:** `#FF4444` (Red)
*   **Visual Elements:**
    *   Recharts containers (styled tooltips, thin grid lines).
    *   Dynamic SVG rendering for QR code, overlayed with caution frames.
    *   Stats KPI cards at the top displaying delta tags (e.g., `↑ +1 this hour`).
