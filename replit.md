# University Elections - Voters Web App

## Overview

This project is a comprehensive web-based voting system for university elections. It features distinct interfaces for voters and administrators, aiming to streamline the election process from candidate management to real-time result tabulation. The system is designed to provide a secure, efficient, and transparent platform for university elections, offering advanced administrative control and a user-friendly voting experience. Key capabilities include real-time results visualization, robust security through Supabase, and versatile deployment options.

## User Preferences

- Communication: Simple, everyday language
- Code Style: Clean, well-commented JavaScript
- No mock data: Always use real Supabase data
- Security first: Proper authentication and RLS

## System Architecture

The application employs a modern web architecture with a clear separation of concerns, leveraging Supabase for its backend services.

### UI/UX Decisions
- **Design:** Custom responsive design with gradient themes.
- **Templates:** Single-page application structure heavily utilizing modals for interactive elements.
- **Charts:** Chart.js is integrated for dynamic and clear visualization of election results.

### Technical Implementations
- **Frontend:** Built with vanilla JavaScript, HTML, and CSS, utilizing the Supabase client library for all data interactions.
- **Backend (Supabase):** PostgreSQL database with Row Level Security (RLS) policies, Supabase Auth for admin authentication, and Supabase Storage for file management (e.g., candidate photos). Custom PostgreSQL functions are used for advanced statistics.
- **Telegram Bot Integration:** A dual Telegram bot system (Bot A for commands, Bot B for notifications) provides comprehensive admin control and real-time updates. It supports over 35 commands for election management, candidate handling, voting controls, settings, database operations, and system monitoring.
- **Universal Hosting:** The application is designed for universal deployment on any Node.js platform, with serverless function architecture for Telegram API proxying and a robust heartbeat system to maintain database activity.
- **Security:** Implements Supabase Auth for admin login, RLS for data access control, environment variables for sensitive keys, CORS headers, and input validation to prevent common vulnerabilities.
- **Error Handling:** Features an enhanced error console with detailed logging, automated AI error detection, global error monitoring, and health checks.

### Feature Specifications
- **Voter Interface:** Allows students to view candidates grouped by position, with a special layout for President candidates, vote using matric number validation, and view manifestos and photos.
- **Admin Panel:** A comprehensive dashboard with 9 main sections for managing candidates, voters, election settings, viewing live results, running SQL queries, editing database tables, managing storage, and reviewing audit logs.
- **Results:** Real-time vote counts, bar charts, filtering by position, and automatic refresh. Declared winners are displayed with ranking and visual badges.
- **Election Control:** Features switches for enabling/disabling voting, setting voting schedules, and controlling result visibility.
- **Audit Logging:** Tracks all admin actions for accountability and security.
- **Data Management:** CSV export for votes and candidates, and a SQL query editor for direct database interaction.

### System Design Choices
- **Serverless Architecture:** Utilizes serverless functions (e.g., Netlify Functions, Vercel API) for efficient and scalable API interactions, particularly with the Telegram API.
- **Platform Detection:** Configurable environment variables and auto-detection for deployment platforms ensure flexibility.
- **Heartbeat System:** Client-side and server-side heartbeat mechanisms ensure continuous Supabase connection and server activity.
- **Theming:** Over 25 themes, including various dark modes, glassy effects, neon, and special themes, are available for UI customization.
- **File Structure:** Consolidated backend logic and a clean root directory for improved maintainability.

## External Dependencies

- **Supabase JS Client (v2):** For all database interactions, authentication, and storage operations.
- **Chart.js (v4.4.0):** Used for rendering interactive and real-time data visualizations in the results panel.
- **Telegram Bot API:** Integrated for administrative control and notifications via the dual bot system.
- **PostgreSQL:** The core database technology managed by Supabase, providing data storage and RLS.