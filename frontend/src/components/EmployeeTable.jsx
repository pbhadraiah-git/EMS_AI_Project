export default function EmployeeTable({ employees, selectedId, onSelect, emptyText = "No employees found." }) {
  if (!employees.length) {
    return <div className="empty-state">{emptyText}</div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Employee ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Department</th>
            <th>Role</th>
            <th>Location</th>
            <th>Status</th>
            <th>Start date</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr
              key={employee.employee_id}
              className={selectedId === employee.employee_id ? "selected-row" : ""}
              onClick={() => onSelect?.(employee)}
            >
              <td>{employee.employee_id}</td>
              <td>
                {employee.first_name} {employee.last_name}
              </td>
              <td>{employee.email || "Unlisted"}</td>
              <td>{employee.mobile_number}</td>
              <td>{employee.department}</td>
              <td>{employee.role}</td>
              <td>
                {employee.city}, {employee.country}
              </td>
              <td>
                <span className={`status-pill ${employee.status.toLowerCase()}`}>{employee.status}</span>
              </td>
              <td>{employee.start_date || "Not set"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
