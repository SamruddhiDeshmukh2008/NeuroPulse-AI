# 🧠 NeuroPulse AI — Intelligent Mental Health Screening & Cognitive Wellness Platform

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.1.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4.1-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![FastAPI](https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Scikit-Learn](https://img.shields.io/badge/scikit--learn-94.7%25_Accuracy-F7931E?logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![Groq](https://img.shields.io/badge/Groq-Llama_3.1-F55036?logo=groq&logoColor=white)](https://groq.com/)

> **NeuroPulse AI** is a full-stack psychiatric screening aid and emotional wellness platform. It leverages machine learning pipelines (TF-IDF + Logistic Regression, Isolation Forest) and high-speed LLM reasoning (Groq Llama 3.1) to screen written journal entries for early indicators of depression and anxiety, identify cognitive distortions, analyze daily sleep/activity habits, and provide evidence-based grounding techniques.

---

## 🌟 Key Features

### 1. 📝 AI Journal & Screening Engine
- **Early Indicator Detection**: Evaluates unstructured written text using a trained Scikit-Learn pipeline to output categorized risk levels (`Low`, `Medium`, `High`) with a confidence score.
- **Voice-to-Text Dictation**: Integrated Web Speech API enables hands-free spoken journaling with live real-time transcription.
- **Daily Reflection Prompts**: 1-click curated cognitive prompts to unburden thoughts and inspire introspection.

### 2. ⚡ Cognitive Distortions & Emotional Dimensions (Groq LLM)
- **Cognitive Trap Identification**: Flags patterns like *Catastrophizing*, *Overgeneralization*, and *"Should" Statements*.
- **Compassionate Cognitive Reframing**: Delivers targeted reframing exercises to challenge negative automatic thoughts.
- **Emotional Dimensions Spectrum**: Visual breakdowns of **Anxiety %**, **Stress %**, **Sadness %**, and **Resilience %**.
- **Empathetic Reflections & Micro-Steps**: Tailored compassionate summaries and actionable recovery habits.

### 3. 🌊 The Calm Zone (Somatic Regulation)
- **Interactive Box Breathing Visualizer**: 4-4-4-4 cyclic regulation technique (Inhale 4s ➔ Hold 4s ➔ Exhale 4s ➔ Hold 4s) with expanding ambient glow and breath cycle counters.
- **5-4-3-2-1 Sensory Grounding Checklist**: Step-by-step interactive somatic tool to break dissociative or panic spirals.
- **Cognitive Reframe Generator**: Shuffle-ready daily affirmations.
- **Ambient Audio & Guided Meditation**: Locally synthesized piano-like tones, rainfall, and birdsong, with relaxation, mindfulness, and stress-relief sessions.
- **Mindfulness Games**: A memory-matching game and a solvable sliding-tile puzzle.

### 4. 🌱 Daily Growth, Rewards & Planner
- **Daily Tasks**: Category-aware activities rotate by date and award points once per task per day.
- **Consistency & Leaderboard**: Persisted points, consecutive-day streaks, weekly rankings, and a seven-day completion chart.
- **Weekly Progress Report**: Summarizes the user’s actual logs and completed tasks, compares available wellness averages, and suggests next steps.
- **Personalized Routine**: Registration collects a user category; users can set waking/bedtime hours and a personal goal to shape their daily plan.

### 5. 🤖 PulseBot AI Companion
- **Persistent Floating Copilot**: Readily accessible across all pages for conversational emotional check-ins.
- **CBT-Informed Reflexivity**: Validates user experiences without judgment and provides calming prompts.
- **Safety Protocol**: Immediately surfaces verified crisis helplines (AASRA, Vandrevala Foundation) if acute distress is detected.

### 6. 📉 Behavioral Anomaly Detection & Trends
- **IsolationForest Model**: Analyzes daily sleep hours, steps, and screen time against individual baselines to flag unusual behavioral anomalies.
- **14-Day Recharts Analytics**: Interactive multi-metric visualization of sleep, physical activity, and screen exposure.
- **AI Habit Intelligence**: Groq detects lifestyle correlations (e.g., how late-night screen spikes impact daytime mood).

### 7. 🔒 Privacy-First & Role Architecture
- **Complete Data Sovereignty**: One-click JSON data export and permanent data wipe options.
- **Role-Protected Admin Portal**: Real-time aggregate screening statistics, distribution charts, and ML pipeline metrics.
- **Dark/Light Mode**: Smooth theme toggling with remembered user preference.

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[React 18 + Vite Frontend] -->|REST / secure cookie session| B[Node.js Express Backend :5000]
    B -->|Predict Text / Anomaly| C[FastAPI ML Service :8000]
    C -->|Inference| D[text_model.pkl & anomaly_model.pkl]
    B -->|Reasoning & Reframes| E[Groq Cloud API Llama-3.1-8b]
    B -->|Persistence| F[(JSON file storage)]
```

---

## 🔬 Model Performance & Specifications

| Model | Architecture | Task | Metrics |
|---|---|---|---|
| **Text Screening** | TF-IDF (10k n-grams) + Logistic Regression ($C=0.5$) | Binary distress classification & risk scoring | **94.7% Accuracy**, **1.00 Recall**, **94.4% ROC-AUC** |
| **Behaviour Anomaly** | Isolation Forest ($n=200$, contamination=0.1) | Deviations in sleep, steps, and screen time | **94.6% Detection Rate**, 1.3% False Alarm |
| **Cognitive Analysis** | Groq Llama 3.1 Instant | Distortion extraction & empathetic reframing | Sub-second latency (~800 tok/sec) |

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Python](https://www.python.org/) (v3.10+)

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/SamruddhiDeshmukh2008/NeuroPulse-AI.git
cd NeuroPulse-AI
```

---

### Step 2: Configure Environment Variables

Create a `.env` file in the project root:
```env
VITE_API_URL=http://localhost:5000
VITE_USE_MOCK=false
GROQ_API_KEY=your_groq_api_key_here
```

Create a `.env` file in the `server/` directory:
```env
PORT=5000
SESSION_SECRET=replace_with_a_random_secret
ML_SERVICE_URL=http://127.0.0.1:8000
GROQ_API_KEY=your_groq_api_key_here
```

Use a unique random session secret outside local development. The Groq key is optional; without it, the backend uses its local text-based wellness fallback.
Authentication uses an HttpOnly cookie-backed server session; the browser does not store a bearer token.

---

### Step 3: Install Dependencies

```bash
# Frontend
npm install

# Backend API
cd server
npm install
cd ..

# Python ML Service
pip install -r ml_service/requirements.txt
```

---

### Step 4: Launch the Platform

Open 3 terminal windows or tabs:

**Terminal 1 — Machine Learning Service:**
```bash
python -m uvicorn ml_service.main:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — Express Backend:**
```bash
node server/index.js
```

**Terminal 3 — Vite Frontend:**
```bash
npm.cmd run dev
```

Visit **`http://localhost:5173/`** in your browser.

---

## ☁️ Render Free Preview

The repository includes a Render Blueprint in `render.yaml` for the static frontend, Express API, and FastAPI model service.

1. Push the repository to GitHub.
2. In Render, choose **New → Blueprint**, select this repository, and apply `render.yaml`.
3. Enter an administrator email and a unique password of at least 12 characters when prompted. Render generates `SESSION_SECRET`; do not commit secrets.
4. Ensure the API service's `FRONTEND_URL` exactly matches the frontend's `onrender.com` URL, with no trailing slash. Render may append a suffix to service URLs.
5. Wait for all three services to finish deploying. Check `/health` on both the API and ML service. Add `GROQ_API_KEY` to the API service in Render if you want Groq-powered responses.

This is a **preview**, not durable production hosting. The free API and ML services can sleep and have cold starts. The API stores data in a JSON file on Render's ephemeral filesystem, and sessions are held in memory, so accounts, journal analyses, logs, task progress, and sign-ins can be lost when the service restarts, spins down, or redeploys. Use persistent storage and a persistent session store before relying on it for real users or sensitive records.

The seeded demo accounts are for local development only. Render creates the admin account from the prompted `ADMIN_EMAIL` and `ADMIN_PASSWORD` values. The admin dashboard also has an optional sample-data form that adds synthetic logs, screenings, and task rewards only to the signed-in admin account; it refuses to seed an account that already has wellness records.

---

## 🔑 Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Standard User** | `demo@neuropulse.com` | `Demo@1234` (local development only) |
| **Administrator** | `admin@neuropulse.com` | `Admin@1234` (local development only) |

---

## 📁 Repository Structure

```
NeuroPulse-AI/
├── .env.example              # Sample environment template
├── .gitignore                # Git ignore rules for node, python, keys
├── index.html                # HTML entrypoint
├── package.json              # Frontend dependencies
├── tailwind.config.js        # Design tokens & color system
├── vite.config.js            # Vite configuration
│
├── ml_service/               # Python FastAPI Microservice
│   ├── main.py               # ML API endpoints & inference logic
│   └── model_artifacts/      # Serialized scikit-learn artifacts
│       ├── text_model.pkl    # TF-IDF + Logistic Regression pipeline
│       ├── anomaly_model.pkl # Isolation Forest model
│       ├── config.json       # Feature columns & thresholds
│       └── metrics.json      # Evaluation metrics
│
├── server/                   # Express Backend
│   ├── index.js              # REST API & route handlers
│   ├── groq.js               # Groq LLM cognitive analysis & chat
│   ├── db.js                 # JSON file storage layer
│   └── package.json          # Backend dependencies
│
└── src/                      # React Frontend Source
    ├── api/                  # Axios client & mock switch
    ├── components/           # Reusable UI & PulseBot widget
    ├── context/              # Auth & Theme state providers
    ├── pages/                # App views (Screening, Calm Zone, Trends)
    ├── routes/               # Protected route definitions
    └── utils/                # Input validators & formatters
```

---

## 🛡️ Privacy & Ethics

NeuroPulse AI is designed with strict adherence to data sovereignty:
- Journal entries and logs are stored locally by default with full user consent toggles.
- Users can instantly download all stored records or execute a complete, irreversible data wipe.
- The platform incorporates crisis resources and hotlines on high-distress screenings.

---

## 👩‍💻 Author & Acknowledgements

Developed by **Samruddhi Deshmukh** as a Final Year Project exploring multimodal machine learning and real-time LLM integration for accessible mental health screening.
