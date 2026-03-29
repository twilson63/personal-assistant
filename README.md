# Personal Assistant

AI-powered email management assistant built with SvelteKit, Bun, and ScoutOS.

## Quick Start

```bash
# Install dependencies
bun install

# Copy environment variables
cp .env.example .env

# Start development server
bun run dev
```

## Architecture

```
src/
├── lib/
│   ├── auth/          # Google OAuth, session management
│   ├── gmail/         # Gmail API wrapper
│   ├── agent/         # ScoutOS agent integration
│   │   ├── skills/    # Email categorization, summarization
│   │   └── memory/    # Preferences, feedback, history
│   ├── trust/         # Trust level system
│   ├── email/         # Resend integration, templates
│   └── webhook/       # Action handlers
├── routes/
│   ├── api/           # API endpoints
│   ├── dashboard/     # User dashboard
│   ├── onboarding/    # User setup flow
│   └── settings/      # User preferences
└── components/        # Svelte components
```

## Features

- **Google OAuth Integration** - Secure Gmail access
- **AI-Powered Email Categorization** - Urgent, newsletter, promo, needs_reply, archive
- **Trust Level System** - Progressive autonomy based on user feedback
- **Daily Email Summaries** - Delivered via Resend
- **Webhook Actions** - Archive, reply, mark read from email

## Deployment

Deploy to ScoutOS.live. Each agent runs as an isolated Scout agent.

## Tech Stack

- SvelteKit + Bun
- ScoutOS Agents (AI)
- Gmail API
- Resend (email)
- TailwindCSS