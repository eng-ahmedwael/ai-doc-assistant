# Deployment Guide - AI Document Intelligence Platform

## Quick Start

### Prerequisites
- Node.js 18+ installed
- Python 3.10+ installed
- Git installed

### Local Development (5 minutes)

**Terminal 1 - Frontend:**
```bash
cd /vercel/share/v0-project
npm install
npm run dev
```
Frontend running on: `http://localhost:3000`

**Terminal 2 - Backend:**
```bash
cd /vercel/share/v0-project
pip install -r requirements.txt --system
python -m uvicorn app-backend.main:app --port 8000 --reload
```
Backend running on: `http://localhost:8000`
API Docs: `http://localhost:8000/docs`

---

## Production Deployment

### Frontend - Deploy to Vercel

```bash
# Login to Vercel
vercel login

# Deploy
vercel --prod

# Or use GitHub integration for automatic deployments
```

### Frontend - Deploy to Netlify

```bash
npm run build

# Upload the 'dist' folder to Netlify
netlify deploy --prod --dir=.next
```

### Backend - Deploy to Railway

```bash
# Connect GitHub repository
# Railway will auto-detect FastAPI app

# Or deploy manually:
railway up
```

### Backend - Deploy to Heroku

```bash
# Create Procfile
echo "web: uvicorn app-backend.main:app --host 0.0.0.0 --port \$PORT" > Procfile

# Deploy
heroku login
git push heroku main
```

---

## Environment Configuration

### Frontend (.env.local)
```env
# Production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Backend (.env)
```env
# Claude API
ANTHROPIC_API_KEY=sk-ant-...

# Database
VECTORDB_PATH=./storage/vectordb

# Server
API_HOST=0.0.0.0
API_PORT=8000
API_DEBUG=false

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

---

## Database Setup

### ChromaDB (Default - Local)
Automatically initializes at `./storage/vectordb`

### Production with Persistent Storage

For cloud deployment, configure persistent storage:

```python
# app-backend/config.py
VECTORDB_PATH = os.getenv("VECTORDB_PATH", "/persistent/storage/vectordb")
```

---

## Performance Optimization

### Frontend
```bash
# Production build
npm run build

# Analyze bundle
npm install --save-dev webpack-bundle-analyzer
npx next-bundle-analyzer

# Output in .next folder ready for CDN
```

### Backend
```bash
# Use production-grade server
pip install gunicorn

# Run with Gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app-backend.main:app
```

---

## Security Checklist

- [ ] Set `NEXT_PUBLIC_*` variables are not sensitive
- [ ] Backend `.env` file is in `.gitignore`
- [ ] CORS origins are restricted
- [ ] API rate limiting is enabled
- [ ] Input validation is enforced
- [ ] HTTPS is enabled on production
- [ ] Database backups are scheduled
- [ ] Error logging is configured
- [ ] API keys are rotated regularly

---

## Monitoring & Logging

### Frontend
```bash
# Setup Sentry error tracking
npm install @sentry/nextjs

# Initialize in next.config.ts
```

### Backend
```bash
# Setup logging
import logging
logging.basicConfig(level=logging.INFO)

# Track API responses
```

---

## Docker Deployment

### Frontend Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Backend Dockerfile
```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app-backend ./app-backend
EXPOSE 8000
CMD ["uvicorn", "app-backend.main:app", "--host", "0.0.0.0"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://backend:8000

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    volumes:
      - ./storage:/app/storage
    environment:
      ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY}
```

---

## Scaling Strategy

### Phase 1: Initial Launch
- Single server deployment
- CloudFlare CDN for frontend
- ChromaDB local storage

### Phase 2: Scale to 10K Users
- Load balancer (Nginx)
- Frontend on CDN
- Multiple backend instances
- Redis cache layer
- PostgreSQL for metadata

### Phase 3: Enterprise Scale
- Kubernetes orchestration
- Distributed vector database
- Message queue (Celery)
- ElasticSearch for logging
- Multi-region deployment

---

## Backup & Recovery

### Database Backups
```bash
# Backup ChromaDB
tar -czf vectordb-backup-$(date +%Y%m%d).tar.gz ./storage/vectordb

# Restore
tar -xzf vectordb-backup-20260801.tar.gz
```

### Code Recovery
```bash
# All code is version controlled in Git
git log --oneline
git restore <file>
```

---

## Troubleshooting

### Frontend Issues
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build

# Check port 3000
lsof -i :3000
```

### Backend Issues
```bash
# Clear cache and reinstall
pip cache purge
pip install --force-reinstall -r requirements.txt

# Check port 8000
lsof -i :8000

# Test API
curl http://localhost:8000/docs
```

### CORS Errors
```python
# Add to app-backend/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - run: npm run type-check
      - uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-args: '--prod'
```

---

## Support & Maintenance

### Weekly Tasks
- [ ] Check error logs
- [ ] Monitor API performance
- [ ] Review user feedback

### Monthly Tasks
- [ ] Update dependencies
- [ ] Review security logs
- [ ] Backup databases

### Quarterly Tasks
- [ ] Upgrade Node.js/Python versions
- [ ] Audit third-party packages
- [ ] Review and optimize costs

---

## Contact & Support

For deployment issues:
1. Check GitHub Issues
2. Review error logs
3. Contact development team
4. Open support ticket

---

**Last Updated**: August 1, 2026
**Version**: 1.0.0
**Status**: Production Ready
