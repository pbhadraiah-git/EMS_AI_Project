import { supabase } from "./supabaseClient";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function getToken() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(error.message);
  }
  return data.session?.access_token;
}

async function request(path, options = {}) {
  const token = await getToken();
  if (!token) {
    throw new Error("You must sign in before making this request");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const detail = data?.detail || "Request failed";
    throw new Error(Array.isArray(detail) ? detail.map((item) => item.msg).join(", ") : detail);
  }

  return data;
}

export const api = {
  createEmployee(payload) {
    return request("/employees", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  listEmployees(params = {}) {
    const search = new URLSearchParams(params).toString();
    return request(`/employees${search ? `?${search}` : ""}`);
  },
  searchEmployees(params = {}) {
    const search = new URLSearchParams(params).toString();
    return request(`/employees/search${search ? `?${search}` : ""}`);
  },
  getEmployee(employeeId) {
    return request(`/employees/${employeeId}`);
  },
  updateEmployee(employeeId, payload) {
    return request(`/employees/${employeeId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },
  onboardEmployee(employeeId, payload) {
    return request(`/employees/${employeeId}/onboard`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  createSalary(employeeId, payload) {
    return request(`/employees/${employeeId}/salary`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  getSalary(employeeId) {
    return request(`/employees/${employeeId}/salary`);
  }
};

