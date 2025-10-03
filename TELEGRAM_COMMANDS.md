# Telegram Bot Commands Reference

## 🤖 Dual Bot System

### Bot A - Command & Control
- **Username**: @ZAO_realtimebot
- **Purpose**: Administrative commands and task execution
- **Token**: TELEGRAM_BOT_TOKEN_A (configured ✅)
- **Status**: Fully operational

### Bot B - Real-time Notifications  
- **Purpose**: Voter notifications and real-time updates
- **Token**: TELEGRAM_BOT_TOKEN_B (⚠️ needs verification)
- **Status**: Implementation complete, token needs validation

## 📋 All Available Commands (35+)

### Getting Started
- `/start` - Welcome message and quick start guide
- `/help` - Show all available commands with descriptions

### Election Status & Management
- `/status` or `/election_status` - Full election overview with statistics
- `/toggle_voting on/off` - Start or stop voting
- `/reset_election` - Reset entire election (with confirmation)
- `/reset_votes` or `/clear_votes` - Clear all votes only

### Candidate Management
- `/candidates` or `/list_candidates` - List all candidates with details
- `/add_candidate Name|Position` - Add new candidate
  - Example: `/add_candidate John Doe|President`
- `/remove_candidate Name` or `/delete_candidate Name` - Remove candidate
  - Example: `/remove_candidate John Doe`
- `/edit_candidate ID|Name|Position` - Edit existing candidate
  - Example: `/edit_candidate 1|Jane Doe|Vice President`

### Voting & Results
- `/votes` or `/vote_count` - Vote count per candidate
- `/voters` or `/list_voters` - List all voters who have voted
- `/results` or `/show_results` - Show election results with charts
- `/toggle_results on/off` - Show/hide results to voters
- `/analytics` or `/get_analytics` - Detailed voting analytics

### Settings & Configuration
- `/settings` or `/get_settings` - Show all election settings
- `/update_setting key=value` or `/change_setting key=value` - Update settings
  - Example: `/update_setting voting_enabled=true`
  - Available keys: voting_enabled, results_visible, election_title

### Theme Management (25+ Themes!)
- `/themes` or `/list_themes` - List all available themes
- `/apply_theme theme_name` or `/change_theme theme_name` - Apply theme
  - Example: `/apply_theme glassy_glow_cyan`

**Available Themes**:
- **Standard**: default, ocean_blue, forest_green, crimson_red, royal_gold, sunset_orange
- **Dark Modes**: dark_mode, dark_purple, dark_blue_ocean, midnight, charcoal
- **Glassy**: glassy_purple, glassy_blue, glassy_green
- **Glassy Glow**: glassy_glow_cyan, glassy_glow_pink, glassy_glow_peach
- **Neon**: neon_pink, neon_green
- **Special**: aurora, cosmic, fire, ice, tropical, minimal_white

### Winners Management
- `/winners` or `/list_winners` - List all declared winners
- `/declare_winner CandidateID|Position` - Declare election winner
  - Example: `/declare_winner 5|President`

### Database & SQL
- `/sql SELECT * FROM votes` or `/run_sql` - Execute SQL queries
  - Example: `/sql SELECT COUNT(*) FROM votes`
  - Example: `/sql SELECT * FROM candidates WHERE position='President'`
- `/backup` or `/export_data` - Export all data as JSON
- `/db_status` or `/database_status` - Check database connection status
- `/heartbeat` or `/ping` - Manual heartbeat ping to database

### System Monitoring
- `/logs` or `/audit_logs` - View recent admin activity logs
- `/errors` or `/show_errors` - View recent system errors (last 5)
- `/bot_status` - Show status of both Bot A and Bot B

### File Storage Management
- `/storage` or `/list_files` - List all files in storage
- `/upload_file` - Get instructions for uploading files
- `/delete_file filename` - Delete file from storage
  - Example: `/delete_file candidate_photo.jpg`

### Notification Settings
- `/notify on/off` or `/toggle_notifications` - Enable/disable notifications

## 🔐 Security

### Admin Only Access
- All commands require admin authorization
- Admin Chat ID: 7034170196
- Unauthorized users receive error message

### Command Validation
- Input sanitization for SQL injection protection
- Parameter validation for all commands
- Error handling for invalid inputs

## 💡 Usage Examples

### Check Election Status
```
/status
```
Returns: Full overview with total votes, candidates, positions, and settings

### Add Multiple Candidates
```
/add_candidate Alice Johnson|President
/add_candidate Bob Smith|Vice President
/add_candidate Carol White|Secretary
```

### Run Database Queries
```
/sql SELECT position, COUNT(*) as count FROM candidates GROUP BY position
/sql SELECT * FROM votes ORDER BY voted_at DESC LIMIT 10
/sql SELECT * FROM election_settings
```

### Change Theme
```
/themes                          # See all available themes
/apply_theme glassy_glow_cyan    # Apply glowing cyan theme
/apply_theme dark_purple         # Apply dark purple theme
/apply_theme neon_pink          # Apply neon pink theme
```

### Export Data Backup
```
/backup
```
Returns: JSON export of all candidates, votes, and settings

### Monitor System Health
```
/bot_status    # Check both bots
/db_status     # Check database
/heartbeat     # Ping database
/errors        # View recent errors
/logs          # View admin activity
```

## 🚀 Quick Start

1. **Open Telegram** and find @ZAO_realtimebot
2. **Send** `/start` to begin
3. **Check status** with `/status`
4. **View help** with `/help`
5. **Try a command** like `/candidates` or `/themes`

## 🔄 Real-time Features

### Vote Notifications (Bot B)
When a student votes, Bot B automatically sends:
- Voter's matric number
- Candidate voted for
- Position
- Timestamp

### System Alerts
Automatic notifications for:
- Server startup
- Heartbeat pings (every 2 hours)
- Database connection issues
- Critical errors

## 📝 Notes

### Command Naming
- All commands use **underscores** instead of spaces
- Multiple aliases for convenience (e.g., `/votes` = `/vote_count`)
- Case-insensitive command processing

### SQL Queries
- Full SELECT support for data retrieval
- Protected against destructive queries (DROP, DELETE, etc.)
- Results formatted in readable tables
- Admin authorization required

### Limitations
- Bot B requires valid token for notifications
- Maximum message length: 4096 characters (Telegram limit)
- File uploads require manual process via storage manager

## 🛠️ Troubleshooting

### Bot Not Responding
1. Check `/bot_status` to verify bot is active
2. Verify you're using admin chat ID: 7034170196
3. Restart server if needed

### Database Errors
1. Run `/db_status` to check connection
2. Use `/heartbeat` to ping database
3. Check `/errors` for details

### Command Errors
1. Verify command syntax with `/help`
2. Check parameter format (use | separator)
3. Review `/logs` for error details

## 📞 Support

For issues or questions:
- Check this documentation
- Review error logs with `/errors`
- Check system status with `/bot_status`
- Verify database with `/db_status`

---

**All admin panel features are now accessible via Telegram commands!** 🎉
