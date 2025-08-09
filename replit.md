# MediGo - Mobile Hospital Assistant

## Overview

MediGo is a comprehensive mobile healthcare assistant application designed to streamline the patient journey from home to hospital. The app provides voice-driven symptom checking, hospital recommendations, indoor navigation, and queue management capabilities. Built as a full-stack Progressive Web App (PWA), it offers offline functionality and a mobile-first user experience optimized for healthcare environments.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui with Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom design tokens for consistent theming
- **State Management**: React Query (TanStack Query) for server state management and caching
- **PWA Features**: Service worker implementation for offline capability and app-like experience

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript for end-to-end type safety
- **Build System**: Vite for fast development and optimized production builds
- **File Processing**: Multer for handling file uploads (ID cards, insurance documents)

### Data Storage Solutions
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL configured for production use
- **Development Storage**: In-memory storage implementation for development/testing
- **Schema Management**: Shared schema definitions between client and server

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store
- **File Upload Security**: File type validation and size limits for document processing
- **API Security**: Input validation using Zod schemas

### User Interface Design Patterns
- **Mobile-First**: Responsive design optimized for mobile devices
- **Voice Integration**: Speech recognition and synthesis for accessibility
- **Progressive Enhancement**: Graceful degradation when advanced features are unavailable
- **Component Library**: Modular, reusable UI components with consistent design language

### Key Application Features
- **Voice-Guided Symptom Assessment**: Real-time speech recognition for symptom input
- **AI-Powered Triage**: Symptom analysis with urgency classification and specialty recommendations
- **Hospital Discovery**: Location-based hospital recommendations with real-time availability
- **Indoor Navigation**: NFC-enabled step-by-step guidance within hospital premises
- **Queue Management**: Real-time position tracking and wait time estimates
- **Family Member Management**: Multi-user registration and management capabilities

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Query for frontend framework
- **Routing**: Wouter for client-side navigation
- **Build Tools**: Vite, TypeScript, PostCSS, Autoprefixer for development and build process

### Database and ORM
- **Database Driver**: @neondatabase/serverless for PostgreSQL connectivity
- **ORM**: Drizzle ORM with drizzle-kit for migrations and schema management
- **Session Storage**: connect-pg-simple for PostgreSQL session management

### UI and Styling
- **Component Library**: Radix UI primitives for accessible base components
- **Styling**: Tailwind CSS for utility-first styling approach
- **Icons**: Lucide React for consistent iconography
- **Utility Libraries**: clsx, tailwind-merge for conditional styling

### Voice and Media Processing
- **Speech APIs**: Web Speech API for voice recognition and synthesis
- **File Processing**: Multer for handling document uploads and processing
- **Date Handling**: date-fns for date manipulation and formatting

### Development and Deployment
- **Type Checking**: TypeScript with strict configuration
- **Code Execution**: tsx for TypeScript execution in development
- **Build Optimization**: esbuild for server-side bundling
- **PWA Tools**: Custom service worker for offline functionality

### Third-Party Integrations
- **Geolocation Services**: Browser Geolocation API for location-based features
- **NFC Communication**: Web NFC API for indoor navigation (where supported)
- **Real-time Updates**: Polling-based queue status updates with configurable intervals