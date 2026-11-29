# CampusFind — Full corrected frontend

React + Vite frontend matched to the Java code you shared.

## Run locally
1. Install Node.js 18 or newer.
2. Extract this ZIP and open the folder in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env`; set `VITE_API_BASE_URL=http://localhost:8080/api`.
5. Start your Spring Boot backend and MySQL database.
6. Run `npm run dev` and open the localhost URL shown by Vite.

## Backend mappings included
Auth: POST `/auth/signup`, POST `/auth/login`, POST `/auth/logout`, GET `/auth/me`.
Reports: GET `/reports`, GET `/reports/mine`, GET `/reports/{id}`, GET `/reports/{id}/matches`, POST `/reports`, PUT `/reports/{id}`, DELETE `/reports/{id}`.
Claims: GET `/claims`, POST `/claims`, PATCH `/claims/{id}/status`.

Authenticated requests send `Authorization: Bearer <token>` exactly as required by your StudentService.

## Report DTO
The form sends `type`, `name`, `category`, `description`, `date`, `time`, `location`, `features`, `image`, `status`, `contact`, `handover`. Types/status are lowercase (`lost`/`found`, `open`). A found report defaults handover to `with-student`.

## Notes
- Image is currently an image URL because your supplied DTO has a String `image` field; no file-upload endpoint was provided.
- Claims page displays common claim properties when returned. The ClaimRequest entity and ClaimService were not provided, so claim status workflow and per-student filtering are not assumed.
- Configure CORS in Spring Boot (and Spring Security if enabled) to allow `http://localhost:5173`.
- For deployment, set the frontend API URL to your deployed backend and update backend CORS origins.
