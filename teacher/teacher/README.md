# 🎓 Teacher — Local RAG Study Assistant

A fully local RAG (Retrieval-Augmented Generation) application powered by **Ollama** and **ChromaDB**. Dump your notes, PDFs, YouTube videos, and web articles into subjects, then chat with your material.

---

## ✨ Features

| Feature | Details |
|---|---|
| 📁 **Multi-format ingestion** | PDF, TXT, MD, YouTube transcripts, Web URLs |
| 🧠 **Local LLM** | Ollama — any model you have pulled |
| 🗂 **Subjects** | Organize resources into subjects (collections) |
| 💬 **Dual chat mode** | Per-subject chat OR global chat across all subjects |
| ✍️ **Custom prompts** | Per-subject system prompts + per-session overrides |
| ⚙️ **Live settings** | Change model, chunk size, top-K without restarting |
| 🐳 **Docker ready** | Full Docker Compose for one-command deployment |

---

## 🚀 Quick Start (Local Dev)

### 1. Prerequisites

```bash
# Python 3.11+
python3 --version

# Node.js 18+
node --version

# Ollama — https://ollama.com
ollama --version
```

### 2. Pull Ollama models

```bash
# Chat model (pick one)
ollama pull llama3.2       # recommended
ollama pull mistral
ollama pull gemma3

# Embedding model (required)
ollama pull nomic-embed-text
```

### 3. Start the app

**Option A — tmux (one command):**
```bash
./dev.sh
```

**Option B — two terminals:**
```bash
# Terminal 1
./start_backend.sh

# Terminal 2
./start_frontend.sh
```

Then open **http://localhost:3000**

---

## 🐳 Docker Compose

```bash
docker compose up --build
```

- Frontend: http://localhost:3000  
- Backend API docs: http://localhost:8000/docs  

> **Note:** Ollama must be running on your host machine. The backend connects to `host.docker.internal:11434` by default.

---

## 📖 Usage Guide

### Creating a Subject
1. Click **+ New** in the sidebar
2. Enter a name, optional description
3. Optionally set a **custom system prompt** (e.g. *"You are a concise tutor. Always use bullet points."*)

### Adding Resources
Navigate to a subject → **Resources tab**:
- **Files:** Drop `.pdf`, `.txt`, or `.md` files into the upload zone
- **YouTube:** Paste a YouTube URL — the transcript is fetched and indexed
- **Web:** Paste any article URL — the page content is scraped and indexed

### Chatting
- **Subject Chat:** Navigate to a subject → **Chat tab** — answers draw only from that subject's resources
- **Global Chat:** Click **Global Chat** in the sidebar — answers draw from all subjects combined
- **Prompt Override:** Click the ✨ **Prompt** button in the chat header to override the system prompt for that session

### Settings
- **Ollama Base URL:** Change if Ollama runs on a different host/port
- **Chat Model:** Click **Load** to fetch available models from Ollama, then select
- **Embedding Model:** Must be pulled in Ollama (`ollama pull nomic-embed-text`)
- **Chunk Size / Overlap:** Tune how documents are split before embedding
- **Top K:** How many chunks are retrieved per query

---

## 🏗 Architecture

```
teacher/
├── backend/                  # FastAPI
│   ├── main.py               # App entry + CORS
│   ├── models.py             # Pydantic schemas
│   ├── store.py              # JSON data store (subjects/resources)
│   ├── settings_store.py     # Persistent settings
│   ├── routers/
│   │   ├── subjects.py       # CRUD for subjects
│   │   ├── resources.py      # File upload + URL ingestion
│   │   ├── chat.py           # SSE streaming chat
│   │   └── settings.py       # Settings CRUD + model list
│   └── services/
│       ├── ollama_service.py  # Embeddings + streaming LLM
│       ├── chroma_service.py  # Vector store (ChromaDB)
│       ├── rag_service.py     # RAG pipeline
│       └── ingestion/
│           ├── ingestor.py    # Chunk + embed orchestrator
│           ├── pdf.py         # PDF → text
│           ├── text.py        # TXT/MD → text
│           ├── youtube.py     # YouTube transcript
│           └── web.py         # Web scraper
│
└── frontend/                 # React + TypeScript
    └── src/
        ├── api/client.ts     # Axios + SSE streaming
        ├── components/
        │   ├── layout/Sidebar.tsx
        │   └── ui/           # ChatInterface, ResourcePanel, etc.
        └── pages/            # SubjectPage, GlobalChatPage, SettingsPage
```

---

## 🔧 Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot reach Ollama` | Ensure `ollama serve` is running |
| `Embedding failed` | Run `ollama pull nomic-embed-text` |
| `No transcript found` | Video may have disabled captions |
| `File appears empty` | PDF may be image-only (no OCR support yet) |
| Backend `500` on URL | Site may block scrapers — try copy-pasting as `.txt` |

---

## 🗺 Roadmap Ideas

- [ ] OCR for scanned PDFs (Tesseract)
- [ ] Image support in resources
- [ ] Export chat as markdown
- [ ] Re-index resources after chunk settings change
- [ ] Multi-user with auth
