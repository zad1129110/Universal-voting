# Universal Hosting Guide

This election system is now **platform-agnostic** and can be deployed to any hosting service that supports Node.js.

## Quick Start (Any Platform)

### 1. Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### 2. Environment Variables

Set these environment variables in your hosting platform:

```
TELEGRAM_BOT_TOKEN_A=your_bot_a_token_here
TELEGRAM_BOT_TOKEN_B=your_bot_b_token_here  
SUPABASE_KEY=your_supabase_anon_key_here
SUPABASE_URL=https://your-project.supabase.co
```

**Note:** Bot B token should be verified. Current token may be invalid (404 from Telegram API).

### 3. Installation

```bash
npm install
```

### 4. Run the Server

```bash
node server.js
```

The app will run on **http://0.0.0.0:5000**

## Platform-Specific Instructions

### Replit (Current Platform)
✅ **Already Configured!**
- Secrets are set via Replit Secrets panel
- Workflow runs `node server.js` automatically
- Port 5000 is properly exposed

### Vercel
1. Create new project
2. Set environment variables in Project Settings
3. Add `vercel.json`:
```json
{
  "version": 2,
  "builds": [{ "src": "server.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "server.js" }]
}
```

### Heroku
1. Create new app
2. Set config vars (environment variables)
3. Add `Procfile`:
```
web: node server.js
```
4. Push to Heroku Git

### DigitalOcean App Platform
1. Create new app from GitHub
2. Set environment variables
3. Build command: `npm install`
4. Run command: `node server.js`

### Railway
1. Create new project
2. Connect GitHub repository
3. Set environment variables
4. Railway auto-detects Node.js and runs server.js

### Render
1. Create new Web Service
2. Build command: `npm install`
3. Start command: `node server.js`
4. Set environment variables in dashboard

### AWS / Azure / Google Cloud
Deploy as a standard Node.js application with environment variables configured in the respective cloud platform's secrets manager.

## Key Features

### Dual Telegram Bot System
- **Bot A**: Admin commands and task execution
- **Bot B**: Real-time voter notifications (requires valid token)

### Direct Supabase Connection
- Server connects directly to Supabase
- Works offline/online independently
- All admin operations via Telegram commands

### Heartbeat System
- Pings Supabase every 2 hours to keep connection alive
- Sends Telegram notifications on startup and each ping
- Monitors database connection status

## Telegram Bot Commands

### Election Management
- `/status` - Election status overview
- `/toggle_voting on/off` - Start/stop voting
- `/reset_election` - Reset entire election

### Candidates
- `/candidates` - List all candidates
- `/add_candidate Name|Position` - Add candidate
- `/remove_candidate Name` - Remove candidate

### Voting & Results
- `/votes` - Vote count per candidate
- `/voters` - List all voters
- `/results` - Show election results
- `/reset_votes` - Clear all votes

### Settings & Themes
- `/settings` - Show all settings
- `/update_setting key=value` - Update setting
- `/themes` - List available themes (25+ themes!)
- `/apply_theme theme_name` - Apply theme

### Database & System
- `/sql SELECT * FROM votes` - Run SQL query
- `/backup` - Export all data
- `/db_status` - Database status
- `/heartbeat` - Manual ping
- `/bot_status` - Bot status
- `/logs` - Recent audit logs
- `/errors` - Show recent errors

**Note:** Use underscores `_` instead of spaces in commands

## File Structure

```
├── server.js                  # Express server (main backend)
├── index.html                 # Frontend HTML
├── style.css                  # Styles
├── script.js                  # Frontend logic (7700+ lines)
├── telegram-bot-dual.js       # Dual bot system
├── heartbeat.js               # Client-side heartbeat
├── config.js                  # Generated config
├── database_setup.sql         # Database schema
├── package.json               # Dependencies
└── README.md                  # Project overview
```

## Admin Panel Features

All accessible via Telegram commands:

1. **Dashboard** - Statistics and quick actions
2. **Candidates** - Full CRUD operations
3. **Students** - CSV upload and management
4. **Voters** - View all recorded votes
5. **Results** - Live charts and analytics
6. **Analytics** - Voting patterns
7. **Tables** - Database editor
8. **Storage** - File management
9. **Settings** - Election configuration
10. **Logs** - Audit trail
11. **Winners** - Declare winners
12. **Themes** - 25+ themes available!

## Available Themes

### Standard Themes
- Default Purple, Ocean Blue, Forest Green, Crimson Red
- Royal Gold, Sunset Orange, Aurora, Tropical

### Dark Themes
- Dark Mode, Dark Purple, Dark Blue Ocean
- Midnight Blue, Charcoal Dark

### Glassy Themes
- Glassy Purple, Glassy Blue, Glassy Green

### Glassy Glow Themes
- Glassy Glow Cyan, Glassy Glow Pink, Glassy Glow Peach

### Special Themes
- Neon Pink, Neon Green, Cosmic Purple
- Fire Red, Ice Blue, Minimal White

## Security

- Bot tokens stored as environment variables
- Supabase key never exposed to frontend
- Admin commands require chat ID verification
- All Telegram commands are authenticated

## Troubleshooting

### Bot B Not Working
- Current Bot B token returns 404 from Telegram
- Verify token with @BotFather on Telegram
- Update `TELEGRAM_BOT_TOKEN_B` environment variable

### Database Connection Issues
- Check Supabase URL and key are correct
- Verify heartbeat table exists
- Check server logs for detailed errors

### Telegram Commands Not Responding
- Ensure Bot A token is valid
- Check chat ID matches configured admin ID
- Verify server is running and accessible

## Support

For issues or questions:
1. Check server console logs
2. Use `/bot_status` command to verify bot status
3. Use `/db_status` to check database connection
4. Review browser console for frontend errors
