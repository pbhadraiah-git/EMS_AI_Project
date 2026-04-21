# REST API Documentation

All endpoints require a Supabase Auth access token:

```http
Authorization: Bearer <supabase-access-token>
```

## `GET /health`

Returns API health.

Response:

```json
{ "status": "ok" }
```

## `POST /employees`

Creates an employee. Requires `HR` or `ADMIN`.

Request:

```json
{
  "first_name": "Ada",
  "last_name": "Lovelace",
  "email": "ada@example.com",
  "mobile_number": "5551234567",
  "address_line1": "1 Analytical Way",
  "city": "London",
  "country": "UK",
  "department": "Engineering",
  "role": "Engineer"
}
```

Response: `201 Created`, full employee record without salary.

## `GET /employees`

Lists employees with pagination. Salary is never returned.

Query parameters:

```text
limit: 1-100, default 10
offset: default 0
```

Response:

```json
{
  "items": [
    {
      "employee_id": "US0001",
      "first_name": "Ada",
      "last_name": "Lovelace",
      "email": "ada@example.com",
      "mobile_number": "5551234567",
      "city": "London",
      "country": "UK",
      "department": "Engineering",
      "role": "Engineer",
      "status": "INACTIVE",
      "start_date": null
    }
  ],
  "limit": 10,
  "offset": 0
}
```

## `GET /employees/search`

Searches employees by first name, last name, email, or department. Salary is never returned.

Query parameters:

```text
q: search term
limit: 1-100, default 10
offset: default 0
```

Response shape matches `GET /employees`.

## `GET /employees/{employee_id}`

Gets one employee profile without salary. Employee IDs use the generated `US0001` format.

Response: full employee record without salary.

## `PUT /employees/{employee_id}`

Updates an employee. Requires `HR` or `ADMIN`.

Request: any employee fields to update.

Response: updated employee record without salary.

## `POST /employees/{employee_id}/onboard`

Onboards an existing employee. Requires `HR` or `ADMIN`.

Request:

```json
{ "start_date": "2026-05-01" }
```

Response: updated employee record with `status` set to `ACTIVE`.

## `GET /employees/{employee_id}/salary`

Returns latest salary record. Requires `HR` or `ADMIN`.

Response:

```json
{
  "id": "uuid",
  "employee_id": "US0001",
  "salary": "90000.00",
  "currency": "USD",
  "created_at": "2026-04-20T00:00:00Z"
}
```

## `POST /employees/{employee_id}/salary`

Creates a salary record. Requires `HR` or `ADMIN`.

Request:

```json
{
  "salary": 90000,
  "currency": "USD"
}
```

Response: created salary record.

## Error Responses

```text
400 Bad Request: invalid input or duplicate employee email
401 Unauthorized: missing, expired, or invalid JWT
403 Forbidden: role does not permit the action
404 Not Found: employee or salary was not found
500 Server Error: Supabase or unexpected backend failure
```
