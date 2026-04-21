---
# Technical Design Document (TDD)
## Employee Management Portal

---

## 1. Overview
The system enables:
- Employee creation and management
- Employee onboarding
- Secure salary storage
- Employee search (excluding salary visibility)

Built using a modern stack with Supabase as the data platform.

---

## 2. Technology Stack

| Layer        | Technology |
|--------------|-----------|
| Frontend     | React |
| Backend      | Python (FastAPI) |
| Database     | Supabase (PostgreSQL) |
| Auth         | Supabase Auth + JWT |
| Hosting      | Vercel / AWS / GCP |

---

## 3. Architecture Design

### 3.1 High-Level Architecture
```

React (UI)

↓

FastAPI (Backend APIs)

↓

Supabase (PostgreSQL + Auth)

```

---

### 3.2 Responsibilities

#### Frontend (React)
- Forms (Create, Onboard, Search)
- API integration
- Role-based UI rendering

#### Backend (FastAPI)
- Business logic
- API orchestration
- Security enforcement (RBAC)
- Supabase integration

#### Supabase
- Database
- Authentication
- Row-Level Security (RLS)

---

## 4. Database Design

### 4.1 Employee Table

```sql
CREATE TABLE employees (
    employee_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR NOT NULL,
    last_name VARCHAR NOT NULL,
    email VARCHAR UNIQUE,
    mobile_number VARCHAR NOT NULL,
    phone_number VARCHAR,
    address_line1 VARCHAR NOT NULL,
    address_line2 VARCHAR,
    city VARCHAR NOT NULL,
    state VARCHAR,
    zip_code VARCHAR,
    country VARCHAR NOT NULL,
    department VARCHAR NOT NULL,
    role VARCHAR NOT NULL,
    status VARCHAR DEFAULT 'INACTIVE',
    start_date DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

---

### 4.2 Salary Table

```sql
CREATE TABLE salaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID REFERENCES employees(employee_id),
    salary DECIMAL NOT NULL,
    currency VARCHAR DEFAULT 'USD',
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

### 4.3 Users

- Managed via Supabase Auth
- Roles handled via metadata or separate table

---

## 5. Security Design

### Enable Row-Level Security

```sql
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
```

### Policy (HR/Admin Only)

```sql
CREATE POLICY "Allow HR/Admin"
ON salaries
FOR SELECT
USING (auth.role() IN ('HR','ADMIN'));
```

---

## 6. Backend Design (FastAPI)

### 6.1 APIs

| API | Method | Description |
| --- | --- | --- |
| /employees | POST | Create employee |
| /employees | GET | Search employees |
| /employees/{id} | GET | Get employee |
| /employees/{id} | PUT | Update employee |
| /employees/{id}/onboard | POST | Onboard employee |
| /employees/{id}/salary | GET/POST | Salary APIs |

---

### 6.2 Sample Code

```python
from fastapi import FastAPI
from supabase import create_client

app = FastAPI()
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

@app.post("/employees")
def create_employee(emp: dict):
    return supabase.table("employees").insert(emp).execute()
```

---

## 7. Frontend Design (React)

### Components

- EmployeeForm
- OnboardForm
- EmployeeSearch
- EmployeeList

---

### API Call Example

```jsx
fetch('/api/employees?firstName=John')
  .then(res => res.json())
  .then(data => console.log(data));
```

---

### UI Rules

- Hide salary for non-HR users
- Validate inputs before submit
- Show limited address in search results

---

## 8. Business Logic

- Employee must be created before onboarding
- Start date is mandatory
- Salary stored separately
- Salary not returned in search

---

## 9. Validation Rules

- Email must be valid
- Mobile number required
- Address required:
    - address_line1
    - city
    - country

---

## 10. Performance Design

### Index

```sql
CREATE INDEX idx_employee_name
ON employees(first_name, last_name);
```

### Pagination

```sql
LIMIT 10 OFFSET 0;
```

---

## 11. Error Handling

| Scenario | Code |
| --- | --- |
| Bad input | 400 |
| Unauthorized | 401 |
| Forbidden | 403 |
| Not found | 404 |
| Server error | 500 |

---

## 12. Deployment

### Frontend

- Vercel / Netlify

### Backend

- AWS / GCP

### Database

- Supabase

---

## 13. Scalability

- Supabase auto-scaling
- FastAPI horizontal scaling
- CDN-based frontend delivery

---

## 14. Logging & Monitoring

- Backend logs
- Supabase logs
- Optional: Prometheus / Datadog

---

## 15. Future Enhancements

- Advanced search filters
- Audit logs
- GraphQL support
- Multi-tenant architecture

---

## 16. Key Strengths

- Secure (RLS + RBAC)
- Scalable
- Low maintenance
- Cloud-native
