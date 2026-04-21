import { useState } from "react";

import { api } from "../api/client";
import EmployeeForm from "../components/EmployeeForm";
import StatusMessage from "../components/StatusMessage";

export default function EmployeeCreate() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(employeePayload, salaryPayload) {
    setSubmitting(true);
    setMessage("");
    setError("");
    try {
      const employee = await api.createEmployee(employeePayload);
      if (salaryPayload) {
        await api.createSalary(employee.employee_id, salaryPayload);
      }
      setMessage(`Created ${employee.first_name} ${employee.last_name}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="section-heading">
        <p className="eyebrow">Employee Create</p>
        <h2>Create employee record</h2>
      </div>
      <StatusMessage type="success">{message}</StatusMessage>
      <StatusMessage type="error">{error}</StatusMessage>
      <EmployeeForm onSubmit={handleCreate} submitting={submitting} />
    </section>
  );
}

