# Employee Hierarchy / Organizational Structure

Full-stack web application for registering and managing an organization's employee hierarchy. Built to meet requirements for a REST API (NestJS) and SPA (Next.js) with hierarchical positions, tree display, and full CRUD.

---

## Table of Contents

1. [Requirements & Implementation](#1-requirements--implementation)
2. [Tech Stack](#2-tech-stack)
3. [Architecture](#3-architecture)
4. [Backend (NestJS) – Code & Logic](#4-backend-nestjs--code--logic)
5. [Frontend (Next.js) – Code & Logic](#5-frontend-nextjs--code--logic)
6. [Data Flow & API Usage](#6-data-flow--api-usage)
7. [How to Run](#7-how-to-run)

---

## 1. Requirements & Implementation

### API Requirements

| Requirement | Implementation |
|-------------|----------------|
| **a. Insert new employee position/role** | `POST /positions` with body `{ name, description?, parentId? }`. Every position has at least Name, Description, and Reports To (managing position). |
| **b. Update previously saved position at any time** | `PATCH /positions/:id` with partial body. Service loads position, merges DTO, updates parent if provided, saves. |
| **c. Get single position/role detail** | `GET /positions/:id`. Returns one position or 404. |
| **d. Get all positions in hierarchy (tree)** | `GET /positions`. Returns nested tree: roots (no parent) with `children` arrays, unlimited depth. |
| **e. Get all children of a specific position** | `GET /positions/:id/children`. Returns direct children only. |
| **f. Remove position based on hierarchy** | `DELETE /positions/:id`. Allowed only when position has no children; otherwise 400. |
| **Model: id (GUID), name, description, parentId** | Entity uses UUID `id`, `name`, `description`, and `parent` relation (stored as parentId in DB). |
| **CEO at top; every other position reports to one** | Root positions have `parentId` null; all others have exactly one parent via `parentId`. |
| **REST API, NestJS ≥9, PostgreSQL/SQL Server** | NestJS 11, REST endpoints. DB used: MySQL (TypeORM); same logic applies for PostgreSQL/SQL Server. |
| **Separation of concerns, maintainability** | Controller → Service → Repository; DTOs and validation at edge. |
| **Test API with Postman/Swagger** | Swagger UI at `http://localhost:3000/api`. |

### SPA Requirements

| Requirement | Implementation |
|-------------|----------------|
| **Create employee position/role** | "Add Position" opens modal; form submits to `POST /positions` via Redux thunk. |
| **Hierarchical parent–child (e.g. CEO root, CFO child of CEO)** | Same model; UI shows "Reports To" and hierarchy breadcrumb in edit modal. |
| **Get and list positions in tree mode, unlimited n** | Backend returns tree; frontend shows as card list (flattened) and/or hierarchy path in modal. |
| **Click list item to get one position and update/delete** | Clicking a card opens modal with that position; form updates via `PATCH`, button deletes via `DELETE`. |
| **Routing, API calls, state management** | Next.js App Router (`/`, `/structure`); Axios for HTTP; Redux Toolkit for tree state and async actions. |
| **Interactive layout (good UI/UX)** | Mantine components, Tailwind, landing + structure page, modals, notifications. |
| **Forms: React Hook Form + validation** | PositionFormModal uses React Hook Form with Yup schema (name required, description/parentId optional). |
| **Mantine, Tailwind, Redux Toolkit, Axios, React Hook Form** | All used as specified. |

---

## 2. Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Backend** | NestJS 11, TypeORM, MySQL, class-validator, Swagger |
| **Frontend** | Next.js 16, React 19, Mantine UI, Tailwind CSS, Redux Toolkit, React Hook Form, Yup, Axios |
| **API contract** | REST; JSON request/response |

---

## 3. Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js)                          │
│  Pages (/, /structure) → Components (Modal, CardList)              │
│  → Redux (fetchTree, createPosition, updatePosition, deletePosition)│
│  → Axios (api.ts) → HTTP → Backend                                 │
└──────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────┐
│                        BACKEND (NestJS)                            │
│  Controller (positions) → Service (business logic)                 │
│  → TypeORM Repository → MySQL (position table)                    │
└──────────────────────────────────────────────────────────────────┘
```

- **Backend:** Controller handles HTTP and DTOs; Service implements create/update/delete/tree/children; TypeORM maps entity to DB.
- **Frontend:** Components dispatch Redux thunks; thunks call Axios; responses update Redux state; UI reads from state.

---

## 4. Backend (NestJS) – Code & Logic

### 4.1 Project Structure

```
backend/orga_structure/
├── src/
│   ├── main.ts                      # Bootstrap, CORS, Swagger, ValidationPipe
│   ├── app.module.ts                # TypeORM root config, PositionModule
│   └── position/
│       ├── position.module.ts       # Registers controller, service, entity
│       ├── position.controller.ts   # REST routes
│       ├── position.service.ts      # Business logic
│       ├── position.entity.ts       # TypeORM entity (DB table)
│       └── dto/
│           ├── create-position.dto.ts
│           └── update-position.dto.ts
└── package.json
```

### 4.2 main.ts – Bootstrap

- **NestFactory.create(AppModule):** Builds the app from root module.
- **enableCors:** Allows origins `localhost:3000, 3001, 3002` and methods GET/POST/PATCH/DELETE so the frontend can call the API.
- **ValidationPipe (global):**  
  - `whitelist: true` – strips properties not in the DTO.  
  - `transform: true` – coerces types (e.g. query/body to DTO types).  
  - `forbidNonWhitelisted: true` – returns 400 if extra properties are sent.  
  So every request body is validated and shaped by the DTOs.
- **Swagger:** DocumentBuilder sets title/description/version; SwaggerModule mounts UI at `/api`.
- **listen(3000):** API runs on port 3000.

### 4.3 app.module.ts – Root Module

- **TypeOrmModule.forRoot({ ... }):** Connects to MySQL (host, port, user, password, database).  
  - `entities: [__dirname + '/**/*.entity{.ts,.js}']` – loads all entities (here, `Position`).  
  - `synchronize: true` – in dev, schema is created/updated from entities (no migrations in this setup).  
  - `logging: true` – SQL is printed in the terminal.
- **PositionModule:** Imports the position feature (controller, service, entity).

### 4.4 position.entity.ts – Data Model

- **@Entity():** Maps to table `position`.
- **id:** `@PrimaryGeneratedColumn('uuid')` – GUID primary key.
- **name:** `@Column({ length: 255 })` – required string.
- **description:** `@Column({ type: 'text', nullable: true })` – optional.
- **parent:** `@ManyToOne(() => Position, p => p.children, { nullable: true, onDelete: 'SET NULL' })` – optional; self-reference to another Position. DB stores `parentId`. On parent delete, FK is set to NULL.
- **children:** `@OneToMany(() => Position, p => p.parent)` – inverse of parent; not a DB column, used in code to build tree.

So: one table; each row can reference another row as parent; requirement “every position reports to one except CEO” is enforced by allowing `parent` to be null (CEO) or set (everyone else).

### 4.5 create-position.dto.ts – Create Payload

- **name:** `@IsString() @IsNotEmpty()` – required.
- **description:** `@IsString() @IsOptional()` – optional.
- **parentId:** `@IsOptional() @IsUUID()` – optional; when absent or null, position is root (e.g. CEO).

ValidationPipe uses these decorators; invalid bodies get 400 before reaching the service.

### 4.6 update-position.dto.ts – Update Payload

- **PartialType(CreatePositionDto):** All fields optional. So we can send only `name`, or only `parentId`, etc.

### 4.7 position.controller.ts – HTTP Layer

- **@Controller('positions'):** Base path `/positions`.
- **POST /** – `create(@Body() dto: CreatePositionDto)` → delegates to `service.create(dto)` (requirement a).
- **GET /** – `findAll()` → `service.findAllTree()`; returns full tree (requirement d).
- **GET /:id** – `findOne(@Param('id') id)` → `service.findOne(id)` (requirement c).
- **GET /:id/children** – `findChildren(@Param('id') id)` → `service.findChildren(id)` (requirement e).  
  Note: route order matters; more specific `:id/children` must be registered so it is matched before generic `:id`.
- **PATCH /:id** – `update(@Param('id') id, @Body() dto)` → `service.update(id, dto)` (requirement b).
- **DELETE /:id** – `remove(@Param('id') id)` → `service.remove(id)` (requirement f).

No business logic in controller; only HTTP and delegation.

### 4.8 position.service.ts – Business Logic

- **create(dto):**  
  - Builds entity from `name`/`description`.  
  - If `parentId` is set, loads parent; if not found throws NotFoundException; else sets `position.parent = parent`.  
  - Saves and returns. So “managing position” is enforced by parent.

- **findAllTree():**  
  - `find({ relations: ['parent', 'children'] })` loads all rows with parent and children.  
  - Builds in-memory tree: map by id; for each node, if it has a parent, push it into `parent.children`; otherwise push into `roots`.  
  - Returns roots. Frontend gets nested structure (unlimited depth).

- **findOne(id):** Loads one by id; throws NotFoundException if missing.

- **findChildren(id):** `find({ where: { parent: { id } } })` – direct children only.

- **update(id, dto):**  
  - Loads position; applies `name`/`description` from dto.  
  - If `parentId` is in dto: null → set parent to null; otherwise load parent and set.  
  - Saves. So “update at any time” is supported.

- **remove(id):**  
  - Loads position; gets children.  
  - If any children exist, throws BadRequestException (“has children, reassign first”).  
  - Otherwise removes. So “remove based on hierarchy” = only when no children.

---

## 5. Frontend (Next.js) – Code & Logic

### 5.1 Project Structure

```
frontend/perago-org-structure/
├── app/
│   ├── layout.tsx           # MantineProvider, Notifications, ReduxProvider
│   ├── page.tsx             # Landing: hero, preview, features, footer
│   ├── structure/
│   │   └── page.tsx         # Org structure page: nav, search, cards, modal
│   ├── components/
│   │   ├── ReduxProvider.tsx
│   │   ├── PositionFormModal.tsx   # Create/Edit form + hierarchy breadcrumb
│   │   ├── PositionCardList.tsx   # Grid of position cards
│   │   └── PositionTree.tsx       # Optional tree view (Mantine Tree)
│   ├── store/
│   │   ├── index.ts         # configureStore with positionReducer
│   │   ├── hooks.ts         # useAppDispatch, useAppSelector
│   │   └── positionSlice.ts # tree state + fetch/create/update/delete thunks
│   ├── lib/
│   │   └── api.ts           # Axios instance baseURL backend
│   └── types/
│       └── position.ts      # Position interface (id, name, description, parent, children)
└── package.json
```

### 5.2 layout.tsx – Root Layout

- Wraps app with **MantineProvider** (theme/components), **Notifications** (toast container), and **ReduxProvider** (Redux store). So every page has Mantine UI, notifications, and Redux.

### 5.3 lib/api.ts – HTTP Client

- **axios.create({ baseURL: 'http://localhost:3000', headers: { 'Content-Type': 'application/json' } }):** All requests go to the NestJS API. Components never call fetch directly; they use Redux thunks that use this client.

### 5.4 types/position.ts – Frontend Model

- **Position:** `id`, `name`, `description?`, `parent?: { id, name } | null`, `children?: Position[]`. Matches backend tree shape so that `GET /positions` can be typed as `Position[]`.

### 5.5 store/positionSlice.ts – State & API

- **State:** `tree: Position[]`, `status: 'idle' | 'loading' | 'succeeded' | 'failed'`, `error: string | null`.
- **fetchTree:** GET `/positions`; on success saves `action.payload` into `tree`; sets status/error (loading/fulfilled/rejected). Used on app load and after create/update/delete to refresh the list.
- **createPosition:** POST `/positions` with `{ name, description?, parentId? }`; payload normalized so description/parentId are undefined when null (avoids type issues).
- **updatePosition:** PATCH `/positions/:id` with `{ id, name?, description?, parentId? }`.
- **deletePosition:** DELETE `/positions/:id`.
- **extraReducers:** For create/update/delete fulfilled we don’t mutate tree here; the UI dispatches `fetchTree()` after success so tree stays in sync. So “list in tree mode” and “update/delete at any time” are implemented by: do mutation → refetch tree → UI re-renders from new tree.

### 5.6 store/hooks.ts – Typed Redux Hooks

- **useAppDispatch / useAppSelector:** Typed with the store so dispatch accepts thunk actions and selectors know state shape. Used in pages and PositionFormModal.

### 5.7 components/PositionFormModal.tsx – Create/Edit Form

- **Props:** `opened`, `onClose`, `position | null`. `position === null` ⇒ create; otherwise edit.
- **Redux:** Reads `tree` and `status` from store; dispatches `createPosition`, `updatePosition`, `deletePosition`, `fetchTree`.
- **Helpers:**  
  - `flattenTree(tree)` – flattens nested tree to one array for the “Reports To” dropdown (all positions).  
  - `getHierarchyPath(tree, position.id)` – returns array of names from root to current position (e.g. `['CEO','CTO','Project Manager']`) for the breadcrumb.
- **Form:** React Hook Form with Yup schema: name required min 2, description and parentId nullable. Resolver typed as `Resolver<PositionFormValues>` to satisfy TypeScript. Default values: name `''`, description/parentId `null`.
- **When opened:** useEffect resets form: if `position` then set name, description, parentId from position; else clear. So every open shows correct state.
- **Select “Reports To”:** Options from `flattenTree` (excluding current position); value from `watch('parentId')`; onChange calls `setValue('parentId', val ?? null)`. So “managing position” is chosen from the full hierarchy.
- **Submit:** If edit, build payload `{ id, name, description ?? undefined, parentId ?? undefined }` and dispatch `updatePosition(payload)`. If create, dispatch `createPosition({ name, description ?? undefined, parentId ?? undefined })`. Then `fetchTree()` and `onClose()`. Errors shown via notifications.
- **Delete:** Only when editing; confirm then `deletePosition(position.id)`, then `fetchTree()` and `onClose()`. So “click list and update/delete” is satisfied by opening this modal from a card and using Update/Delete here.
- **UI:** Modal title with icon; when editing, “Position in Hierarchy” section with breadcrumb badges; Stack of inputs; Divider; primary button “Update Position” / “Create Position”, secondary “Delete Position”. Loading overlay when status is loading.

### 5.8 components/PositionCardList.tsx – List of Positions

- **Props:** `data: Position[]` (tree), `onSelect: (position) => void`.
- **Flattens tree** (same recursive walk as backend tree) so we can show a simple grid. Each item is a card: avatar, name, description/role, “Reports to: X” when parent exists.
- **Click:** Calls `onSelect(position)` so parent can open PositionFormModal with that position. So “click on list and get one position and update/delete” is: click card → modal opens with that position → user can update or delete.

### 5.9 app/page.tsx – Landing Page

- **Header:** Logo, nav links.  
- **Hero:** Headline, description, “Get Started” button that links to `/structure`.  
- **Interactive Structure Preview:** Uses same Redux tree; shows PositionCardList (or empty state), “Refresh” (dispatches fetchTree), “View Full Structure” link to `/structure`. So landing shows a preview of the same hierarchy.  
- **Features:** Static feature cards.  
- **Footer:** Logo, copyright, links.  
- **Modal:** PositionFormModal is rendered here (and/or on structure page); opened when user adds/edits from preview. So routing and “interactive layout” are satisfied.

### 5.10 app/structure/page.tsx – Organization Structure Page

- **State:** `activeTab` (Hierarchy/Directory/Analytics), `search`, `modalOpened`, `selectedPosition`.
- **On mount:** `dispatch(fetchTree())` so tree is loaded.
- **Search:** Filters tree client-side by name/description (recursive filter); filtered result is passed to PositionCardList. So “list positions” is implemented with optional search.
- **Tabs:** Hierarchy/Directory show card list; Analytics shows placeholder.
- **“Add Position”:** Sets `selectedPosition = null`, opens modal ⇒ create flow.
- **Card click:** Sets `selectedPosition = position`, opens modal ⇒ edit flow.
- **Nav:** Logo (link to `/`), search input, tabs, Add Position button. So “routing, API call, state management” and “interactive page layout” are all used here.

---

## 6. Data Flow & API Usage

- **Page load (e.g. /structure):** Component mounts → dispatch(fetchTree()) → GET /positions → backend returns tree → Redux sets state.positions.tree → PositionCardList receives tree and renders cards.
- **Create:** User opens modal (no position) → fills form → submit → dispatch(createPosition({ name, description?, parentId? })) → POST /positions → backend creates row, returns position → frontend dispatches fetchTree() → list updates.
- **Edit:** User clicks card → modal opens with position → form reset with position data → user changes and submits → dispatch(updatePosition({ id, ... })) → PATCH /positions/:id → backend updates → fetchTree() → list updates.
- **Delete:** User clicks Delete in modal → confirm → dispatch(deletePosition(id)) → DELETE /positions/:id → backend checks children; if none, deletes → frontend fetchTree() → list updates.
- **Single position / children:** GET /positions/:id and GET /positions/:id/children are implemented in backend and testable via Swagger/Postman; frontend currently uses the full tree and finds position/children in memory. They can be wired to detail views or extra endpoints if needed.

---

## 7. How to Run

### Backend

```bash
cd backend/orga_structure
npm install
# Ensure MySQL is running; create database 'orga_structure' if needed
# Update app.module.ts with your DB host/port/user/password if different
npm run start:dev
```

- API: **http://localhost:3000**  
- Swagger: **http://localhost:3000/api**

### Frontend

```bash
cd frontend/perago-org-structure
npm install
npm run dev
```

- If port 3000 is taken by backend, Next.js may use 3001 (or run `npm run dev -- -p 3001`).
- Open **http://localhost:3000** or **http://localhost:3001** and use “Get Started” or “View Full Structure” to open the structure page.

### Verify Requirements

- **a–f:** Use Swagger at `/api` to call POST/GET/PATCH/DELETE and GET /positions/:id/children.
- **SPA:** Use the app to add positions, set “Reports To”, refresh tree, click cards to edit/delete, and see hierarchy breadcrumb in the modal.

This README and the code together document the full backend and frontend logic and how they satisfy the given requirements for the project.
