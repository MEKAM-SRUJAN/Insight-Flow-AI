# InsightFlow AI 🚀

An AI-powered analytics platform built with the **MERN Stack** + **Python FastAPI** microservice.

## ✨ Features
- 📂 Upload CSV/Excel datasets
- 🤖 AI-powered chat with your data (Google Gemini)
- 📊 Interactive charts and dashboards (Chart.js)
- 🔐 JWT Authentication with role-based access
- 🐍 Python (Pandas) microservice for data analysis

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), Tailwind CSS, Chart.js, Framer Motion |
| Backend | Node.js, Express.js, MongoDB, Mongoose, JWT |
| AI | Google Gemini API |
| Analytics | Python, FastAPI, Pandas, NumPy |

## 🚀 Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/MEKAM-SRUJAN/InsightFlowAI.git
cd InsightFlowAI
```

### 2. Setup Backend
```bash
cd server
cp .env.example .env   # Add your keys
npm install
node index.js
```

### 3. Setup Python Service
```bash
cd python-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --port 8000 --reload
```

### 4. Setup Frontend
```bash
cd client
npm install
npm run dev
```

## 🔑 Environment Variables

### server/.env
```
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
PYTHON_SERVICE_URL=http://localhost:8000
```

## 📁 Project Structure
```
InsightFlowAI/
├── client/          # React frontend
├── server/          # Node.js backend
└── python-service/  # FastAPI analytics microservice
```

## 👨‍💻 Author
**Srujan Mekam** — [GitHub](https://github.com/MEKAM-SRUJAN)
