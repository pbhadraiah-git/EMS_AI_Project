# Employee Management Portal

Full-stack implementation of the TDD-defined Employee Management Portal.

## Project Folder Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── api/employees.py
│   │   ├── core/config.py
│   │   ├── core/security.py
│   │   ├── models/employee.py
│   │   ├── services/supabase_client.py
│   │   └── main.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── supabase/schema.sql
└── docs/API.md
```

## Environment Variables

Backend, from `backend/.env.example`:

```env
APP_NAME=Employee Management Portal API
ENVIRONMENT=local
BACKEND_CORS_ORIGINS=http://localhost:5173
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_JWT_SECRET=your-jwt-secret
```

Frontend, from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Setup Instructions

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. In Supabase Auth, create users and set role metadata in `app_metadata` or `user_metadata`, for example `{ "role": "HR" }`, `{ "role": "ADMIN" }`, or `{ "role": "USER" }`.
4. Create `backend/.env` from `backend/.env.example` and fill in Supabase URL, service role key, and JWT secret.
5. Start the backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

6. Create `frontend/.env` from `frontend/.env.example` and fill in Supabase URL and anon key.
7. Use Node 16.14+ for the pinned local toolchain. Node 20+ is recommended when upgrading Vite to the newest major release.
8. Start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

9. Open `http://localhost:5173`.

## Security Notes

Salary is stored only in `salaries`. Employee list and search APIs select explicit non-salary columns and return `EmployeeSearchResult`, which does not include salary fields.

The frontend hides salary inputs unless the signed-in user has `HR` or `ADMIN` role metadata. The backend is authoritative: salary endpoints and employee write operations require HR/Admin JWT roles before any Supabase operation is performed.

Supabase RLS is enabled for both tables. Salary policies permit authenticated HR/Admin users only.
