# Overview

This is a Progressive Web Application (PWA) for street rehabilitation data collection, designed for volunteers to capture comprehensive client information with offline capabilities. The system uses a modern full-stack architecture with React/TypeScript frontend, Express.js backend, and PostgreSQL database via Drizzle ORM. The application supports offline data collection through IndexedDB, automatic syncing when connectivity returns, and photo capture functionality for client documentation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for build tooling
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with CSS variables for theming support
- **State Management**: TanStack React Query for server state with custom query client
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas
- **PWA Features**: Service worker for caching, offline capabilities via IndexedDB
- **Mobile-First**: Responsive design optimized for mobile devices with touch interfaces

## Backend Architecture  
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with structured error handling
- **File Upload**: Multer middleware for photo uploads with validation
- **Request Logging**: Custom middleware for API request/response logging
- **Development**: Vite middleware integration for hot module replacement

## Data Storage Solutions
- **Primary Database**: PostgreSQL accessed via Neon serverless driver
- **ORM**: Drizzle ORM with schema-first approach and type safety
- **Offline Storage**: IndexedDB for client-side data persistence
- **File Storage**: Local filesystem for uploaded photos
- **Session Management**: Connect-pg-simple for PostgreSQL session storage
- **Migrations**: Drizzle Kit for database schema migrations

## Authentication and Authorization
- **Volunteer Authentication**: Custom system using volunteer ID and access code
- **Session Storage**: Browser localStorage for client-side session persistence
- **Authorization Model**: Role-based access with volunteer and admin roles
- **Data Privacy**: POPI Act compliance with explicit consent tracking

## Multi-Step Data Collection
- **Form Architecture**: Multi-step wizard for comprehensive client data capture
- **Data Categories**: Personal information, current situation, family background, physical description
- **Photo Integration**: Camera capture with file validation and preview
- **Offline Support**: Form data persisted locally until connectivity allows sync
- **Validation**: Zod schemas for both client and server-side validation

## Offline Capabilities
- **Data Persistence**: IndexedDB for storing form submissions offline
- **Automatic Sync**: Background synchronization when connectivity returns
- **Conflict Resolution**: Last-write-wins strategy for data conflicts
- **Progress Tracking**: Visual indicators for sync status and offline records count
- **Connectivity Detection**: Real-time network status monitoring

# External Dependencies

## Database and ORM
- **Neon Database**: PostgreSQL serverless database hosting
- **Drizzle ORM**: Type-safe database operations and migrations
- **connect-pg-simple**: PostgreSQL session store adapter

## UI and Styling
- **Radix UI**: Unstyled, accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **shadcn/ui**: Pre-built component library built on Radix UI

## State Management and Data Fetching
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Schema validation for forms and API endpoints

## Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Integration**: Development environment plugins and runtime error handling

## File Handling and PWA
- **Multer**: Multipart form data handling for file uploads
- **Service Worker**: Browser caching and offline functionality
- **IndexedDB**: Client-side database for offline data storage
- **Web APIs**: Camera access, file system, and network status detection