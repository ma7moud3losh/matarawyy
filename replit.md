# Matarawy - Food Delivery Platform

## Overview

Matarawy is an Arabic-language food delivery application inspired by Talabat. It provides a complete ordering ecosystem with three user roles: customers who browse restaurants and place orders, restaurant administrators who manage their menus and fulfill orders, and delivery administrators who handle order dispatch and tracking.

The platform uses a React frontend with Express backend, PostgreSQL database with Drizzle ORM, and session-based authentication with Passport.js. The UI is built with shadcn/ui components and styled with Tailwind CSS, featuring full RTL (Right-to-Left) layout support for Arabic.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled via Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, local React hooks for client state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Talabat-inspired orange color palette, RTL layout enforced via CSS
- **Animations**: Framer Motion for page transitions and micro-interactions

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schema validation
- **Authentication**: Passport.js with Local Strategy using phone number/password, session-based with MemoryStore
- **Database Access**: Drizzle ORM with PostgreSQL

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with schema defined in `shared/schema.ts`
- **Tables**: users, restaurants, menuItems, orders, orderItems with proper foreign key relationships
- **Migrations**: Managed via `drizzle-kit push`

### Authentication & Authorization
- **Strategy**: Session-based authentication with Passport Local Strategy
- **User Roles**: Three roles (customer, restaurant_admin, delivery_admin) with role-based route protection
- **Session Store**: MemoryStore for development (should use connect-pg-simple for production)

### Build System
- **Development**: Vite dev server with HMR, tsx for server execution
- **Production**: Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- **Shared Code**: Common types and schemas in `shared/` directory with path aliases

### Key Design Patterns
- **API Contract**: Shared route definitions with Zod schemas ensure type safety across client/server boundary
- **Cart State**: Local storage-based cart management via custom `useCart` hook
- **Query Patterns**: Custom hooks (use-auth, use-cart, use-orders, use-restaurants, use-menu) encapsulate data fetching logic

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database operations with `drizzle-orm` and `drizzle-zod` for schema validation

### Authentication
- **Passport.js**: Authentication middleware with `passport-local` strategy
- **express-session**: Session management with MemoryStore (development) or connect-pg-simple (production ready)

### UI Framework
- **Radix UI**: Headless UI primitives for accessible components (dialog, dropdown, tabs, etc.)
- **shadcn/ui**: Pre-built component library using Radix primitives
- **Lucide React**: Icon library

### Build & Development Tools
- **Vite**: Frontend build tool with React plugin
- **esbuild**: Server bundling for production
- **TypeScript**: Type checking across the codebase

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption (optional, defaults to "secret")