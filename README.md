# Glovo Diploma

## Company moderation flow

Partner company submissions now start in `Pending` status. Only `Approved` companies are returned by the normal partner company endpoint; partners can track all of their applications, including cancellation notes, at `/company-requests`.

`AdminFront` is a separate Vite + React + Tailwind portal. It uses the protected `/api/admin` endpoints to list, filter, review, approve, or cancel company applications. Run it locally with `cd AdminFront && npm install && npm run dev`, or use the `admin-frontend` service in `compose.yaml` (port `8082`).

Partner password reset emails link to `https://partner-hopit.numexa.online`. Set `PARTNER_FRONTEND_URL` to the portal's public URL when deploying elsewhere. For a different origin, also configure `CORS:AllowedOrigins` for the API. The deployment workflow uses the Compose file already on the server, so update that file or its environment if it overrides `AppSettings__FrontendUrl`.

For local development, run the API with a launch profile and the partner portal with `cd PartnerFront && npm run dev`. The portal uses `http://localhost:5174`, which is also the address used in locally generated password reset emails. For a local Compose deployment, set `PARTNER_FRONTEND_URL=http://localhost:8081` and build the frontend with a browser-accessible local `VITE_API_URL`.

At startup the API creates the `Administrator` role. To provision the first login, set `Admin:Email` and `Admin:Password` in environment variables or application settings; optional `Admin:Username`, `Admin:FirstName`, and `Admin:LastName` customize the account. No public admin registration or password-reset routes are exposed.

### Moderation API

- `POST /api/admin/auth/login` — body: `{ "identifier", "password" }`
- `GET /api/admin/companies?status=Pending|Approved|Canceled`
- `GET /api/admin/companies/{id}`
- `POST /api/admin/companies/{id}/approve` — optional `{ "comment" }`
- `POST /api/admin/companies/{id}/cancel` — optional `{ "comment" }`

All company moderation endpoints require an authenticated user in the `Administrator` role. The migration preserves existing companies as `Approved`; all future submissions default to `Pending`.
