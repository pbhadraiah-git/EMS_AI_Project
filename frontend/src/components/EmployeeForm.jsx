import { useMemo, useState } from "react";

import { useAuth } from "../contexts/AuthContext";

const emptyEmployee = {
  first_name: "",
  last_name: "",
  email: "",
  mobile_number: "",
  phone_number: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  zip_code: "",
  country: "",
  department: "",
  role: "",
  status: "INACTIVE",
  start_date: ""
};

function toPayload(form) {
  return Object.fromEntries(
    Object.entries(form)
      .map(([key, value]) => [key, typeof value === "string" ? value.trim() : value])
      .filter(([, value]) => value !== "")
  );
}

export default function EmployeeForm({ onSubmit, submitting }) {
  const { canViewSalary } = useAuth();
  const [form, setForm] = useState(emptyEmployee);
  const [salary, setSalary] = useState({ salary: "", currency: "USD" });
  const [errors, setErrors] = useState({});

  const salaryPayload = useMemo(() => {
    if (!canViewSalary || !salary.salary) return null;
    return { salary: Number(salary.salary), currency: salary.currency.trim().toUpperCase() || "USD" };
  }, [canViewSalary, salary]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validate() {
    const nextErrors = {};
    ["first_name", "last_name", "mobile_number", "address_line1", "city", "country", "department", "role"].forEach(
      (field) => {
        if (!form[field].trim()) nextErrors[field] = "Required";
      }
    );

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Invalid email";
    }
    if (form.mobile_number && form.mobile_number.trim().length < 7) {
      nextErrors.mobile_number = "Use at least 7 characters";
    }
    if (canViewSalary && salary.salary && Number(salary.salary) <= 0) {
      nextErrors.salary = "Salary must be greater than 0";
    }
    if (canViewSalary && salary.currency && salary.currency.trim().length !== 3) {
      nextErrors.currency = "Use a 3-letter currency code";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    await onSubmit(toPayload(form), salaryPayload);
    setForm(emptyEmployee);
    setSalary({ salary: "", currency: "USD" });
  }

  return (
    <form className="form-grid employee-form" onSubmit={handleSubmit}>
      <div className="field-pair">
        <Field label="First name" error={errors.first_name}>
          <input value={form.first_name} onChange={(event) => updateField("first_name", event.target.value)} required />
        </Field>
        <Field label="Last name" error={errors.last_name}>
          <input value={form.last_name} onChange={(event) => updateField("last_name", event.target.value)} required />
        </Field>
      </div>

      <div className="field-pair">
        <Field label="Email" error={errors.email}>
          <input type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} />
        </Field>
        <Field label="Mobile number" error={errors.mobile_number}>
          <input
            value={form.mobile_number}
            onChange={(event) => updateField("mobile_number", event.target.value)}
            minLength={7}
            required
          />
        </Field>
      </div>

      <Field label="Phone number">
        <input value={form.phone_number} onChange={(event) => updateField("phone_number", event.target.value)} />
      </Field>

      <Field label="Address line 1" error={errors.address_line1}>
        <input value={form.address_line1} onChange={(event) => updateField("address_line1", event.target.value)} required />
      </Field>
      <Field label="Address line 2">
        <input value={form.address_line2} onChange={(event) => updateField("address_line2", event.target.value)} />
      </Field>

      <div className="field-triplet">
        <Field label="City" error={errors.city}>
          <input value={form.city} onChange={(event) => updateField("city", event.target.value)} required />
        </Field>
        <Field label="State">
          <input value={form.state} onChange={(event) => updateField("state", event.target.value)} />
        </Field>
        <Field label="Zip code">
          <input value={form.zip_code} onChange={(event) => updateField("zip_code", event.target.value)} />
        </Field>
      </div>

      <div className="field-pair">
        <Field label="Country" error={errors.country}>
          <input value={form.country} onChange={(event) => updateField("country", event.target.value)} required />
        </Field>
        <Field label="Department" error={errors.department}>
          <input value={form.department} onChange={(event) => updateField("department", event.target.value)} required />
        </Field>
      </div>

      <div className="field-pair">
        <Field label="Role" error={errors.role}>
          <input value={form.role} onChange={(event) => updateField("role", event.target.value)} required />
        </Field>
        <Field label="Start date">
          <input type="date" value={form.start_date} onChange={(event) => updateField("start_date", event.target.value)} />
        </Field>
      </div>

      {canViewSalary && (
        <div className="salary-band">
          <Field label="Salary" error={errors.salary}>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={salary.salary}
              onChange={(event) => setSalary((current) => ({ ...current, salary: event.target.value }))}
            />
          </Field>
          <Field label="Currency" error={errors.currency}>
            <input
              value={salary.currency}
              maxLength={3}
              onChange={(event) => setSalary((current) => ({ ...current, currency: event.target.value }))}
            />
          </Field>
        </div>
      )}

      <button className="primary-button" type="submit" disabled={submitting}>
        {submitting ? "Creating..." : "Create employee"}
      </button>
    </form>
  );
}

function Field({ label, error, children }) {
  return (
    <label>
      <span>
        {label}
        {error && <strong>{error}</strong>}
      </span>
      {children}
    </label>
  );
}

