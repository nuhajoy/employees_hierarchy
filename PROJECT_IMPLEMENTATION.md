# Employee Hierarchy / Organizational Structure - Project Documentation

This document covers the full implementation for interview prep: code meaning, logic, steps, and how each requirement is met.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Requirements Mapping](#2-requirements-mapping)
3. [Architecture & Separation of Concerns](#3-architecture--separation-of-concerns)
4. [Backend (NestJS)](#4-backend-nestjs)
5. [Frontend (Next.js + React)](#5-frontend-nextjs--react)
6. [Implementation Steps](#6-implementation-steps)
7. [NestJS Learning Resources](#7-nestjs-learning-resources)
8. [Running the Project](#8-running-the-project)

---

## 1. Project Overview

**What it does:** A full-stack app for managing organization employee hierarchy. Users can create, read, update, and delete positions (roles) in a tree structure (CEO at root, others report to a parent).

**Tech Stack:**
- **Backend:** NestJS 11, TypeORM, MySQL
- **Frontend:** Next.js 16, React 19, Mantine UI, Tailwind CSS, Redux Toolkit, React Hook Form, Yup, Axios

---

## 2. Requirements Mapping

| Requirement | Implementation |
|-------------|----------------|
| **a. Insert new position** | `POST /positions` – CreatePositionDto (name, description, parentId) |
| **b. Update position** | `PATCH /positions/:id` – UpdatePositionDto |
| **c. Get single position** | `GET /positions/:id` |
| **d. Get full hierarchy tree** | `GET /positions` – Returns nested tree |
| **e. Get all children of a position** | `GET /positions/:id/children` |
| **f. Remove position** | `DELETE /positions/:id` – Only if no children |
| **Hierarchical parent-child** | Position entity with `parent` (ManyToOne) and `children` (OneToMany) |
| **CEO root, no parent** | `parentId` null = root |
| **Unit tests for controller** | `app.controller.spec.ts` – Add position controller tests |
| **REST API, Swagger** | Swagger at `/api` |
| **SPA: routing, API, state** | Next.js routing, Axios, Redux Toolkit |
| **Mantine, Tailwind, Redux, RHF, Yup, Axios** | All used in frontend |
| **Tree mode display** | Card list and modal with hierarchy breadcrumb |

---

## 3. Architecture & Separation of Concerns

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
│  Pages → Components → Redux (API calls) → Axios → API   │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                    Backend (NestJS)                      │
│  Controller → Service → Repository (TypeORM) → MySQL    │
└─────────────────────────────────────────────────────────┘
```

- **Controller:** HTTP layer, DTOs, validation
- **Service:** Business logic (create, update, tree building)
- **Repository:** Data access (TypeORM)
- **Frontend:** UI, forms, state management, API calls

---

## 4. Backend (NestJS)

### 4.1 Project Structure

```
backend/orga_structure/
├── src/
│   ├── main.ts                 # Bootstrap, CORS, Swagger
│   ├── app.module.ts           # Root module, TypeORM, PositionModule
│   ├── app.controller.ts       # Hello world (default)
│   ├── app.service.ts          # Default service
│   └── position/
│       ├── position.module.ts  # Position feature module
│       ├── position.controller.ts   # REST endpoints
│       ├── position.service.ts      # Business logic
│       ├── position.entity.ts       # TypeORM entity
│       └── dto/
│           ├── create-position.dto.ts
│           └── update-position.dto.ts
└── package.json
```

### 4.2 What Each File Does

#### `main.ts`
- Creates NestJS app
- Enables CORS (frontend origins: localhost:3000, 3001, 3002)
- Uses `ValidationPipe` (whitelist, transform, forbidNonWhitelisted)
- Sets up Swagger at `/api`
- Starts on port 3000

#### `app.module.ts`
- Imports `TypeOrmModule.forRoot()` – connects to MySQL (localhost:8889)
- Entities loaded from `*.entity.ts`
- `synchronize: true` – auto-creates/updates tables
- Imports `PositionModule`

#### `position.entity.ts`
- **Table:** `position`
- Columns: `id` (UUID), `name`, `description`, `parentId` (FK)
- `@ManyToOne` to `Position` (parent)
- `@OneToMany` to `Position[]` (children)
- Self-referential: each row can have a parent row in the same table

#### `create-position.dto.ts`
- Validates create payload
- `name` – required string
- `description` – optional string
- `parentId` – optional UUID (null = root/CEO)

#### `update-position.dto.ts`
- Extends `PartialType(CreatePositionDto)` – all fields optional

#### `position.controller.ts`
- `POST /positions` – create
- `GET /positions` – full tree
- `GET /positions/:id` – one position
- `GET /positions/:id/children` – children of a position
- `PATCH /positions/:id` – update
- `DELETE /positions/:id` – delete (only if no children)

#### `position.service.ts`
- **create:** Validates parent, saves position
- **findAllTree:** Loads all with relations, builds tree (roots = no parent)
- **findOne:** Single position
- **findChildren:** Positions where parent = id
- **update:** Loads position, merges DTO, handles parent change
- **remove:** Fails if has children; otherwise deletes

---

## 5. Frontend (Next.js + React)

### 5.1 Project Structure

```
frontend/perago-org-structure/
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout, Mantine, Redux
│   ├── structure/
│   │   └── page.tsx          # Org structure page (Get Started)
│   ├── components/
│   │   ├── PositionCardList.tsx    # Card grid (no tree)
│   │   ├── PositionFormModal.tsx   # Create/Edit modal
│   │   ├── PositionTree.tsx        # Tree view (optional)
│   │   └── ReduxProvider.tsx       # Redux provider
│   ├── store/
│   │   ├── index.ts          # Redux store
│   │   ├── hooks.ts          # useAppDispatch, useAppSelector
│   │   └── positionSlice.ts  # Async thunks + slice
│   ├── lib/
│   │   └── api.ts            # Axios instance (baseURL)
│   └── types/
│       └── position.ts       # Position interface
└── package.json
```

### 5.2 What Each File Does

#### `lib/api.ts`
- Axios instance with `baseURL: "http://localhost:3000"` (backend)
- All API calls use this instance

#### `types/position.ts`
```ts
interface Position {
  id: string;
  name: string;
  description?: string;
  parent?: { id: string; name: string } | null;
  children?: Position[];
}
```

#### `store/positionSlice.ts`
- **State:** `tree`, `status`, `error`
- **Async Thunks:**
  - `fetchTree` → GET /positions
  - `createPosition` → POST /positions
  - `updatePosition` → PATCH /positions/:id
  - `deletePosition` → DELETE /positions/:id
- **Reducers:** Handle pending, fulfilled, rejected for each thunk

#### `store/hooks.ts`
- `useAppDispatch` – typed dispatch
- `useAppSelector` – typed selector

#### `components/PositionFormModal.tsx`
- **Purpose:** Create or edit a position
- **Form:** React Hook Form + Yup validation
- **Fields:** Name (required), Description, Reports To (parent)
- **Hierarchy display:** Breadcrumb (e.g. CEO > CTO > Project Manager) when editing
- **Parent options:** Flattened tree (all positions) for Select
- **Actions:** Create/Update, Delete (only in edit mode)

#### `components/PositionCardList.tsx`
- **Purpose:** Show positions as cards (no tree lines)
- Each card: Avatar, Name, Description/Role, Reports to
- Flattens tree for flat grid display
- `onSelect` opens edit modal

#### `page.tsx` (Landing)
- Header, Hero, Interactive Structure Preview, Features, Footer
- Get Started → `/structure`
- Preview uses PositionCardList, Refresh, View Full Structure

#### `structure/page.tsx`
- Nav: Logo, search, Hierarchy/Directory/Analytics, Add Position
- Main: "Organizational Structure" + PositionCardList
- Search filters positions by name/description
- Add Position and card click open PositionFormModal

---

## 6. Implementation Steps (How It Was Built)

1. **Backend**
   - NestJS project + TypeORM + MySQL
   - Position entity (id, name, description, parent)
   - DTOs with class-validator
   - Service: create, update, delete, findOne, findChildren, findAllTree
   - Controller: REST routes
   - Swagger
   - Unit tests for controller

2. **Frontend**
   - Next.js + Mantine + Tailwind
   - Redux store + positionSlice (fetchTree, create, update, delete)
   - API layer (Axios)
   - Position type
   - PositionFormModal (RHF + Yup)
   - PositionCardList (flat cards)
   - Landing page + Structure page
   - Routing: `/` → landing, `/structure` → org chart

3. **Polish**
   - Edit modal design + hierarchy breadcrumb
   - Search on structure page
   - Notifications
   - Loading states

---

## 7. NestJS Learning Resources

### Video Courses (for beginners)

1. **NestJS Official**
   - [NestJS - The Complete Developer's Guide](https://www.udemy.com/course/nestjs-the-complete-developers-guide/) – Stephen Grider
   - [NestJS Zero to Hero](https://www.youtube.com/results?search_query=nestjs+zero+to+hero) – YouTube

2. **YouTube**
   - “NestJS crash course” – Traversy Media
   - “NestJS tutorial for beginners” – Academind
   - “NestJS full course” – freeCodeCamp

3. **Docs**
   - [docs.nestjs.com](https://docs.nestjs.com) – Controllers, Providers, Modules, TypeORM

### Main Concepts for This Project

- **Module:** Groups controllers and services (PositionModule)
- **Controller:** HTTP routes, DTOs
- **Service:** Injectable business logic
- **Repository:** TypeORM data access
- **DTO + ValidationPipe:** Validates input
- **Dependency Injection:** Nest injects services into controllers

---

## 8. Running the Project

### Backend
```bash
cd backend/orga_structure
npm install
# Ensure MySQL is running (MAMP or local) and DB orga_structure exists
npm run start:dev
```
- API: http://localhost:3000
- Swagger: http://localhost:3000/api

### Frontend
```bash
cd frontend/perago-org-structure
npm install
npm run dev
```
- App: http://localhost:3001 (or 3002 if 3001 is taken)

**Note:** Backend uses port 3000. Frontend `api.ts` baseURL is `http://localhost:3000`. Start backend first. If Next.js also uses 3000, run it with `npm run dev -- -p 3001` so frontend uses port 3001.

---

## Appendix: Key Interview Points

- **Separation of concerns:** Controller → Service → Repository
- **Parent-child hierarchy:** Self-referential entity
- **Tree building:** Load all with relations, build roots and children in memory
- **Delete restriction:** Positions with children cannot be deleted
- **Frontend state:** Redux for tree; thunks for async API
- **Form handling:** React Hook Form + Yup; Mantine inputs
- **Type safety:** TypeScript on both backend and frontend
