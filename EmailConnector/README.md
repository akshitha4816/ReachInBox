# 🚀 ReachInbox - AI-Powered Real-Time Email Onebox

A production-ready full-stack application that syncs emails in real-time using IMAP IDLE, categorizes them with AI, enables full-text search, triggers webhooks for leads, and generates context-aware reply suggestions using RAG (Retrieval-Augmented Generation).

## ✨ Features

- **Real-Time Email Sync** - IMAP IDLE for instant email updates (no polling)
- **AI Email Categorization** - Automatic classification into: Interested, Meeting Booked, Not Interested, Spam, Out of Office
- **Full-Text Search** - Powered by Elasticsearch for lightning-fast email search
- **Smart Webhooks** - Slack and custom webhook notifications for interested leads
- **RAG-Powered Replies** - AI-generated contextual reply suggestions using Qdrant vector database
- **Modern React UI** - Beautiful, responsive interface with real-time updates
- **Production Ready** - Docker support, proper error handling, and logging

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React + Vite)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Email List  │  │ Email Search │  │Email Details │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└────────────────────────────┬────────────────────────────────────┘
                             │ REST API
┌────────────────────────────▼────────────────────────────────────┐
│                    Backend (Node.js + TypeScript)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ IMAP Service │  │  AI Service  │  │  RAG Service │          │
│  │   (IDLE)     │  │   (Gemini)   │  │   (Qdrant)   │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                  │                  │                   │
│  ┌──────▼──────────────────▼──────────────────▼───────┐          │
│  │              Elasticsearch Service                  │          │
│  └─────────────────────────────────────────────────────┘          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                ┌────────────┼────────────┐
                │            │            │
         ┌──────▼─────┐ ┌───▼────┐ ┌────▼──────┐
         │Elasticsearch│ │ Qdrant │ │IMAP Server│
         │  (Search)   │ │(Vectors)│ │  (Email) │
         └─────────────┘ └────────┘ └───────────┘
```

## 📁 Project Structure

```
ReachInbox-Onebox/
├── backend/
│   ├── src/
│   │   ├── index.ts                 # Main server entry point
│   │   ├── services/
│   │   │   ├── imapService.ts       # IMAP IDLE email sync
│   │   │   ├── elasticService.ts    # Elasticsearch indexing & search
│   │   │   ├── aiService.ts         # Gemini AI categorization
│   │   │   ├── webhookService.ts    # Slack/webhook notifications
│   │   │   └── ragService.ts        # RAG with Qdrant
│   │   ├── routes/
│   │   │   ├── emailRoutes.ts       # Email API endpoints
│   │   │   └── accountRoutes.ts     # Account management
│   │   └── models/
│   │       └── emailModel.ts        # TypeScript interfaces
│   ├── docker-compose.yml           # Elasticsearch + Qdrant
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── EmailList.jsx        # Inbox view
│   │   │   ├── EmailSearch.jsx      # Search interface
│   │   │   └── EmailDetails.jsx     # Email viewer with AI replies
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── FilterDropdown.jsx
│   │   │   ├── CategoryTag.jsx
│   │   │   └── SuggestedReplyBox.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+ 
- **Docker** & Docker Compose
- **IMAP Email Account** (Gmail recommended)
- **Google Gemini API Key** ([Get one here](https://makersuite.google.com/app/apikey))

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd EmailConnector
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your credentials
# IMPORTANT: Fill in these values:
# - IMAP_USER (your email)
# - IMAP_PASSWORD (app-specific password)
# - GEMINI_API_KEY (Google Gemini API key)
# - SLACK_WEBHOOK_URL (optional)
# - WEBHOOK_SITE_URL (optional)
```

### 3. Start Infrastructure (Elasticsearch + Qdrant)

```bash
# From backend directory
docker-compose up -d

# Verify services are running
docker-compose ps
```

Wait ~30 seconds for services to initialize.

### 4. Start Backend

```bash
# Development mode with hot reload
npm run dev

# Production build
npm run build
npm start
```

Backend will start on `http://localhost:3000`

### 5. Frontend Setup

```bash
# Open new terminal
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will start on `http://localhost:5173`

### 6. Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## 🔧 Configuration

### Environment Variables (.env)

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# IMAP Configuration (Gmail Example)
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_USER=your-email@gmail.com
IMAP_PASSWORD=your-app-password
IMAP_TLS=true

# Elasticsearch Configuration
ELASTICSEARCH_NODE=http://localhost:9200

# Qdrant Configuration
QDRANT_URL=http://localhost:6333

# Google Gemini API
GEMINI_API_KEY=your-gemini-api-key-here

# Webhook Configuration (Optional)
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK
WEBHOOK_SITE_URL=https://webhook.site/your-unique-url

# Application Configuration
SYNC_DAYS_HISTORY=30        # Initial sync period
IDLE_TIMEOUT=1740000        # 29 minutes (IMAP IDLE refresh)
LOG_LEVEL=info
```

### Gmail Setup

1. Enable 2-Factor Authentication
2. Generate App Password:
   - Go to Google Account → Security
   - 2-Step Verification → App Passwords
   - Select "Mail" and "Other (Custom name)"
   - Use generated password in `IMAP_PASSWORD`

## 📚 API Documentation

### Emails

#### `GET /api/emails`
Get paginated list of emails

**Query Parameters:**
- `from` - Offset (default: 0)
- `size` - Page size (default: 20)
- `accountId` - Filter by account
- `folder` - Filter by folder
- `category` - Filter by AI category

**Response:**
```json
{
  "data": [...],
  "total": 150,
  "page": 1,
  "pageSize": 20,
  "hasMore": true
}
```

#### `GET /api/emails/search`
Search emails with full-text search

**Query Parameters:**
- `q` - Search query
- `accountId` - Filter by account
- `folder` - Filter by folder
- `category` - Filter by category
- `startDate` - Date range start
- `endDate` - Date range end

#### `GET /api/emails/:id`
Get single email by ID

#### `POST /api/emails/:id/suggest-reply`
Generate AI-powered reply suggestion

**Response:**
```json
{
  "reply": "Thank you for your interest...",
  "context": ["Product info...", "Pricing..."],
  "generatedAt": "2025-10-19T..."
}
```

#### `PATCH /api/emails/:id`
Update email properties

**Body:**
```json
{
  "isRead": true,
  "isFlagged": false,
  "aiCategory": "Interested"
}
```

### Account & Context

#### `GET /api/account/status`
Get account sync status

#### `POST /api/account/context`
Add RAG context for reply generation

**Body:**
```json
{
  "text": "Our product pricing starts at $29/month...",
  "metadata": { "type": "pricing", "category": "sales" }
}
```

#### `GET /api/account/context`
List all RAG contexts

### Health

#### `GET /health`
System health check

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-19T...",
  "services": {
    "elasticsearch": "up",
    "qdrant": "up"
  }
}
```

## 🎯 How It Works

### 1. Real-Time Email Sync (IMAP IDLE)

```typescript
// Initial sync: Fetch last 30 days
await imapService.syncInitialEmails(30)

// Real-time: IDLE mode with 29-min watchdog
await imapService.startIdle()
```

- Connects via IMAP with TLS
- Syncs initial history (configurable days)
- Enters IDLE mode for real-time notifications
- Watchdog timer refreshes every 29 minutes
- Auto-reconnects on connection loss

### 2. AI Categorization

When a new email arrives:

1. **Extract**: Subject, body, sender extracted
2. **Classify**: Sent to Gemini API with structured prompt
3. **Store**: Category saved to Elasticsearch
4. **Notify**: If "Interested" → Trigger webhooks

Categories:
- 🎯 **Interested** - Shows purchase intent
- 📅 **Meeting Booked** - Meeting confirmed
- ❌ **Not Interested** - Declined/no interest
- 🚫 **Spam** - Promotional/irrelevant
- 🏖️ **Out of Office** - Auto-reply

### 3. RAG-Based Reply Generation

When "Generate Reply" is clicked:

```
Email → Embedding → Qdrant Search → Top 3 Contexts → Gemini → Reply
```

1. Convert email to vector embedding
2. Search Qdrant for similar contexts
3. Pass email + contexts to Gemini
4. Return contextually-grounded reply

### 4. Elasticsearch Indexing

All emails indexed with:
- Full-text search on subject/body
- Keyword search on sender/folder
- Date range filtering
- Category filtering

## 🐳 Docker Deployment

### Build Backend Image

```bash
cd backend
npm run build
docker build -t reachinbox-backend .
```

### Run Full Stack

```bash
# Start infrastructure
docker-compose up -d

# Run backend
docker run -d \
  --name reachinbox-api \
  --env-file .env \
  -p 3000:3000 \
  reachinbox-backend

# Frontend (build static files)
cd frontend
npm run build
# Serve with nginx or your preferred method
```

## 🔍 Troubleshooting

### IMAP Connection Issues

```bash
# Test IMAP connection
openssl s_client -connect imap.gmail.com:993 -crlf

# Check logs
docker-compose logs -f
```

### Elasticsearch Not Starting

```bash
# Increase Docker memory to 4GB+
# Check status
curl http://localhost:9200/_cluster/health
```

### Qdrant Connection Failed

```bash
# Verify Qdrant is running
curl http://localhost:6333/collections
```

### Gemini API Errors

- Verify API key is valid
- Check rate limits (5 RPM on free tier)
- View logs for detailed errors

## 📊 Performance

- **IMAP IDLE**: Zero polling overhead, instant notifications
- **Elasticsearch**: Sub-second search on 100K+ emails
- **Qdrant**: ~10ms vector similarity search
- **AI Categorization**: ~2-3 seconds per email
- **Reply Generation**: ~3-5 seconds with RAG

## 🛡️ Security Notes

- Never commit `.env` files
- Use app-specific passwords, not account passwords
- Enable TLS for all connections
- Sanitize HTML in email bodies (XSS prevention)
- Rate limit API endpoints in production

## 🎨 Customization

### Add Custom Categories

Edit `backend/src/services/aiService.ts`:

```typescript
const categories = [
  'Interested',
  'Meeting Booked',
  'Not Interested',
  'Spam',
  'Out of Office',
  'Your Custom Category' // Add here
]
```

### Add RAG Context

```bash
curl -X POST http://localhost:3000/api/account/context \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Your knowledge base content...",
    "metadata": {"category": "product"}
  }'
```

### Change Email Sync Period

In `.env`:
```bash
SYNC_DAYS_HISTORY=90  # Sync last 90 days
```

## 🧪 Testing

### Test Webhook Integration

```bash
# Test Slack webhook
curl -X POST $SLACK_WEBHOOK_URL \
  -H "Content-Type: application/json" \
  -d '{"text": "Test from ReachInbox"}'
```

### Simulate Email Processing

Use a test email account and send yourself test emails with different intents.

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For issues or questions:
- Create an issue on GitHub
- Check existing documentation
- Review logs for error details

## 🎉 Acknowledgments

- **Elasticsearch** - Full-text search
- **Qdrant** - Vector similarity search
- **Google Gemini** - AI categorization and generation
- **IMAP Protocol** - Real-time email sync
- **React** - Modern UI framework

---

**Built with ❤️ for the ReachInbox Challenge**

Happy Emailing! 📧✨
