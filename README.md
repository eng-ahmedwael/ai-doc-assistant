# AI Document Intelligence Platform

A premium, production-ready AI-powered document intelligence platform built with Next.js 16, TypeScript, Tailwind CSS, and FastAPI. Upload, analyze, and compare documents with advanced AI capabilities featuring a stunning glassmorphic UI with neural network animations.

## 🎯 Features

- **Premium UI/UX** - Glassmorphic design with neural network background animation
- **Document Upload** - Drag-and-drop PDF upload with progress tracking (max 50MB)
- **AI Analysis** - Advanced document analysis using Claude and LangChain RAG
- **Risk Detection** - Automatic identification of risky clauses and potential issues
- **Smart Comparison** - Compare multiple documents side-by-side with intelligent insights
- **Interactive Chat** - Ask questions about your documents and get instant answers with source references
- **Real-time Processing** - Live updates with streaming responses
- **Multi-language Support** - Arabic, English, and other languages supported via embeddings

## 🏗️ Architecture

```
Frontend (Next.js 16)
├── Pages: Home, Documents, Viewer, Analysis, Compare
├── Components: Upload, Chat, PDFViewer, RiskBadge
├── Styling: Tailwind CSS v4 + Framer Motion
└── API Communication: Axios

Backend (FastAPI)
├── PDF Processing: PyMuPDF
├── Vector DB: ChromaDB with Embeddings
├── LLM Chain: LangChain + Anthropic Claude
├── Endpoints: Documents, Chat, Analysis, Comparison
└── Schema Validation: Pydantic
```

## 🚀 Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript 5** - Type-safe development
- **Tailwind CSS v4** - Utility-first styling with theme variables
- **Framer Motion** - Smooth animations and interactions
- **shadcn/ui** - Unstyled, accessible components
- **Lucide React** - Beautiful SVG icons
- **Axios** - Promise-based HTTP client
- **PDF.js** - PDF rendering and display

### Backend
- **FastAPI 0.115** - Modern async Python framework
- **Uvicorn** - ASGI server
- **LangChain 0.3** - LLM orchestration and RAG
- **Anthropic Claude** - Advanced AI model
- **PyMuPDF 1.24** - PDF processing
- **ChromaDB 0.5** - Vector database
- **Sentence Transformers 3.2** - Multi-lingual embeddings
- **Pydantic 2.9** - Data validation

## 📁 Project Structure

```
ai-doc-assistant/
├── app/                          # Next.js pages
│   ├── layout.tsx               # Root layout with globals
│   ├── page.tsx                 # Home landing page
│   ├── documents/page.tsx       # Document management dashboard
│   ├── viewer/[id]/page.tsx     # PDF viewer with chat sidebar
│   ├── analysis/page.tsx        # Risk analysis & summary dashboard
│   └── compare/page.tsx         # Document comparison interface
│
├── components/                   # React components
│   ├── Button.tsx               # Reusable button with variants
│   ├── Card.tsx                 # Glassmorphic card component
│   ├── Chat.tsx                 # Chat interface with streaming
│   ├── DocumentUpload.tsx       # Drag-drop upload handler
│   ├── Header.tsx               # Navigation header
│   ├── NeuralBackground.tsx     # Animated background
│   ├── PDFViewer.tsx            # PDF rendering & navigation
│   └── RiskBadge.tsx            # Risk level indicator
│
├── hooks/                        # Custom React hooks
│   └── index.ts                 # useDocuments, useChat, etc.
│
├── lib/                          # Utilities
│   ├── api.ts                   # Axios API client
│   └── (utilities)
│
├── types/                        # TypeScript types
│   └── index.ts                 # API schemas & types
│
├── utils/                        # Helper functions
│   └── helpers.ts               # Formatting, validation
│
├── styles/                       # Global styles
│   └── globals.css              # Tailwind imports & themes
│
├── app-backend/                  # FastAPI backend
│   ├── main.py                  # Application entry point
│   ├── config.py                # Configuration & env vars
│   ├── api/
│   │   ├── routes_documents.py  # Upload/list/delete endpoints
│   │   ├── routes_chat.py       # Chat/Q&A endpoints
│   │   ├── routes_analysis.py   # Summary & risk analysis
│   │   └── routes_compare.py    # Document comparison
│   ├── schemas/                 # Pydantic models
│   ├── core/                    # AI/ML logic
│   ├── services/                # Business logic
│   └── utils/                   # Helper functions
│
├── public/                       # Static assets
├── .env.local                   # Environment variables
├── tsconfig.json                # TypeScript config
├── tailwind.config.js           # Tailwind theme
├── postcss.config.js            # PostCSS plugins
├── next.config.ts               # Next.js config
├── package.json                 # Frontend dependencies
├── requirements.txt             # Backend dependencies
└── README.md                    # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+
- npm/yarn or pip

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Create environment variables:
```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

3. Start development server:
```bash
npm run dev
```

Frontend available at `http://localhost:3000`

### Backend Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt --system
```

2. Start FastAPI server:
```bash
python -m uvicorn app-backend.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend API docs at `http://localhost:8000/docs`

## 📡 API Endpoints

### Documents
- `POST /documents/upload` - Upload PDF
- `GET /documents/` - List all documents
- `GET /documents/{doc_id}` - Get document details
- `DELETE /documents/{doc_id}` - Delete document

### Chat & Q&A
- `POST /chat/ask` - Ask questions about documents (RAG)

### Analysis
- `POST /analysis/summary/{doc_id}` - Document summary
- `POST /analysis/risky-clauses/{doc_id}` - Detect risky clauses

### Comparison
- `POST /compare` - Compare two documents

## 🎨 Design System

### Color Palette
- **Primary**: Deep Ocean Blue (#0F172A)
- **Secondary**: Bright Azure (#3B82F6)
- **Accent**: Purple (#A855F7)
- **Success**: Emerald (#10B981)
- **Warning**: Amber (#F59E0B)
- **Danger**: Red (#EF4444)

### Components
- Glassmorphism cards with backdrop blur
- Smooth Framer Motion transitions
- Responsive grid layouts
- Accessible keyboard navigation

## 🏗️ Building for Production

### Frontend
```bash
npm run build      # Build Next.js
npm start          # Start production server
```

### Backend
```bash
python -m uvicorn app-backend.main:app --host 0.0.0.0 --port 8000
```

## 📊 Development Commands

```bash
# Frontend
npm run dev        # Dev server with HMR
npm run build      # Production build
npm run start      # Start production
npm run lint       # ESLint check
npm run type-check # TypeScript check

# Backend
python -m uvicorn app-backend.main:app --reload  # Dev server
python -m pytest tests/  # Run tests
```

## ✨ Features in Detail

### Document Upload
- Drag-and-drop interface
- Click to browse
- 50MB limit
- Progress tracking
- Error recovery

### PDF Viewer
- Split-screen with chat
- Page navigation
- Text selection
- Real-time context
- Metadata display

### Risk Analysis
- Automated detection
- 3-level severity (High/Medium/Low)
- Detailed descriptions
- Action recommendations

### Document Comparison
- Side-by-side view
- Difference highlighting
- Risk comparison
- Similar clause detection

## 🔒 Security

- CORS configuration
- Input validation
- SQL injection prevention
- XSS protection
- Secure file handling
- Environment variables for secrets

## 📈 Performance

- Code splitting & lazy loading
- API response caching
- Efficient PDF rendering
- GPU-accelerated animations
- Optimized bundle size

## 🌐 Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📝 License

ISC License - see LICENSE file

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

## 🗺️ Roadmap

- [ ] User authentication & profiles
- [ ] Document sharing & collaboration
- [ ] Advanced search & filtering
- [ ] Export to PDF/Excel
- [ ] Batch processing
- [ ] API rate limiting
- [ ] Analytics dashboard
- [ ] Mobile app version

---

**Built with ❤️ using Next.js, FastAPI, and AI**
