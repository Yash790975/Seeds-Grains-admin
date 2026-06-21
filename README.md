# Seeds & Grains Export — Admin Panel

React.js + JavaScript (no TypeScript) admin panel for the Seeds & Grains Export backend.

## Tech Stack

- React 18 (JavaScript only — zero `.ts`/`.tsx` files)
- React Router v6
- Tailwind CSS v3
- react-hot-toast
- lucide-react (icons)
- Vite

## Getting Started

```bash
npm install
npm run dev      # starts on http://localhost:5173
```

Configure your backend URL in `.env.development` (already points to `http://localhost:5000/api` by default, matching the seeds-backend project):

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_IMAGE_BASE_URL=http://localhost:5000
```

For production, edit `.env.production` with your deployed backend URL before running `npm run build`.

## Architecture

```
config.js   ->  client.js  ->  fetchHelper.js  ->  src/api/*.js  ->  hooks  ->  components  ->  pages
```

- **`src/api/config.js`** -- environment config (`BASE_URL`, `IMAGE_BASE_URL`), `API_CONFIG` (timeout/retry), and the full `ENDPOINTS` object grouped module-wise.
- **`src/api/fetchHelper.js`** -- the core network engine: token storage, AbortController timeout, exponential-backoff retry, automatic 401 logout, `buildQuery()`, `buildFormData()`, and the public `get/post/put/patch/delete/upload` methods.
- **`src/api/client.js`** -- thin, stable wrapper (`apiClient`) that every service file imports.
- **`src/api/*.js`** -- one file per backend module (`admin.js`, `products.js`, `blogs.js`, etc.), each exporting a `*API` object with reusable functions.
- **`src/hooks/`** -- `useFetch` (list loading/error/refetch), `useApiAction` (mutation + toast + loading state), `useModal` (open/close + payload), `useDebounce` (search inputs).
- **`src/components/common/`** -- shared UI: `PageHeader`, `SearchBar`, `StatusBadge`, `Modal`, `FormField`, `ImageUpload`, `MultiImageUpload`, `TagsInput`, `KeyValueInput`, `Pagination`, `StatCard`, `EmptyState`, `LoadingSpinner`.
- **`src/components/layout/`** -- `Sidebar`, `Header`, `AdminLayout` (the protected shell).
- **`src/components/auth/`** -- `Login`, `ForgotPassword` (3-step OTP flow), `ProtectedRoute`.
- **`src/contexts/AuthContext.jsx`** -- session state. Note: the backend's `/admin/login` does **not** issue a JWT -- it verifies credentials and returns the admin record directly. Session persistence uses `localStorage` via `tokenHelper`.
- **`src/pages/`** -- one full CRUD page per module.

## Modules Covered

| Page | Backend Routes |
|---|---|
| Dashboard | aggregates counts from multiple modules |
| Product Categories | `/api/product-categories/*` |
| Product Types | `/api/product-types/*` |
| Products | `/api/products/*` (specs, applications, packaging, gallery + featured image) |
| Quote Requests | `/api/request-quotes/*` (view/status/delete -- leads come from the public site) |
| Blog Categories | `/api/blog-categories/*` |
| Blogs | `/api/blogs/*` (tags, featured, thumbnail) |
| Team Members | `/api/team-members/*` |
| Contact Enquiries | `/api/contact-us/*` (view/status/delete) |
| Admin Users | `/api/admin/*` (CRUD + login + OTP password reset) |

## Notes

- All image-bearing modules use `multipart/form-data` via `apiClient.upload()`.
- Array/object fields (`specifications`, `applications`, `packaging_options`, `tags`) are JSON-stringified before being appended to `FormData`, matching what the backend's `express-validator` + service layer expects.
- `getImageUrl()` in `src/utils/imageUrl.js` resolves relative DB paths (e.g. `uploads/products/categories/x.jpg`) against `IMAGE_BASE_URL` for `<img>` tags.
- Status workflows (`Pending` / `Contacted` / `Closed`) for Quote Requests and Contact Enquiries are kept in `src/utils/constants.js`, mirrored from the backend's `status.enum.js`.
