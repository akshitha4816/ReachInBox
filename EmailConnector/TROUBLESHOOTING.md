# Troubleshooting Guide

## ✅ Fixed Issues

### 1. Backend Server Not Starting
**Problem**: Frontend was showing "Error: Request failed with status code 500"

**Solution**: 
- Fixed [`backend/src/index.ts`](backend/src/index.ts) to start the HTTP server **before** IMAP connection
- IMAP connection now happens in the background and won't block server startup
- Server now starts successfully even if IMAP credentials are not configured

**Status**: ✅ RESOLVED - Backend server is now running on port 3000

---

## ⚠️ Current Issues

### 2. IMAP Connection Failing
**Problem**: IMAP connects but immediately disconnects without authentication

**Symptoms**:
```
[IMAP DEBUG] [connection] Connected to host
[IMAP DEBUG] [connection] Ended
{"msg":"IMAP connection ended"}
```

**Possible Causes**:
1. **Invalid Gmail App Password**: If using Gmail, you need an "App Password", not your regular password
2. **2FA Not Enabled**: Gmail requires 2-Factor Authentication to generate app passwords
3. **Less Secure Apps**: Gmail may be blocking the connection
4. **Wrong Credentials**: Check IMAP_USER and IMAP_PASSWORD in `.env`

**How to Fix**:

#### For Gmail Users:
1. **Enable 2-Factor Authentication**:
   - Go to https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Generate App Password**:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Copy the 16-character password

3. **Update `.env` file**:
   ```env
   IMAP_USER=your-email@gmail.com
   IMAP_PASSWORD=your-16-char-app-password
   IMAP_HOST=imap.gmail.com
   IMAP_PORT=993
   IMAP_TLS=true
   ```

4. **Restart backend**: The server will automatically reconnect

#### For Other Email Providers:
- **Outlook/Office365**: Use `outlook.office365.com` as IMAP_HOST
- **Yahoo**: Use `imap.mail.yahoo.com` as IMAP_HOST
- Check your email provider's IMAP settings

---

## Testing the Application

### Backend Health Check
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "healthy",
  "services": {
    "elasticsearch": "up",
    "qdrant": "up",
    "imap": "up"
  }
}
```

### Frontend
1. Open browser to `http://localhost:5173`
2. Should see "No emails found" (if IMAP not connected)
3. Once IMAP connects, emails will appear automatically

### Manual Sync Trigger
If IMAP auto-connection fails, you can manually trigger sync:
```bash
curl -X POST http://localhost:3000/account/sync
```

---

## Quick Start Checklist

- [x] Docker services running (`npm run docker:up`)
- [x] Backend server started (`npm run dev:backend`)
- [x] Frontend server started (`npm run dev:frontend`)
- [x] `.env` file configured with IMAP credentials
- [ ] IMAP connection successful (check backend logs)
- [ ] Emails syncing (visible in frontend)

---

## Logs Reference

### Successful Startup
```
✅ Elasticsearch initialized
✅ Qdrant initialized
🚀 Backend running on port 3000
📧 Health check: http://localhost:3000/health
✅ IMAP connected
✅ Initial email sync completed
✅ IMAP IDLE mode started
```

### IMAP Connection Error
If you see repeated connection/disconnection, check your IMAP credentials.

---

## Support Resources

- [Gmail App Passwords Guide](https://support.google.com/accounts/answer/185833)
- [Outlook IMAP Settings](https://support.microsoft.com/en-us/office/pop-imap-and-smtp-settings-8361e398-8af4-4e97-b147-6c6c4ac95353)
- [Project README](README.md)
- [API Reference](API_REFERENCE.md)
