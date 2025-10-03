# University Election Voting System

## Overview

This is a comprehensive web-based voting system designed for university elections. It features a dual-interface architecture with separate views for voters and administrators, integrating Telegram bots for remote management and real-time notifications. The system is built as a serverless application that can be deployed to any Node.js hosting platform.

The application manages the complete election lifecycle including candidate registration, voter validation, vote casting, real-time results tracking, and administrative controls. It emphasizes security, real-time updates, and ease of management through both web and Telegram interfaces.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Technology Stack**: Vanilla JavaScript, HTML5, and CSS3 with no frontend frameworks
- **UI Pattern**: Single-page application (SPA) with modal-based interactions
- **Dual View System**: 
  - Voter interface for students to browse candidates and cast votes
  - Admin control panel with 9+ management sections (dashboard, candidates, students, voters, settings, results, reports, storage, SQL editor)
- **Visualization**: Chart.js v4.4.0 for real-time election results and analytics
- **Theming**: 25+ customizable themes including dark modes, glassy effects, neon colors, and glowing variants
- **Responsive Design**: Mobile-first approach with custom CSS gradients

### Backend Architecture
- **Database**: Supabase (PostgreSQL) with Row Level Security (RLS) policies
- **Authentication**: Supabase Auth for admin login
- **Storage**: Supabase Storage for candidate photos and file exports
- **API Proxy**: Express.js server (v5.1.0) on port 5000 acting as middleware for Telegram API calls
- **Serverless Functions**: Platform-agnostic API endpoints (`/api/*`) for Telegram integration
- **Real-time Updates**: Client-side polling with configurable intervals
- **Heartbeat System**: Dual heartbeat (client and server) pinging database every 2 hours to maintain connection

### Database Schema
Core tables include:
- `candidates` - Candidate profiles with positions and manifestos
- `votes` - Vote records with IP tracking and timezone support
- `students` - Student registry for voter validation (matric number-based)
- `election_settings` - Global election configuration and branding
- `admin_roles` - Role-based access control
- `position_schedules` - Position-specific voting schedules
- `audit_logs` - Complete audit trail of admin actions
- `heartbeat` - Connection monitoring table

### Telegram Bot Integration
**Dual Bot System**:
- **Bot A (Command & Control)**: @ZAO_realtimebot - Handles 35+ administrative commands
  - Election management (`/status`, `/toggle_voting_on`, `/reset_election`)
  - Candidate operations (`/candidates`, `/add_candidate`, `/remove_candidate`)
  - Vote tracking (`/votes`, `/voters`, `/results`, `/analytics`)
  - System controls (`/settings`, `/themes`, `/backup`, `/db_status`)
  - Notifications (`/notify_on`, `/notify_off`)
  - Error monitoring (`/Error`, `/logs`)
  
- **Bot B (Notifications)**: Real-time voter notifications (token requires verification)

**Polling Architecture**: 
- Browser-based polling (no webhooks)
- Separate polling intervals for each bot
- Updates processed every 1 minute
- Error notifications sent to admin chat

### Security Implementation
- Supabase Row Level Security (RLS) policies on all tables
- Admin authentication via Supabase Auth
- Environment variable protection for API keys
- IP-based duplicate vote prevention
- Matric number validation for voter eligibility
- CORS configuration for cross-origin requests
- Input sanitization and validation
- Audit logging for all administrative actions

### Platform Deployment Strategy
**Universal Hosting Support**:
- Platform-agnostic design works on any Node.js 18+ environment
- Environment variable configuration for different platforms
- Currently deployed on Replit (port 5000)
- Support documented for Vercel, Netlify, Render, Railway, Fly.io
- Static file serving with Express
- Configurable API base URLs via `window.ENV`

### Error Handling & Monitoring
- Global error monitoring with detailed logging
- Enhanced error console in admin panel
- Automated AI error detection
- Telegram notifications for critical errors
- Health check endpoints
- Database connection testing
- Bot status verification

### Data Management Features
- CSV export for votes and candidates
- SQL query editor for direct database access
- File upload/download via Supabase Storage
- Database backup via Telegram commands
- Storage usage monitoring
- Audit log retention

## External Dependencies

### Core Services
- **Supabase**: Backend-as-a-Service platform providing PostgreSQL database, authentication, storage, and real-time capabilities
  - URL: `https://sawbrjcotisqhjwhrick.supabase.co`
  - Client library: `@supabase/supabase-js` v2 (CDN)
  - S3-compatible storage endpoint for file management

### Telegram Bot API
- **Bot A Token**: Command and control interface (configured)
- **Bot B Token**: Notification system (requires verification)
- **Admin Chat ID**: 7034170196
- API endpoint: `https://api.telegram.org/bot{token}/`

### Frontend Libraries
- **Chart.js v4.4.0**: Data visualization for election results and analytics (CDN)
  - UMD build for browser compatibility

### Node.js Dependencies
- **express v5.1.0**: Web server and API proxy
- **cors v2.8.5**: Cross-origin resource sharing middleware
- **node-fetch v2.7.0**: HTTP client for Telegram API requests

### Infrastructure
- **Replit**: Current hosting platform
- Port 5000 for HTTP server
- Environment variables for sensitive configuration