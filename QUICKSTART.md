# Personal Assistant - Quick Start

## 🚀 Quick Start

```bash
# 1. Install dependencies
bun install

# 2. Set up environment
bun run setup

# 3. Edit .env with your credentials
# Get credentials from:
#   - Google: https://console.cloud.google.com/apis/credentials
#   - ScoutOS: https://scoutos.live/dashboard
#   - Resend: https://resend.com/api-keys

# 4. Test connections
bun run test-connections

# 5. Start development server
bun run dev
```

## 📁 Project Structure

```
src/
├── lib/
│   ├── agent/          # ScoutOS agent integration
│   │   ├── skills/     # Email categorization, priority, summary
│   │   └── memory/     # Preferences, feedback, history
│   ├── auth/           # Google OAuth + JWT sessions
│   ├── gmail/          # Gmail API wrapper
│   ├── trust/          # Trust level system (0-4 levels)
│   ├── email/          # Resend client + templates
│   ├── webhook/        # Action handlers (archive, reply, etc.)
│   └── config.ts       # App configuration
├── routes/
│   ├── api/            # API endpoints
│   │   ├── auth/       # OAuth callbacks
│   │   ├── agent/      # Agent interactions
│   │   ├── trust/      # Trust level management
│   │   ├── email/      # Email sending
│   │   └── webhook/    # Webhook handlers
│   ├── dashboard/      # User dashboard
│   ├── onboarding/     # Setup flow
│   └── settings/       # User preferences
└── components/         # Svelte components
```

## 🎯 Main Features

| Feature | Endpoints | Description |
|---------|-----------|-------------|
| **Gmail OAuth** | `/api/auth/google`, `/api/auth/callback` | Google OAuth2 flow |
| **Email Categorization** | `/api/agent/interact` | AI-powered categorization |
| **Trust System** | `/api/trust/level`, `/api/trust/feedback` | 5-level progression |
| **Daily Summaries** | `/api/email/send-summary` | Resend integration |
| **Webhook Actions** | `/api/webhook/action` | Archive, reply, mark read |
| **Auto Processing** | `hourly-auto.ts` | Autonomous email handling |

## 🔧 Development Commands

```bash
bun run dev          # Start dev server
bun run build        # Build for production
bun run check        # Type checking
bun run create-agent # Create ScoutOS agent
bun run test-connections # Test API connections
```

## 📊 Trust Level System

| Level | Score | Actions Allowed |
|-------|-------|-----------------|
| 0 (Zero) | 0-19 | Suggestions only |
| 1 (Low) | 20-49 | Archive newsletters |
| 2 (Medium) | 50-99 | Archive newsletters + mark promos read |
| 3 (High) | 100-199 | Schedule meetings, draft replies |
| 4 (Full) | 200+ | Full autonomy (never auto-delete) |

## 🔐 Required Environment Variables

See `.env.example` for full list.

## 📦 Deployment

See `DEPLOYMENT.md` for detailed deployment instructions.