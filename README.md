# AI-Powered Resume–Job Description Matcher Using Semantic Similarity

An end-to-end full-stack AI application that compares candidate resumes against job descriptions using Natural Language Processing (NLP), Sentence Transformers embeddings, hybrid skill extraction, ATS compatibility auditing, and explainable weighted similarity scoring.

---

## 🌟 Key Features

1. **Semantic Resume Matching**:
   - Computes dense vector embeddings using `all-MiniLM-L6-v2` (Sentence Transformers).
   - Generates document-level and section-level cosine similarity using normalized dot products.
   - Evaluates responsibility alignment pairs between resume achievements and job duties.

2. **Hybrid Skill Extraction & Concept Mapping**:
   - Comprehensive taxonomy covering Programming, Frontend, Backend, Databases, Cloud, AI/ML, and DevOps.
   - Recognizes conceptual equivalents (e.g. *Relational Database* $\leftrightarrow$ *MySQL/PostgreSQL*, *Cloud Computing* $\leftrightarrow$ *AWS/GCP/Azure*).
   - Segregates **Matching Skills**, **Missing Skills (Gaps)** with ethical improvement guidance, and **Additional Skills**.

3. **Configurable Weighted Scoring Engine**:
   - **Skill Match (40%)**: Weighted higher for required vs preferred qualifications.
   - **Experience Match (25%)**: Compares required vs detected career timeline.
   - **Responsibility Match (20%)**: Semantic similarity across discrete responsibility bullet points.
   - **Education Match (10%)**: Degree hierarchy and field of study evaluation.
   - **Certification Relevance (5%)**: Certifications detected vs JD prerequisites.
   - Score Classifications: *Excellent Match (90–100%)*, *Strong Match (75–89%)*, *Moderate Match (60–74%)*, *Weak Match (40–59%)*, *Poor Match (0–39%)*.

4. **Explainable AI Reasoning**:
   - Detailed *"Why this score?"* transparent breakdown of positive alignments and detected gaps.
   - Actionable, ethical suggestions to optimize resume phrasing without fabricating claims.

5. **ATS Compatibility Audit**:
   - Evaluates standard section header structure, contact information completeness, keyword density, and text length heuristics.

6. **Multi-Job Recommendation & Ranking**:
   - Compare a single resume across multiple job descriptions simultaneously.
   - Automatically ranks roles and highlights the `#1 Best Match`.

7. **Exportable PDF Reports**:
   - Generates clean, downloadable PDF summary reports via ReportLab.

8. **Privacy-First Architecture**:
   - Temporary uploaded files are automatically deleted after text extraction.
   - Client-side and server-side PII masking for names, emails, phone numbers, and LinkedIn URLs.

---

## 🏗️ Architecture & Technology Stack

```mermaid
graph TD
    UserClient[React + Vite + TypeScript Frontend\nPort: 8081] -->|REST API Requests| FastAPIServer[FastAPI Backend\nPort: 8000]
    FastAPIServer --> DocParser[PyMuPDF / python-docx / TXT]
    DocParser --> NLPPipeline[NLP & Section Extractor]
    NLPPipeline --> SkillTaxonomy[Hybrid Skill Taxonomy]
    NLPPipeline --> PIIMasker[PII Masker]
    NLPPipeline --> STEmbedder[SentenceTransformer all-MiniLM-L6-v2]
    STEmbedder --> ScoringEngine[Weighted Scoring & Cosine Similarity]
    ScoringEngine --> ATSAudit[ATS Audit Service]
    ScoringEngine --> PDFReport[ReportLab PDF Engine]
    ScoringEngine --> DB[(MySQL / SQLite Fallback)]
```

### Frontend
- **Framework**: React 18 with TypeScript & Vite
- **Styling**: Vanilla CSS Cyber-Professional Design System (Dark/Glassmorphism)
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend
- **Framework**: FastAPI & Uvicorn
- **NLP / Embeddings**: `sentence-transformers`, `torch`, `scikit-learn`, `nltk`
- **Parsers**: PyMuPDF (`fitz`), `python-docx`
- **Database ORM**: SQLAlchemy 2.0 (`pymysql` for MySQL with SQLite fallback)
- **Report Generation**: ReportLab
- **Data Validation**: Pydantic v2 & Pydantic-Settings

---

## 📁 Project Structure

```
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes.py           # REST endpoints
│   │   ├── config/
│   │   │   └── settings.py         # Configuration & env parser
│   │   ├── database/
│   │   │   └── session.py          # SQLAlchemy session & initialization
│   │   ├── embeddings/
│   │   │   └── embedder.py         # Singleton SentenceTransformer engine
│   │   ├── models/
│   │   │   └── db_models.py        # Database models
│   │   ├── nlp/
│   │   │   ├── education_extractor.py
│   │   │   ├── experience_extractor.py
│   │   │   ├── pii_masker.py
│   │   │   ├── section_extractor.py
│   │   │   ├── skill_extractor.py
│   │   │   └── taxonomy.py
│   │   ├── parsers/
│   │   │   └── document_parser.py  # PDF/DOCX/TXT parsers
│   │   ├── schemas/
│   │   │   └── schemas.py          # Pydantic schemas
│   │   ├── services/
│   │   │   ├── ats.py              # ATS evaluation
│   │   │   ├── matcher.py          # Core AI matching engine
│   │   │   └── pdf_generator.py    # ReportLab PDF exporter
│   │   └── main.py                 # FastAPI application root
│   ├── tests/                      # Pytest test suite (14 tests)
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/             # Reusable UI components
│   │   ├── pages/                  # Landing, Matcher, Dashboard, Compare, History, Settings
│   │   ├── services/               # Axios API client
│   │   ├── styles/                 # Custom design system CSS
│   │   ├── types/                  # TypeScript definitions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── database/
│   └── schema.sql                  # MySQL Schema
├── sample_data/
│   ├── resumes/                    # Java, Python, Frontend, Data Science (TXT, PDF, DOCX)
│   └── job_descriptions/           # Matching JDs
├── README.md
└── .env.example
```

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.10+** (Tested on Python 3.13)
- **Node.js 18+** & **npm**
- *(Optional)* **MySQL 8.0+** (Defaults to zero-setup SQLite fallback)

---

### 1. Backend Setup

1. Open a terminal in the project root:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **Linux / macOS**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. *(Optional)* Configure MySQL Database in `.env`:
   ```ini
   DATABASE_URL=mysql+pymysql://username:password@localhost:3306/resume_matcher
   ```
   *(If MySQL is not installed, the app automatically defaults to SQLite: `sqlite:///./matcher.db`)*

5. Start the FastAPI server:
   ```bash
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   - **Backend API**: `http://127.0.0.1:8000`
   - **Interactive API Docs (Swagger UI)**: `http://127.0.0.1:8000/docs`

---

### 2. Frontend Setup

1. Open a new terminal in the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Install npm dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   - **Frontend UI**: `http://localhost:8081`

---

## 🧪 Running Tests

Run the complete test suite (14 unit & integration tests) covering document parsing, NLP extraction, cosine embeddings, score calculation, ATS auditing, and REST endpoints:

```powershell
.\backend\venv\Scripts\pytest -o pythonpath=backend -v backend/tests
```

---

## 📄 REST API Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health probe & DB connectivity status |
| `GET` | `/api/samples` | Pre-loaded sample resumes & job descriptions |
| `POST` | `/api/resume/upload` | Parse uploaded resume (PDF/DOCX/TXT) |
| `POST` | `/api/job-description/analyze` | Parse job description requirements |
| `POST` | `/api/match/analyze` | Perform full AI match scoring & analysis |
| `POST` | `/api/jobs/compare` | Compare single resume across multiple JDs |
| `GET` | `/api/history` | Retrieve past analysis history |
| `GET` | `/api/match/{id}` | Retrieve specific match result |
| `DELETE` | `/api/history/{id}` | Delete historical match record |
| `POST` | `/api/export-pdf` | Download formatted PDF match report |

---

## 🔒 Privacy & Ethical AI Guarantees

- **No Permanent File Storage**: Temporary files uploaded for parsing are unlinked immediately after text extraction.
- **PII Scrubbing**: Contact details (emails, phone numbers, addresses, social handles) are masked before vector embedding so personal attributes never bias matching scores.
- **No Discrimination**: Demographic and personal attributes (gender, age, race, religion, etc.) are excluded from scoring models.
- **Ethical Recommendations**: Skill gaps are identified transparently with reminders to only include genuine competencies.

---

## 📜 License
MIT License. Built with ❤️ for pairing top talent with their dream careers.
"# Resume_vs_Job_Description_Matcher" 
