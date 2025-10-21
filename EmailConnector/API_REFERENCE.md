# 📡 ReachInbox API Reference

Base URL: `http://localhost:3000`

## Table of Contents
- [Health & Status](#health--status)
- [Email Operations](#email-operations)
- [Search](#search)
- [AI Features](#ai-features)
- [Account & Context](#account--context)

---

## Health & Status

### GET /health
Check system health status.

**Response**: `200 OK`
```json
{
  "status": "healthy",
  "timestamp": "2025-10-19T22:00:00.000Z",
  "services": {
    "elasticsearch": "up",
    "qdrant": "up"
  }
}
```

### GET /api/status
Get detailed API status.

**Response**: `200 OK`
```json
{
  "version": "1.0.0",
  "uptime": 12345.67,
  "timestamp": "2025-10-19T22:00:00.000Z",
  "services": {
    "elasticsearch": true,
    "qdrant": true,
    "imap": true
  },
  "environment": "development"
}
```

---

## Email Operations

### GET /api/emails
Retrieve paginated list of emails.

**Query Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| from | number | 0 | Offset for pagination |
| size | number | 20 | Number of emails to return |
| accountId | string | - | Filter by account ID |
| folder | string | - | Filter by folder name |
| category | string | - | Filter by AI category |

**Example Request**:
```bash
GET /api/emails?from=0&size=20&category=Interested
```

**Response**: `200 OK`
```json
{
  "data": [
    {
      "id": "default_12345",
      "messageId": "<abc@mail.gmail.com>",
      "accountId": "default",
      "folder": "INBOX",
      "subject": "Re: Product inquiry",
      "from": {
        "name": "John Doe",
        "address": "john@example.com"
      },
      "to": [
        {
          "name": "Support",
          "address": "support@company.com"
        }
      ],
      "date": "2025-10-19T10:30:00.000Z",
      "bodyText": "I'm interested in learning more...",
      "aiCategory": "Interested",
      "isRead": false,
      "isFlagged": false,
      "createdAt": "2025-10-19T10:30:05.000Z"
    }
  ],
  "total": 150,
  "page": 1,
  "pageSize": 20,
  "hasMore": true
}
```

### GET /api/emails/:id
Retrieve a single email by ID.

**Parameters**:
- `id` (path) - Email ID

**Response**: `200 OK`
```json
{
  "id": "default_12345",
  "subject": "Re: Product inquiry",
  "from": { "name": "John Doe", "address": "john@example.com" },
  "to": [...],
  "date": "2025-10-19T10:30:00.000Z",
  "bodyText": "Full email content...",
  "bodyHtml": "<html>...</html>",
  "aiCategory": "Interested",
  "attachments": [
    {
      "filename": "document.pdf",
      "contentType": "application/pdf",
      "size": 51200
    }
  ]
}
```

**Error Response**: `404 Not Found`
```json
{
  "error": "Email not found"
}
```

### PATCH /api/emails/:id
Update email properties.

**Parameters**:
- `id` (path) - Email ID

**Request Body**:
```json
{
  "isRead": true,
  "isFlagged": false,
  "aiCategory": "Meeting Booked"
}
```

**Response**: `200 OK`
```json
{
  "id": "default_12345",
  "isRead": true,
  "isFlagged": false,
  "aiCategory": "Meeting Booked",
  "updatedAt": "2025-10-19T10:35:00.000Z"
}
```

### DELETE /api/emails/:id
Delete an email.

**Parameters**:
- `id` (path) - Email ID

**Response**: `200 OK`
```json
{
  "message": "Email deleted successfully"
}
```

---

## Search

### GET /api/emails/search
Full-text search across emails.

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| q | string | Search query (searches subject, body, sender) |
| accountId | string | Filter by account |
| folder | string | Filter by folder |
| category | string | Filter by AI category |
| startDate | ISO8601 | Filter emails after this date |
| endDate | ISO8601 | Filter emails before this date |
| from | number | Pagination offset |
| size | number | Number of results |

**Example Requests**:
```bash
# Simple text search
GET /api/emails/search?q=product+pricing

# Search with filters
GET /api/emails/search?q=meeting&category=Interested&startDate=2025-10-01

# Category filter only
GET /api/emails/search?category=Spam&size=50
```

**Response**: `200 OK`
```json
{
  "data": [...],
  "total": 45,
  "page": 1,
  "pageSize": 20,
  "hasMore": true
}
```

---

## AI Features

### POST /api/emails/:id/suggest-reply
Generate AI-powered reply suggestion using RAG.

**Parameters**:
- `id` (path) - Email ID to reply to

**Response**: `200 OK`
```json
{
  "reply": "Thank you for your interest in our product. I'd be happy to provide more information about our pricing tiers...",
  "context": [
    "Our product is an AI-powered email management system...",
    "We offer three pricing tiers: Starter ($29/month)...",
    "To schedule a demo, you can book a time..."
  ],
  "generatedAt": "2025-10-19T10:40:00.000Z"
}
```

**Error Response**: `404 Not Found`
```json
{
  "error": "Email not found"
}
```

**Error Response**: `500 Server Error`
```json
{
  "error": "Failed to generate reply: API rate limit exceeded"
}
```

---

## Account & Context

### GET /api/account/status
Get account synchronization status.

**Response**: `200 OK`
```json
{
  "accountId": "default",
  "email": "user@gmail.com",
  "isActive": true,
  "lastSyncedAt": "2025-10-19T10:39:00.000Z"
}
```

### POST /api/account/context
Add context to RAG knowledge base.

**Request Body**:
```json
{
  "text": "Our enterprise plan includes dedicated support, custom integrations, and SLA guarantees.",
  "metadata": {
    "type": "product_info",
    "category": "enterprise",
    "topic": "features"
  }
}
```

**Response**: `200 OK`
```json
{
  "message": "Context added successfully"
}
```

**Error Response**: `400 Bad Request`
```json
{
  "error": "Text is required"
}
```

### GET /api/account/context
List all contexts in knowledge base.

**Query Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | number | 100 | Maximum contexts to return |

**Example Request**:
```bash
GET /api/account/context?limit=50
```

**Response**: `200 OK`
```json
{
  "contexts": [
    {
      "id": 1,
      "payload": {
        "text": "Our product is an AI-powered email management system...",
        "type": "product_info",
        "category": "overview",
        "createdAt": "2025-10-19T08:00:00.000Z"
      }
    }
  ],
  "count": 6
}
```

### DELETE /api/account/context/:id
Delete context from knowledge base.

**Parameters**:
- `id` (path) - Context ID (number)

**Response**: `200 OK`
```json
{
  "message": "Context deleted successfully"
}
```

---

## AI Categories

The system automatically categorizes emails into:

| Category | Description | Webhook Trigger |
|----------|-------------|-----------------|
| **Interested** 🎯 | Shows purchase intent or wants to continue | ✅ Yes |
| **Meeting Booked** 📅 | Confirms or requests a meeting | ✅ Yes |
| **Not Interested** ❌ | Declines or shows no interest | ❌ No |
| **Spam** 🚫 | Unsolicited promotional content | ❌ No |
| **Out of Office** 🏖️ | Automated out-of-office reply | ❌ No |
| **Uncategorized** 📧 | Could not be categorized | ❌ No |

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Invalid request parameters"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Detailed error message (development only)"
}
```

### 503 Service Unavailable
```json
{
  "status": "unhealthy",
  "error": "One or more services are down"
}
```

---

## Rate Limits

### Gemini API
- **Free Tier**: 60 requests per minute
- **Batch Processing**: Automatic 1-second delay between batches
- **Retry Logic**: Exponential backoff on failures

### Recommendations
- Avoid categorizing more than 50 emails simultaneously
- Use batch endpoints when processing multiple items
- Implement client-side rate limiting for reply generation

---

## Webhooks

### Slack Webhook Format

When an "Interested" or "Meeting Booked" email is detected:

```json
{
  "attachments": [
    {
      "color": "#36a64f",
      "title": "🎯 New Lead Detected!",
      "fields": [
        {
          "title": "Category",
          "value": "Interested",
          "short": true
        },
        {
          "title": "From",
          "value": "John Doe <john@example.com>",
          "short": true
        },
        {
          "title": "Subject",
          "value": "Re: Product inquiry",
          "short": false
        }
      ],
      "actions": [
        {
          "type": "button",
          "text": "View Email",
          "url": "http://localhost:3000/emails/default_12345"
        }
      ],
      "footer": "ReachInbox AI",
      "ts": 1697721600
    }
  ]
}
```

### Generic Webhook Format

```json
{
  "event": "lead_detected",
  "data": {
    "emailId": "default_12345",
    "subject": "Re: Product inquiry",
    "from": {
      "name": "John Doe",
      "address": "john@example.com"
    },
    "category": "Interested",
    "emailLink": "http://localhost:3000/emails/default_12345",
    "timestamp": "2025-10-19T10:30:00.000Z"
  }
}
```

---

## Example Usage

### JavaScript/Node.js
```javascript
const axios = require('axios');

// Search for emails
const searchEmails = async () => {
  const response = await axios.get('http://localhost:3000/api/emails/search', {
    params: {
      q: 'pricing',
      category: 'Interested',
      size: 10
    }
  });
  return response.data;
};

// Generate AI reply
const generateReply = async (emailId) => {
  const response = await axios.post(
    `http://localhost:3000/api/emails/${emailId}/suggest-reply`
  );
  return response.data.reply;
};
```

### cURL
```bash
# Get emails
curl "http://localhost:3000/api/emails?size=5"

# Search
curl "http://localhost:3000/api/emails/search?q=meeting&category=Interested"

# Generate reply
curl -X POST "http://localhost:3000/api/emails/default_12345/suggest-reply"

# Add context
curl -X POST "http://localhost:3000/api/account/context" \
  -H "Content-Type: application/json" \
  -d '{"text":"Custom knowledge base entry","metadata":{"type":"custom"}}'
```

### Python
```python
import requests

# Search emails
response = requests.get('http://localhost:3000/api/emails/search', params={
    'q': 'pricing',
    'category': 'Interested'
})
emails = response.json()

# Generate reply
response = requests.post(
    'http://localhost:3000/api/emails/default_12345/suggest-reply'
)
reply = response.json()['reply']
```

---

## Best Practices

1. **Pagination**: Always use pagination for large result sets
2. **Error Handling**: Implement proper error handling for all requests
3. **Rate Limiting**: Respect Gemini API rate limits
4. **Caching**: Cache frequently accessed emails on client side
5. **Real-time**: Poll `/api/emails` endpoint every 30s for new emails
6. **Search**: Use specific filters to improve search performance
7. **Context**: Regularly update RAG knowledge base with relevant info

---

## Support

For API issues or questions:
- Check backend logs for detailed error messages
- Verify all services are healthy via `/health`
- Review this documentation
- Check environment configuration

---

**API Version**: 1.0.0  
**Last Updated**: 2025-10-19
