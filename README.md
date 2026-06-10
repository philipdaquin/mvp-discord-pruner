# Discord Member Pruner 🧹

A web tool for indie Discord server owners to identify and remove inactive members. Built with LaunchKit.

## Problem

Discord server owners struggle with:
- **Growing inactive member lists** - Members join but never engage
- **No easy way to identify inactives** - Manual tracking is impossible
- **Clunky moderation tools** - Existing solutions are complex or expensive
- **Server bloat** - Inactive members clutter member lists and waste server resources

## Solution

**Discord Member Pruner** - A simple, focused tool that:
1. Scans your Discord server for inactive members
2. Shows you who hasn't sent a message in X days
3. Lets you select and remove them in bulk

## Target Customer

**Indie Discord server owners** who:
- Run communities with 50-5000 members
- Don't have budget for expensive moderation tools
- Want a simple, no-setup solution
- Are tired of manual member management

## Features

1. **Connect with Bot Token** - Just paste your Discord bot token and server ID
2. **Scan for Inactives** - Set threshold (e.g., 30 days) and find inactive members
3. **Bulk Select** - Select all or individual members to remove
4. **One-Click Remove** - Kick selected members instantly

## Tech Stack

- **Next.js 14** - App Router
- **TypeScript** - Type safety
- **shadcn/ui** - Beautiful components
- **Tailwind CSS** - Styling
- **LaunchKit** - Base template with auth & dashboard

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (or npm/yarn)
- A Discord bot token with `SERVER MEMBERS INTENT` enabled

### Setup

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env.local

# Run the development server
pnpm dev
```

### Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application/bot
3. Enable **Server Members Intent** in Bot settings
4. Copy your bot token
5. Invite the bot to your server with `Manage Members` permission

### Usage

1. Open http://localhost:3000
2. Sign in (or skip for MVP - auth can be enabled later)
3. Go to Tools → Discord Member Pruner
4. Enter your bot token and server ID
5. Set inactivity threshold (days)
6. Click "Scan for Inactive Members"
7. Select members to remove
8. Click "Remove Selected Members"

## What's Implemented

- ✅ Discord API integration (fetch members, messages)
- ✅ Inactive member detection
- ✅ Member selection UI
- ✅ Bulk remove functionality
- ✅ Error handling

## Next Steps

- [ ] Add proper Discord OAuth for better auth
- [ ] Add role filtering (preserve certain roles)
- [ ] Add dry-run mode (preview without removing)
- [ ] Add export to CSV
- [ ] Add scheduled pruning (auto-scan weekly)
- [ ] Add DM before kick (notify members before removing)

## License

MIT