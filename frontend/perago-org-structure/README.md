# Perago Organization Structure (Frontend)

Employee hierarchy / organizational structure SPA built with Next.js, Mantine, Redux Toolkit, and React Hook Form.

## Tech Stack

- **Framework:** Next.js 16
- **UI:** Mantine, Tailwind CSS
- **State:** Redux Toolkit
- **Forms:** React Hook Form + Yup validation
- **HTTP:** Axios

## Getting Started

1. **Install dependencies:**

```bash
npm install
```

2. **Start the backend API** (required – see `backend/orga_structure/`). The API runs on `http://localhost:3000`.

3. **Run the development server:**

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) or [http://localhost:3001](http://localhost:3001) if port 3000 is used by the backend.

## API Configuration

The app calls the backend at `http://localhost:3000` (see `app/lib/api.ts`). Ensure the NestJS backend is running before using the frontend.

## Project Structure

- `app/page.tsx` – Landing page
- `app/structure/page.tsx` – Organizational structure page
- `app/components/PositionFormModal.tsx` – Create/Edit position modal
- `app/components/PositionCardList.tsx` – Position cards (no tree)
- `app/store/positionSlice.ts` – Redux slice (fetch, create, update, delete)
- `app/lib/api.ts` – Axios instance
- `app/types/position.ts` – Position type

## Pages

- `/` – Landing (hero, preview, features)
- `/structure` – Full org structure, search, add/edit positions
