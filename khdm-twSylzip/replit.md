# Talabati - Food Delivery Platform

## Overview

Talabati (طلباتي) is an Arabic-language food delivery application inspired by Talabat. It provides a complete ordering ecosystem with three user roles: customers who browse restaurants and place orders, restaurant administrators who manage menus and orders, and delivery personnel who handle order fulfillment. The platform also includes a super admin role for system-wide user management.

The application is a full-stack TypeScript project using React on the frontend, Express.js on the backend, and PostgreSQL with Drizzle ORM for data persistence. The UI features RTL (Right-to-Left) layout for Arabic support, styled with Tailwind CSS and shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, bundled via Vite
- **Routing**: Wouter for lightweight client-side routing with pages for home, restaurant details, checkout, orders, and role-specific admin dashboards
- **State Management**: TanStack React Query for server state caching and synchronization; React hooks for local UI state
- **UI Components**: shadcn/ui component library (New York style) built on Radix UI primitives with extensive component set
- **Styling**: Tailwind CSS with custom Talabat-inspired orange color palette (#FF5A00), CSS variables for theming, RTL layout enforced globally
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Forms**: React Hook Form with Zod resolver for validation

### Backend Architecture
- **Framework**: Express.js with TypeScript, running via tsx in development
- **API Design**: RESTful endpoints with route contracts defined in `shared/routes.ts` using Zod schemas for request/response validation
- **Authentication**: Passport.js with Local Strategy using phone number and password; session-based auth with MemoryStore (development) or connect-pg-simple (production-ready)
- **Database Access**: Drizzle ORM with PostgreSQL, schema defined in `shared/schema.ts`
- **Storage Pattern**: Repository-style `DatabaseStorage` class in `server/storage.ts` abstracting all database operations

### Data Model
- **users**: Stores all users with roles (customer, restaurant_admin, delivery_admin, super_admin), phone-based authentication
- **restaurants**: Restaurant profiles with owner reference
- **menuItems**: Menu items linked to restaurants with pricing
- **orders**: Order records with status workflow (pending → preparing → delivering → delivered/cancelled)
- **orderItems**: Line items for each order with quantity and price snapshot

### Authentication & Authorization
- **Strategy**: Session-based authentication with Passport Local Strategy
- **User Roles**: Four roles with role-based route protection and dashboard redirection
- **Session Management**: express-session with configurable store; 24-hour session expiry

### Build System
- **Development**: `npm run dev` - Vite dev server with HMR for client, tsx for server hot-reload
- **Production**: `npm run build` - Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- **Database**: `npm run db:push` - Drizzle Kit pushes schema changes to PostgreSQL
- **Shared Code**: `shared/` directory contains types, schemas, and route definitions with TypeScript path aliases (@shared/*)

### Key Design Patterns
- **API Contract**: Shared route definitions in `shared/routes.ts` with Zod schemas ensure type safety across client/server boundary
- **Cart State**: localStorage-based cart management via custom `useCart` hook with persistence
- **Query Patterns**: Custom hooks (use-auth, use-cart, use-orders, use-restaurants, use-menu) encapsulate all data fetching logic
- **Order Polling**: 5-second polling interval on orders list for real-time status updates

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connected via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries with automatic schema inference
- **drizzle-kit**: Schema migration tool using `push` strategy

### Authentication
- **Passport.js**: Authentication middleware with Local Strategy
- **express-session**: Session management middleware
- **memorystore**: In-memory session store for development
- **connect-pg-simple**: PostgreSQL session store available for production

### Frontend Libraries
- **TanStack React Query**: Server state management and caching
- **Radix UI**: Accessible component primitives (full suite installed)
- **Framer Motion**: Animation library for transitions
- **date-fns**: Date formatting with Arabic locale support
- **Wouter**: Lightweight React router

### Build Tools
- **Vite**: Frontend bundler with React plugin and HMR
- **esbuild**: Server bundling for production
- **TypeScript**: Full type coverage with strict mode