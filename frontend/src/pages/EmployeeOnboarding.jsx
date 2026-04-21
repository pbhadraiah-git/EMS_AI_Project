import { useEffect, useState } from "react";

import { api } from "../api/client";
import EmployeeTable from "../components/EmployeeTable";
import StatusMessage from "../components/StatusMessage";
import { useAuth } from "../contexts/AuthContext";

export default function EmployeeOnboarding() {
  const { canManageEmployees } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadEmployees() {
    setLoading(true);
    setError("");
    try {
      const response = await api.listEmployees({ limit: 10, offset: 0 });
      setEmployees(response.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selected) {
      setError("Select an employee before onboarding");
      return;
    }
    if (!startDate) {
      setError("Start date is required");
      return;
    }

    setMessage("");
    setError("");
    setLoading(true);
    try {
      const employee = await api.onboardEmployee(selected.employee_id, { start_date: startDate });
      setMessage(`${employee.first_name} ${employee.last_name} onboarded for ${employee.start_date}`);
      setSelected(employee);
      await loadEmployees();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-section">
      <div className="section-heading">
        <p className="eyebrow">Employee Onboarding</p>
        <h2>Activate employee start dates</h2>
      </div>

      {!canManageEmployees && (
        <StatusMessage type="error">HR or Admin role is required to onboard employees.</StatusMessage>
      )}
      <StatusMessage type="success">{message}</StatusMessage>
      <StatusMessage type="error">{error}</StatusMessage>

      <EmployeeTable
        employees={employees}
        selectedId={selected?.employee_id}
        onSelect={canManageEmployees ? setSelected : undefined}
        emptyText={loading ? "Loading employees..." : "No employees available."}
      />

      <form className="onboard-form" onSubmit={handleSubmit}>
        <label>
          Selected employee
          <input
            value={selected ? `${selected.first_name} ${selected.last_name}` : ""}
            readOnly
            placeholder="Select a row above"
          />
        </label>
        <label>
          Start date
          <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required />
        </label>
        <button className="primary-button" type="submit" disabled={!canManageEmployees || loading}>
          {loading ? "Saving..." : "Onboard employee"}
        </button>
      </form>
    </section>
  );
}

