import { useCallback, useEffect, useState } from "react";

import { api } from "../api/client";
import EmployeeTable from "../components/EmployeeTable";
import SearchBar from "../components/SearchBar";
import StatusMessage from "../components/StatusMessage";

export default function EmployeeSearch() {
  const [query, setQuery] = useState("");
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadEmployees = useCallback(async (searchTerm) => {
    setLoading(true);
    setError("");
    try {
      const response = await api.searchEmployees({ q: searchTerm, limit: 10, offset: 0 });
      setEmployees(response.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees("");
  }, [loadEmployees]);

  function handleSubmit(event) {
    event.preventDefault();
    loadEmployees(query);
  }

  return (
    <section className="page-section">
      <div className="section-heading">
        <p className="eyebrow">Employee Search</p>
        <h2>Find employee records</h2>
      </div>
      <SearchBar value={query} onChange={setQuery} onSubmit={handleSubmit} disabled={loading} />
      <StatusMessage type="error">{error}</StatusMessage>
      <EmployeeTable employees={employees} emptyText={loading ? "Searching..." : "No employees match this search."} />
    </section>
  );
}
