# Personal Assistant Deployment Guide

## Prerequisites

1. **Google Cloud Project** with Gmail API enabled
2. **ScoutOS Account** at https://scoutos.live
3. **Resend Account** for email sending
4. **Bun** runtime installed

## Environment Setup

### 1. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create OAuth 2.0 credentials
3. Add authorized redirect URI: `https://your-domain.com/api/auth/callback`
4. Copy Client ID and Client Secret

Required scopes:
- `https://www.googleapis.com/auth/gmail.readonly`
- `https://www.googleapis.com/auth/gmail.modify`
- `https://www.googleapis.com/auth/userinfo.email`
- `https://www.googleapis.com/auth/userinfo.profile`

### 2. ScoutOS Setup

1. Go to https://scoutos.live
2. Create an organization
3. Generate an API key
4. Copy Organization ID and API Key

### 3. Resend Setup

1. Go to https://resend.com/api-keys
2. Create an API key
3. Verify your sending domain
4. Copy the API key

## Local Development

```bash
# Install dependencies
bun install

# Copy environment file
cp .env.example .env

# Edit .env with your credentials
bun run dev
```

## ScoutOS Deployment

### Option 1: Using Scout Studio

1. Push code to GitHub repository
2. Go to https://studio.scoutos.com
3. Create new project from repository
4. Set environment variables in Scout Studio
5. Deploy

### Option 2: Using API

```bash
# Create production agent
bun run scripts/create-agent.ts

# Note the SCOUT_AGENT_ID from output
# Add it to your .env file
```

### Option 3: Using CLI

```bash
# Install Scout CLI
bun add -g @scoutos/cli

# Login
scout login

# Deploy
scout deploy --project personal-assistant
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | Yes | OAuth callback URL |
| `SCOUT_API_KEY` | Yes | ScoutOS API key |
| `SCOUT_ORG_ID` | Yes | ScoutOS organization ID |
| `SCOUT_AGENT_ID` | No | Pre-created agent ID |
| `RESEND_API_KEY` | Yes | Resend email API key |
| `APP_URL` | Yes | Public app URL |
| `SESSION_SECRET` | Yes | 32+ char random string |
| `JWT_SECRET` | Yes | 32+ char random string |

## Production Checklist

- [ ] Set all environment variables
- [ ] Configure Google OAuth redirect URI for production
- [ ] Verify Resend sending domain
- [ ] Create ScoutOS agent for production
- [ ] Set up SSL/HTTPS
- [ ] Configure rate limiting
- [ ] Set up error logging (e.g., Sentry)
- [ ] Configure scheduled jobs (hourly email processing)
- [ ] Test OAuth flow end-to-end

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│   SvelteKit     │────▶│   ScoutOS Agent │
│   Frontend      │     │   (AI Brain)    │
└────────┬────────┘     └────────┬────────┘
         │                       │
         │                       │
         ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│   Gmail API     │     │   Resend        │
│   (Inbox Read)  │     │   (Summaries)   │
└─────────────────┘     └─────────────────┘
```

## User Flow

1. **Onboarding**: User signs in with Google → Grants Gmail access
2. **Agent Creation**: ScoutOS agent created for user
3. **Email Analysis**: Agent reads inbox, categorizes emails
4. **Daily Summary**: Email sent with categorized inbox summary
5. **Actions**: User clicks actions in email → Webhook processes
6. **Learning**: User feedback improves agent accuracy
7. **Trust Growth**: Higher trust = more autonomous actions

## Maintenance

### Daily Jobs
- Hourly email processing (check new emails)
- Daily summary generation (8am user timezone)

### Monitoring
- Agent interaction error rates
- Email delivery status
- Trust level progression
- User feedback rates