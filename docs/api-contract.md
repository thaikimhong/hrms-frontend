# HRMS API contract inventory

Source: `public/openapi.json` of `human-resource-management-system` (API 0.15.0), with validation
rules and error messages read from the backend source. Verified on 2026-12-27.
If this file and the OpenAPI document disagree, the OpenAPI document and the backend win.

## Location

| | |
|---|---|
| Base URL | `http://localhost:8090/human-resource-management-system/public` |
| API prefix | `/api/v1` |
| Swagger UI | `<base URL>/docs.html` |
| Frontend uses | `/human-resource-management-system/public/api/v1` (proxied by `ng serve`) |

Port 8081 serves the same files from the parent practice stack, connected to a different database
(`mysqldb`). Do not use it. CORS is off unless the backend sets `CORS_ALLOWED_ORIGINS`.

## Conventions

- Success: `{ "data": ... }`. Delete and logout return `204` with no body.
- Error: `{ "error": { "message": string, "fields"?: { [field]: string } } }`.
- Auth: `Authorization: Bearer <token>`. Tokens last 24 hours. There is no refresh endpoint.
- Writes need `Content-Type: application/json`; the body limit is 64 KiB.
- JSON types are strict: `"5"` is not an integer.
- `PUT` replaces the whole resource: omitted optional fields are reset (an omitted password is kept).
- Dates are `YYYY-MM-DD`; timestamps are ISO 8601.
- No pagination, filtering, sorting or search on any list.

## Status codes

| Code | Meaning |
|---|---|
| 400 | Body is not a valid JSON object |
| 401 | Missing, invalid or expired token; wrong email or password at login |
| 403 | Role or ownership does not allow it |
| 404 | Not found |
| 409 | Duplicate value (with `fields`) or a business conflict (message only) |
| 413 | Body too large |
| 415 | Not JSON |
| 422 | Validation failed, with `fields` |
| 429 | Too many logins: 5 failures in 15 minutes per email and IP. Has `Retry-After` |
| 500 | Server error |

## Endpoints

Paths are relative to `/api/v1`. "Any" means any signed-in user.

### Public and auth

| Method and path | Access | Body | Response |
|---|---|---|---|
| `GET /health` | Public | | `{ status, time }` |
| `POST /auth/login` | Public | `email*`, `password*` | `{ token, tokenType, expiresAt, user: CurrentUser }` |
| `POST /auth/logout` | Any | | 204 |
| `GET /auth/me` | Any | | `CurrentUser` |

`GET /` under the base URL (no `/api/v1`) is public and returns the API name.

`CurrentUser` is `User` plus `role: "ADMIN" | "MANAGER" | "EMPLOYEE"`.

### Users (the "Employees" screens)

| Method and path | Access | Response |
|---|---|---|
| `GET /users` | ADMIN: all, as `User`. MANAGER: self as `User`, department members as `UserBasic`. EMPLOYEE: 403 | array |
| `GET /users/{id}` | ADMIN: anyone. Everyone: self. MANAGER: department members (basic) | one |
| `POST /users` | ADMIN | 201 `User` |
| `PUT /users/{id}` | ADMIN | `User` |
| `DELETE /users/{id}` | ADMIN | 204 |

`User`: `id, name, email, phone|null, roleId, departmentId, positionId, hireDate, status`.
`UserBasic` is the same without `hireDate`.

Input:

| Field | Rule |
|---|---|
| `name*` | max 100; letters, spaces, `.`, `'`, `’`, `-`; starts with a letter |
| `email*` | valid email, unique |
| `password*` (create), `password` (update) | 8+ characters with a letter and a digit, max 72 bytes |
| `phone` | max 30; optional `+` then 6-20 digits, single spaces or hyphens allowed |
| `roleId*`, `departmentId*`, `positionId*` | integer |
| `hireDate*` | date |
| `status*` | `ACTIVE`, `PROBATION`, `TERMINATED` |

Conflicts: an assigned department manager cannot be terminated, demoted, moved or deleted; the last
active ADMIN is protected; a user with leave requests cannot be deleted. Changing a password or
terminating a user ends their sessions.

### Roles

`GET /roles` and `GET /roles/{id}` (ADMIN, MANAGER); `POST`, `PUT`, `DELETE` (ADMIN). Fields: `id, name,
description|null`. `ADMIN`, `MANAGER` and `EMPLOYEE` cannot be renamed or deleted; an added role has no
permissions of its own. The frontend only reads roles.

### Departments, positions, leave types, holiday groups, holidays

Each has `GET /x`, `GET /x/{id}` (Any) and `POST /x`, `PUT /x/{id}`, `DELETE /x/{id}` (ADMIN).

| Resource | Response fields (besides `id`) | Input | Conflicts and cross-field rules |
|---|---|---|---|
| `/departments` | `name`, `managerId\|null` | `name*` (100), `managerId` | Unique name. Manager: ACTIVE, MANAGER role, in this department. Not deletable with positions or users |
| `/positions` | `name`, `description\|null`, `departmentId` | `name*` (100), `departmentId*`, `description` (500) | Name unique per department. With users: cannot move department or be deleted |
| `/leave-types` | `name`, `description\|null`, `isPaid`, `requiresApproval`, `createdAt`, `updatedAt` | `name*` (100), `description` (500), `isPaid*`, `requiresApproval*` | Unique name, ignoring case. Not deletable while used |
| `/holiday-groups` | `name`, `year`, `description\|null` | `name*` (100), `year*` (1000-9999), `description` (500) | Unique name per year. With holidays: no year change, no delete |
| `/holidays` | `holidayGroupId`, `name`, `fromDate`, `toDate`, `numberOfDays`, `description\|null`, `createdAt`, `updatedAt` | `holidayGroupId*`, `name*` (100), `fromDate*`, `toDate*`, `description` (500) | `toDate` not before `fromDate`; `fromDate` in the group's year; holidays never share a day |

### Holiday rules

Verified against the running backend. All signed-in users may read; only an ADMIN may write (403 otherwise).

| Case | Response |
|---|---|
| Holidays share a day, in any group | 409 |
| `toDate` before `fromDate`, or `fromDate` outside the group's year, or unknown group | 422 with `fields` |
| Delete a group that has holidays, or change its year | 409 |

`numberOfDays` is calendar days (weekends included), set by the server. It is not the same as a leave
request's `totalDays` (working days). A leave request keeps its `totalDays` when holidays change later.

### Leave requests

| Method and path | Access |
|---|---|
| `GET /leave-requests` | ADMIN: all. MANAGER: own and department's. EMPLOYEE: own |
| `GET /leave-requests/{id}` | Own, or one you may decide |
| `POST /leave-requests` | Any, for yourself |
| `PUT /leave-requests/{id}/approve` | ADMIN, or the department's MANAGER; never your own. No body |
| `PUT /leave-requests/{id}/reject` | Same as approve |
| `PUT /leave-requests/{id}/cancel` | Requester only. No body |

There is no edit or delete.

Response: `id, userId, leaveTypeId, startDate, endDate, reason, totalDays, status, approveBy|null,
approveAt|null`. Status is `PENDING`, then finally `APPROVED`, `REJECTED` or `CANCELLED`.

Input: `leaveTypeId*`, `startDate*`, `endDate*`, `reason*` (500). The server computes `totalDays`
(no weekends or holidays). Rejected: end before start, no working days, more than 366 days, overlap
with your own pending or approved request.

Refusals (verified against the running backend):

| Case | Response |
|---|---|
| Non-admin reads or decides a request outside their reach, existing or not | 403 |
| Deciding your own request, or cancelling someone else's | 403 |
| Approve, reject or cancel a request that is not `PENDING` | 409 |
| Dates overlap your own pending or approved request | 409 |
| No working day in the period, more than 366 days, end before start, unknown type | 422 with `fields` |

There is no leave balance or eligibility rule. `isPaid` and `requiresApproval` on a leave type are stored
only: every request starts as `PENDING`, whatever they say.

## Gaps that affect the frontend

1. **No dashboard or summary endpoint.** Counts must be derived from full lists, within role limits.
2. **No name lookup for non-admins.** Lists return ids only; an EMPLOYEE cannot read `/users`, so
   `approveBy` cannot be shown as a name.
3. **No self-service profile or password change** for non-admins.
4. **No leave balance.** The screens cannot show how many days a person has left.
5. **Self-protection covers only the last active ADMIN.** When there is another, an ADMIN can demote
   themselves (verified, 200) through the API. Only the frontend prevents it.
