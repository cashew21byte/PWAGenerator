# Sun True Bearing - Celestial Navigation PWA

## Overview

Sun True Bearing is a Progressive Web Application (PWA) designed for celestial navigation calculations. It provides offline-capable tools for determining true bearings of celestial objects including the sun, moon, and various stars. The application is specifically built for marine navigation and astronomy enthusiasts who need accurate bearing calculations in environments with limited or no internet connectivity.

The application features a modern React-based frontend with a comprehensive celestial calculation engine, local data storage for calculation history, and full PWA capabilities including offline functionality through service workers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a modern React stack with TypeScript for type safety and enhanced developer experience. The frontend is built using Vite as the build tool, providing fast development and optimized production builds. The UI components are based on shadcn/ui, which provides a consistent design system built on top of Radix UI primitives and styled with Tailwind CSS.

Key frontend architectural decisions:
- **React with TypeScript**: Chosen for component-based architecture and type safety
- **Vite**: Selected for fast development server and optimized builds
- **Wouter**: Lightweight client-side routing solution
- **TanStack Query**: For state management and data fetching
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **shadcn/ui**: Pre-built accessible components with consistent styling

### Component Structure
The application follows a modular component architecture with clear separation of concerns:
- UI components are located in `client/src/components/ui/`
- Feature-specific components are in `client/src/components/`
- Page components are organized in `client/src/pages/`
- Shared utilities and calculations are in `client/src/lib/`

### Backend Architecture
The backend uses Express.js with TypeScript, providing a minimal API surface. The current implementation includes basic routing infrastructure with a storage abstraction layer. The backend is designed to be lightweight since most functionality operates client-side for offline capability.

Key backend decisions:
- **Express.js**: Lightweight and flexible web framework
- **TypeScript**: Type safety across the entire stack
- **Storage abstraction**: Interface-based storage design allowing for easy database integration

### Data Storage Solutions
The application implements a hybrid storage approach optimized for offline functionality:

**Client-Side Storage**:
- **LocalStorage**: Used for user preferences, calculation history (logbook), and PWA state
- **Service Worker Cache**: Stores application assets for offline functionality
- **In-Memory State**: React state management for active calculations and UI state

**Server-Side Storage**:
- **PostgreSQL with Drizzle ORM**: Configured for future user data and synchronization
- **Neon Database**: Cloud PostgreSQL provider for serverless deployment
- **Memory Storage**: Current fallback implementation for development

The storage layer uses an interface-based design (`IStorage`) that allows switching between different storage backends without changing application logic.

### PWA Implementation
The application is built as a full PWA with comprehensive offline capabilities:

**Service Worker Strategy**:
- Static asset caching for offline application shell
- Runtime caching for dynamic content
- Cache-first strategy with network fallback
- Automatic cache management and updates

**Installation and Updates**:
- Automatic update detection and user notification
- Cross-platform installation prompts
- iOS Safari specific installation guidance
- Update application without losing user data

### Celestial Calculation Engine
The core calculation engine is implemented entirely client-side for offline capability:

**Astronomical Calculations**:
- Solar position calculations using astronomical algorithms
- Star position calculations with proper motion corrections
- Coordinate system conversions (equatorial to horizontal)
- Local hour angle and declination computations

**Navigation Features**:
- True bearing calculations
- Magnetic bearing corrections
- Multiple celestial object support (Sun, Moon, major stars)
- Geographic coordinate input with validation

### External Dependencies

**Frontend Dependencies**:
- **@radix-ui/***: Accessible UI primitives for complex components
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing for single-page application
- **date-fns**: Date manipulation and formatting utilities
- **class-variance-authority**: Component variant management
- **tailwindcss**: Utility-first CSS framework

**Backend Dependencies**:
- **express**: Web application framework
- **drizzle-orm**: Type-safe SQL ORM
- **@neondatabase/serverless**: PostgreSQL database driver
- **drizzle-zod**: Schema validation integration

**Development Dependencies**:
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **tailwindcss**: CSS processing
- **@replit/vite-plugin-***: Replit-specific development tools

**PWA Dependencies**:
- Service Worker API (native browser)
- Web App Manifest (native browser)
- Cache API (native browser)
- Geolocation API (native browser)

The application is designed to minimize external API dependencies, with all core functionality working offline through cached data and client-side calculations.