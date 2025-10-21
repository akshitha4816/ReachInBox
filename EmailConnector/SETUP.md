# ReachInbox AI Email Onebox - Setup Guide

## Quick Start Commands

### 1. Start Infrastructure
```bash
cd backend
docker-compose up -d
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Configure Environment
```bash
cd backend
cp .env.example .env
# Edit .env with your credentials:
# - IMAP_USER=your-email@gmail.com
# - IMAP_PASSWORD=your-app-password
# - GEMINI_API_KEY=your-api-key
```

### 4. Start Backend
```bash
cd backend
npm run dev
```

### 5. Install Frontend Dependencies (New Terminal)
```bash
cd frontend
npm install
```

### 6. Start Frontend
```bash
cd frontend
npm run dev
```

## Verify Setup

1. **Backend Health**: http://localhost:3000/health
2. **Frontend**: http://localhost:5173
3. **Elasticsearch**: http://localhost:9200
4. **Qdrant**: http://localhost:6333

## Common Issues

### IMAP Connection Failed
- Enable 2FA on Gmail
- Generate App Password (not your regular password)
- Use `imap.gmail.com` port `993` with TLS

### Elasticsearch Not Starting
- Increase Docker memory to 4GB+
- Wait 30-60 seconds after `docker-compose up`

### Gemini API Error
- Get API key from: https://makersuite.google.com/app/apikey
- Check rate limits (free tier: 5 requests/min)

## Next Steps

1. Send yourself a test email
2. Watch it appear in the inbox
3. Click "Generate AI Reply"
4. Add custom context via API
5. Configure Slack webhooks

See README.md for full documentation.
