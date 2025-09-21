# XLZR Discord Bot & Dashboard

## Overview

XLZR is a comprehensive Discord bot and web dashboard system designed for Discord server management and moderation. The application provides a feature-rich bot with capabilities including Roblox verification, leveling systems, warning management, embed message creation, and channel configuration. The web dashboard offers administrators an intuitive interface to configure bot settings, manage members, and monitor server activity.

The system follows a full-stack architecture with a React frontend, Express.js backend, PostgreSQL database with Drizzle ORM, and Discord.js for bot functionality. The application is built with TypeScript throughout for type safety and maintainability.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React 18 and TypeScript, utilizing Vite as the build tool and development server. The UI framework leverages shadcn/ui components built on top of Radix UI primitives, providing a modern and accessible interface. TailwindCSS handles styling with a custom dark theme optimized for Discord-like aesthetics.

**Key Frontend Decisions:**
- **React with Vite**: Chosen for fast development experience and modern build tooling over Create React App for better performance and smaller bundle sizes
- **TanStack Query**: Implements robust data fetching, caching, and synchronization between client and server
- **Wouter**: Lightweight routing solution instead of React Router to minimize bundle size
- **Component Architecture**: Modular component structure with reusable UI components, separating business logic from presentation

### Backend Architecture
The backend uses Express.js with TypeScript, providing RESTful APIs for dashboard functionality and Discord OAuth integration. The server implements session-based authentication and includes comprehensive error handling and logging middleware.

**Key Backend Decisions:**
- **Express.js**: Selected for its simplicity and extensive ecosystem, suitable for REST API development
- **Session-based Authentication**: Uses express-session with Discord OAuth for secure user authentication
- **Modular Route Structure**: Organized route handlers for different feature domains (guilds, embeds, members, warnings)
- **Storage Abstraction**: Implements an interface-based storage layer allowing for easy switching between in-memory and database storage

### Discord Bot Architecture
The Discord bot is built with discord.js v14, implementing a command-based architecture with event handlers for real-time Discord interactions. The bot supports both prefix commands and slash commands for flexibility.

**Key Bot Decisions:**
- **Command Pattern**: Organized command structure with separate files for each command type (verify, embed, warning, etc.)
- **Event-Driven Architecture**: Handles Discord events like message creation, member joins/leaves for automated responses
- **Permission Checking**: Implements role-based permission validation before command execution
- **Modular Design**: Separates concerns between commands, events, and services for maintainability

### Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema supports Discord entities (users, guilds, members) with additional features like leveling, warnings, and configuration storage.

**Key Storage Decisions:**
- **PostgreSQL**: Chosen for robust relational data handling and complex query support
- **Drizzle ORM**: Provides type-safe database operations with excellent TypeScript integration
- **Schema Design**: Normalized database structure with proper foreign key relationships
- **Migration Strategy**: Uses drizzle-kit for database schema migrations and versioning

### Authentication and Authorization
The system implements Discord OAuth 2.0 for user authentication, allowing users to log in with their Discord accounts and access servers they have administrative permissions for.

**Key Auth Decisions:**
- **Discord OAuth**: Leverages Discord's OAuth flow for seamless integration with Discord ecosystem
- **Session Management**: Server-side sessions for secure state management
- **Permission-Based Access**: Checks Discord permissions to determine dashboard access levels
- **Guild-Scoped Authorization**: Users can only access dashboard features for guilds where they have appropriate permissions

## External Dependencies

### Database Services
- **PostgreSQL**: Primary relational database for persistent data storage
- **Neon Database**: Cloud PostgreSQL provider for production deployments (configured via @neondatabase/serverless)

### Discord Integration
- **Discord.js**: Official Discord API library for bot functionality and real-time event handling
- **Discord OAuth API**: Handles user authentication and permission validation through Discord's OAuth 2.0 flow
- **Discord Bot API**: Manages bot commands, message handling, and server interactions

### Third-Party APIs
- **Roblox Users API**: Integrates with Roblox's public API for username verification and display name fetching
- **Roblox Avatar API**: Retrieves user avatar information for verification processes

### Development and Build Tools
- **Vite**: Modern build tool and development server for the React frontend
- **ESBuild**: Fast bundler for server-side code compilation and production builds
- **TailwindCSS**: Utility-first CSS framework for consistent styling and responsive design
- **PostCSS**: CSS post-processor for advanced styling features and optimization

### UI and Component Libraries
- **Radix UI**: Unstyled, accessible UI primitives for building the component system
- **shadcn/ui**: Pre-built component library based on Radix UI with consistent design patterns
- **Lucide React**: Icon library providing consistent iconography throughout the application
- **Recharts**: Chart library for displaying analytics and statistics in the dashboard

### State Management and Data Fetching
- **TanStack Query**: Powerful data synchronization and caching library for API state management
- **React Hook Form**: Form handling library with validation support
- **Zod**: Schema validation library for runtime type checking and form validation