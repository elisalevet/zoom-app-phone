# Zoom Phone App - Quick Start Guide

This guide will help you quickly set up and run the Zoom Phone app with AI Call Summary features.

## Prerequisites

- Docker and Docker Compose installed
- Zoom account with Zoom Phone enabled
- Ngrok account for creating HTTPS tunnel
- OpenSSL for generating secrets

## Quick Setup (5 minutes)

### 1. Clone and Navigate
```bash
cd /Users/ElisaLevet/Desktop/ZCC-zoomapp-sample-
```

### 2. Generate Secrets
Run these commands to generate required secrets:
```bash
# Session secret
openssl rand -hex 16

# OAuth state secret
openssl rand -hex 16

# Redis encryption key
openssl rand -hex 16
```

### 3. Configure Environment Variables
Edit the `.env` file with your values:

```bash
# Your ngrok HTTPS URL
PUBLIC_URL=https://your-ngrok-url.ngrok-free.app

# Secrets (from step 2)
SESSION_SECRET="your-generated-secret-1"
ZOOM_APP_OAUTH_STATE_SECRET="your-generated-secret-2"
REDIS_ENCRYPTION_KEY="your-generated-secret-3"

# Zoom App Credentials (from Marketplace)
ZOOM_APP_CLIENT_ID="your-client-id"
ZOOM_APP_CLIENT_SECRET="your-client-secret"

# Redis (default)
REDIS_URL=redis://redis:6379/1
ZOOM_HOST="https://zoom.us"
```

### 4. Start Ngrok Tunnel
In a separate terminal:
```bash
ngrok http 3000
```
Copy the HTTPS URL and update `PUBLIC_URL` in `.env`

### 5. Configure Zoom Marketplace App

1. Go to [Zoom Marketplace](https://marketplace.zoom.us/)
2. Create a new Zoom App or edit existing one
3. **App Credentials**: Copy Client ID and Secret to `.env`
4. **Redirect URLs**: Add `https://your-ngrok-url.ngrok-free.app/api/zoomapp/auth`
5. **App Home URL**: Add `https://your-ngrok-url.ngrok-free.app/api/zoomapp/home`
6. **Features > Zoom App SDK**: Add these APIs:
   - `getPhoneContext`
   - `onPhoneContext`
   - `onPhoneCalleeAnswered`
   - `onPhoneCalleeRejected`
   - `onPhoneCallEnded`
7. **Scopes**: Add these OAuth scopes:
   - `phone:read`
   - `phone:read:call_history`
   - `phone:read:admin`
8. **Location**: Enable "Zoom Phone" location

### 6. Start the Application
```bash
docker-compose up -d
```

Check logs:
```bash
docker-compose logs -f
```

### 7. Access the App
1. Open Zoom desktop client
2. Go to Zoom Phone
3. Click on Apps in the left sidebar
4. Find and open your app
5. Make a test call
6. After the call ends, the AI summary will appear automatically!

## Features

### Call Activity Log
- Automatically tracks when calls start
- Records caller information (number, name)
- Logs when calls end

### AI Call Summary
- Automatically fetches AI summary when call ends
- Displays:
  - Call summary
  - Action items
  - Next steps
  - Keywords
- Manual "Fetch AI Summary" button for on-demand retrieval

## Troubleshooting

### App Not Appearing in Zoom Client
- Check that `PUBLIC_URL` in `.env` matches your ngrok URL
- Verify all environment variables are set correctly
- Restart Docker containers: `docker-compose down && docker-compose up -d`

### AI Summary Not Showing
1. Check browser console for errors (F12)
2. Look for these debug logs:
   - "=== CALL ALREADY ENDED (detected on initial load) ==="
   - "=== FETCH AI CALL SUMMARY START ==="
3. Check Debug Info box shows `callStatus: ended`
4. Use manual "Fetch AI Summary" button if automatic fetch fails

### API Errors
- **404 Error**: AI summary not ready yet (wait 30 seconds and retry)
- **401 Error**: Check OAuth credentials in `.env`
- **403 Error**: Verify Zoom Phone scopes are enabled

## Development

### View Logs
```bash
# All services
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# Frontend only
docker-compose logs -f frontend
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Stop Services
```bash
docker-compose down
```

## File Structure

```
.
├── backend/           # Node.js Express backend
│   ├── api/          # API routes
│   └── middleware.js # Auth middleware
├── frontend/         # React frontend
│   └── src/
│       ├── App.js                 # Main app component
│       └── components/
│           └── Engagement.js      # Main Phone UI with AI summary
├── .env              # Environment variables
└── docker-compose.yml
```

## Key Files

- **[frontend/src/components/Engagement.js](frontend/src/components/Engagement.js)**: Main component with call tracking and AI summary
- **[backend/api/zoom/controller.js](backend/api/zoom/controller.js)**: Proxy for Zoom API calls
- **[.env](.env)**: Configuration file

## API Endpoints

The app uses these Zoom Phone APIs:
- `GET /phone/user/{userId}/ai_call_summary/{callId}` - Fetch AI call summary

## Support

- Zoom Phone API Docs: https://developers.zoom.us/docs/api/phone/
- Zoom Apps SDK Docs: https://developers.zoom.us/docs/zoom-apps/
- GitHub Issues: Report issues in your repository

## Next Steps

1. Test with real phone calls
2. Customize the UI to match your brand
3. Add additional features (call notes, CRM integration, etc.)
4. Deploy to production with proper secrets management

---

Generated with Claude Code 🤖
