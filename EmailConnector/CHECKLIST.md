# 🔍 Installation & Verification Checklist

## Pre-Installation
- [ ] Docker Desktop installed and running
- [ ] Node.js v18+ installed
- [ ] Gmail account with 2FA enabled
- [ ] Gmail App Password generated
- [ ] Google Gemini API key obtained

## Installation Steps

### 1. Install Dependencies
```powershell
# Option 1: Use install script (Windows)
.\install.ps1

# Option 2: Manual installation
npm run setup
```

- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] Docker services started (Elasticsearch + Qdrant)

### 2. Configure Environment
```powershell
cd backend
cp .env.example .env
# Edit .env file
```

Required environment variables:
- [ ] `IMAP_USER` - Your email address
- [ ] `IMAP_PASSWORD` - App-specific password
- [ ] `GEMINI_API_KEY` - Google AI API key

Optional variables:
- [ ] `SLACK_WEBHOOK_URL` - Slack integration
- [ ] `WEBHOOK_SITE_URL` - Generic webhook

### 3. Start Services

#### Backend
```powershell
cd backend
npm run dev
```

Verify backend logs show:
- [ ] ✓ Elasticsearch initialized
- [ ] ✓ Qdrant initialized
- [ ] ✓ IMAP connected
- [ ] ✓ Initial email sync completed
- [ ] ✓ IMAP IDLE started
- [ ] 🚀 Server started successfully

#### Frontend
```powershell
cd frontend
npm run dev
```

- [ ] Vite dev server running on http://localhost:5173

## Verification Tests

### Test 1: Service Health
```powershell
# Backend health
curl http://localhost:3000/health

# Should return:
# {"status":"healthy","services":{"elasticsearch":"up","qdrant":"up"}}
```
- [ ] Backend API responding
- [ ] Elasticsearch healthy
- [ ] Qdrant healthy

### Test 2: Elasticsearch
```powershell
curl http://localhost:9200/_cluster/health
```
- [ ] Elasticsearch cluster green/yellow

### Test 3: Qdrant
```powershell
curl http://localhost:6333/collections
```
- [ ] Qdrant collections endpoint responding

### Test 4: Frontend Load
- [ ] Open http://localhost:5173
- [ ] Page loads without errors
- [ ] Navigation works (Inbox, Search)

### Test 5: Email Sync (Live Test)
1. Send yourself a test email with subject: "Test - Interested in your product"
2. Check backend logs for:
   - [ ] New mail notification received
   - [ ] Email processed and indexed
   - [ ] AI categorization completed
3. Check frontend:
   - [ ] Email appears in inbox (may take 5-10 seconds)
   - [ ] Category tag shows correctly
   - [ ] Email details load

### Test 6: Search Functionality
1. In frontend, go to Search page
2. Enter keyword from test email
3. Verify:
   - [ ] Search executes
   - [ ] Results show test email
   - [ ] Filters work

### Test 7: AI Reply Generation
1. Click on any email in inbox
2. Click "Generate AI Reply" button
3. Verify:
   - [ ] Loading state appears
   - [ ] Reply generates successfully
   - [ ] Context sources shown
   - [ ] Copy button works

### Test 8: Webhook (Optional)
If Slack webhook configured:
1. Send email with "interested" keywords
2. Check Slack channel:
   - [ ] Notification received
   - [ ] Contains email details
   - [ ] Link works

## Common Issues & Solutions

### Issue: IMAP Connection Failed
**Symptoms**: Backend logs show "IMAP connection error"
**Solutions**:
- [ ] Verify 2FA is enabled on Gmail
- [ ] Use App Password, not regular password
- [ ] Check IMAP settings: imap.gmail.com:993 with TLS
- [ ] Ensure less secure app access is disabled

### Issue: Elasticsearch Not Starting
**Symptoms**: "Connection refused" on port 9200
**Solutions**:
- [ ] Increase Docker memory to 4GB+
- [ ] Wait 60 seconds after docker-compose up
- [ ] Check logs: `docker-compose logs elasticsearch`
- [ ] Restart: `docker-compose restart elasticsearch`

### Issue: Gemini API Error
**Symptoms**: "Failed to categorize email"
**Solutions**:
- [ ] Verify API key is correct
- [ ] Check API key has Gemini API enabled
- [ ] Check rate limits (free tier: 60 RPM)
- [ ] Wait and retry

### Issue: Frontend Shows Empty Inbox
**Symptoms**: No emails displayed
**Solutions**:
- [ ] Check backend is running
- [ ] Check backend logs for sync completion
- [ ] Verify Elasticsearch has data: `curl localhost:9200/emails/_count`
- [ ] Send a new test email
- [ ] Check browser console for errors

### Issue: Reply Generation Fails
**Symptoms**: Error when clicking "Generate AI Reply"
**Solutions**:
- [ ] Check Qdrant is running: `curl localhost:6333/collections`
- [ ] Verify Gemini API key
- [ ] Check backend logs for specific error
- [ ] Restart backend to reseed Qdrant

## Performance Checks

- [ ] Backend memory usage < 500MB
- [ ] Elasticsearch memory usage < 2GB
- [ ] Frontend loads in < 2 seconds
- [ ] Search results in < 1 second
- [ ] Email sync real-time (< 10 seconds)

## Security Checks

- [ ] .env file NOT committed to git
- [ ] .gitignore includes node_modules, dist, .env
- [ ] No API keys in code or logs
- [ ] CORS configured correctly
- [ ] TLS enabled for IMAP

## Final Verification

All systems operational:
- [ ] ✅ Backend running and healthy
- [ ] ✅ Frontend accessible
- [ ] ✅ Elasticsearch indexing emails
- [ ] ✅ Qdrant storing vectors
- [ ] ✅ IMAP IDLE syncing real-time
- [ ] ✅ AI categorization working
- [ ] ✅ Search and filters functional
- [ ] ✅ AI reply generation working
- [ ] ✅ Webhooks triggering (if configured)

## 🎉 Success Criteria

Your installation is successful when:
1. You send yourself an email
2. It appears in the inbox within 10 seconds
3. It has an AI-assigned category
4. You can search for it
5. You can generate an AI reply

## Next Steps After Verification

- [ ] Add custom context to RAG database
- [ ] Configure Slack webhook
- [ ] Customize AI categories
- [ ] Explore API documentation
- [ ] Build custom integrations

## Support

If you encounter issues:
1. Check this checklist thoroughly
2. Review backend logs
3. Check browser console
4. Consult README.md troubleshooting section
5. Verify all prerequisites are met

---

**Remember**: First-time setup may take 2-3 minutes for all services to initialize!
