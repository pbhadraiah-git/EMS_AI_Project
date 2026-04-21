import { useState } from "react";

import LoginForm from "./components/LoginForm";
import { useAuth } from "./contexts/AuthContext";
import EmployeeCreate from "./pages/EmployeeCreate";
import EmployeeOnboarding from "./pages/EmployeeOnboarding";
import EmployeeSearch from "./pages/EmployeeSearch";

const tabs = [
  { id: "search", label: "Search", component: EmployeeSearch },
  { id: "create", label: "Create", component: EmployeeCreate, requiresManager: true },
  { id: "onboard", label: "Onboard", component: EmployeeOnboarding }
];

export default function App() {
  const { user, role, loading, signOut, canManageEmployees } = useAuth();
  const [activeTab, setActiveTab] = useState("search");

  if (loading) {
    return <div className="boot-screen">Loading...</div>;
  }

  if (!user) {
    return <LoginForm />;
  }

  const ActivePage = tabs.find((tab) => tab.id === activeTab)?.component || EmployeeSearch;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Employee Management Portal</p>
          <h1>Employee operations</h1>
        </div>
        <div className="user-cluster">
          <span>{user.email}</span>
          <strong>{role}</strong>
          <button className="ghost-button" onClick={signOut} type="button">
            Sign out
          </button>
        </div>
      </header>

      <nav className="tabs" aria-label="Employee workflows">
        {tabs.map((tab) => {
          const disabled = tab.requiresManager && !canManageEmployees;
          return (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? "active" : ""}
              disabled={disabled}
              onClick={() => setActiveTab(tab.id)}
              title={disabled ? "HR or Admin role required" : tab.label}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <ActivePage />
    </div>
  );
}

