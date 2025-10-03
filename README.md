# Serverless Election Voting System with Telegram Bot

A fully serverless web application for conducting elections with Telegram bot integration for admin management and real-time notifications.

## Features

### 🗳️ Voting System
- Clean, responsive voting interface
- Real-time vote counting
- Student validation system
- Duplicate vote prevention

### 📱 Telegram Bot Integration
- **Admin Commands** - Control the election via Telegram
- **Real-time Notifications** - Get notified when votes are cast
- **Error Monitoring** - Receive system error alerts
- **Database Backup** - Export data directly to Telegram

### ⚡ Fully Serverless
- No backend server required
- Deploys to Netlify, Vercel, GitHub Pages, or Cloudflare Pages
- Browser-based polling (no webhooks needed)
- Supabase database integration
- Automatic heartbeat system

## Quick Start

### 1. Set Up Telegram Bot

1. Create a bot with @BotFather on Telegram
2. Get your bot token
3. Get your chat ID from @userinfobot

### 2. Configure Environment

Set these environment variables or run the build script:

```bash
export TELEGRAM_BOT_TOKEN="your_bot_token"
export TELEGRAM_ADMIN_CHAT_ID="your_chat_id"
node build.js
```

### 3. Deploy

**Netlify/Vercel (with custom domain support):**
```bash
# Set environment variables in dashboard:
# TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_CHAT_ID
# Optional: PLATFORM=netlify or PLATFORM=vercel
# Optional: API_BASE_URL=/.netlify/functions or API_BASE_URL=/api

node build.js
netlify deploy --prod
# or
vercel --prod
```

**GitHub Pages:**
```bash
node build.js
git add .
git commit -m "Deploy"
git push
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## Telegram Commands

### Voting Commands
- `/status` - Show election status
- `/votes` - Display vote counts
- `/reset_votes` - Reset all votes

### Admin Settings
- `/settings` - Show current settings
- `/change_setting key=value` - Update a setting
- `/add_candidate Name` - Add a candidate
- `/remove_candidate Name` - Remove a candidate
- `/toggle_election on/off` - Start/stop voting

### Monitoring
- `/errors` - Show last 5 errors
- `/log` - Show recent activity
- `/notify on/off` - Toggle notifications

### Maintenance
- `/heartbeat` - Manual heartbeat ping
- `/db_status` - Database connection status
- `/backup` - Export data as JSON

### Security
- `/whoami` - Show admin info
- `/help` - List all commands

## Architecture

### Files Structure

**Frontend:**
- `index.html` - Main application interface
- `style.css` - Application styles
- `script.js` - Core voting logic and UI
- `telegram-bot.js` - Telegram bot integration (calls serverless functions)
- `heartbeat.js` - Database heartbeat system
- `config.js` - Frontend configuration (generated, contains only chat ID)

**Serverless Functions:**
- `netlify/functions/telegram-send.js` - Send messages to Telegram
- `netlify/functions/telegram-get-updates.js` - Poll Telegram for updates
- `netlify/functions/telegram-handle-command.js` - Handle admin commands

**Build:**
- `build.js` - Build script for deployment
- `netlify.toml` - Netlify configuration
- `package.json` - Dependencies

### How It Works

1. **Frontend Polling** - JavaScript polls serverless functions every 60 seconds
2. **Serverless Functions** - Act as secure proxy to Telegram API (avoids CORS, protects bot token)
3. **Heartbeat System** - Pings Supabase every 2 minutes to keep database active
4. **No Traditional Server** - Only serverless functions + static files

## Database Schema

Required Supabase tables:
- `candidates` - Election candidates
- `votes` - Cast votes
- `election_settings` - Election configuration
- `audit_logs` - Activity logs
- `heartbeat` - Keep-alive pings

## Deployment Notes

### Important Security

⚠️ **Never commit `config.js` to public repositories**
- Add it to `.gitignore`
- Generate it locally with `node build.js`
- Or use platform environment variables

### Testing

After deployment:
1. Send `/start` to your bot
2. Try `/status` command
3. Cast a test vote
4. Verify you receive Telegram notification

## Troubleshooting

**Bot not responding:**
- Check config.js has correct credentials
- Verify bot token is valid
- Look at browser console for errors

**No notifications:**
- Send `/notify on` to enable
- Check admin chat ID is correct
- Verify bot can message you

**Heartbeat errors:**
- Ensure heartbeat table exists in Supabase
- Check browser console for database errors

## License

Created by ZAO INC.

## Support

Email: ayansipe@gmail.com  
Phone: +234 (0) 9168167032
