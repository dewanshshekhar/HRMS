import { useState, useEffect } from 'react';
import { fetchEmployees, createEmployee, deleteEmployee } from '../services/api';
import { useToast } from '../hooks/useToast';
import Modal from './Modal';
import Spinner from './Spinner';
import EmployeeForm from './EmployeeForm';
import DeleteConfirmation from './DeleteConfirmation';

// Icons
const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const ErrorIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    <line x1="10" y1="11" x2="10" y2="17"/>
    <line x1="14" y1="11" x2="14" y2="17"/>
  </svg>
);

export default function EmployeesView({ employees, setEmployees }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  const loadEmployees = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await fetchEmployees();
      setEmployees(data);
    } catch (err) {
      setError(true);
      console.error('Error loading employees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddEmployee = async (employeeData) => {
    await createEmployee(employeeData);
    showToast('Employee added successfully', 'success');
    setShowAddModal(false);
    loadEmployees();
  };

  const handleDeleteEmployee = async () => {
    if (!deleteTarget) return;
    try {
      await deleteEmployee(deleteTarget.employee_id);
      showToast('Employee deleted successfully', 'success');
      setDeleteTarget(null);
      loadEmployees();
    } catch (err) {
      showToast(err.message || 'Failed to delete employee', 'error');
    }
  };

  if (loading) {
    return <Spinner text="Loading employees..." />;
  }

  if (error) {
    return (
      <div className="state-message error">
        <ErrorIcon />
        <p>Failed to load employees</p>
        <button className="btn btn-secondary" onClick={loadEmployees}>Retry</button>
      </div>
    );
  }

  return (
    <section>
      <div className="view-header">
        <h2>Employee Directory</h2>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          + Add Employee
        </button>
      </div>

      {employees.length === 0 ? (
        <div className="state-message">
          <UsersIcon />
          <p>No employees found</p>
          <p className="subtitle">Add your first employee to get started</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.employee_id}>
                  <td><strong>{emp.employee_id}</strong></td>
                  <td>{emp.full_name}</td>
                  <td>{emp.email}</td>
                  <td>{emp.department}</td>
                  <td>
                    <button
                      className="btn-icon"
                      onClick={() => setDeleteTarget(emp)}
                      title="Delete"
                    >
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Employee Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Employee"
      >
        <EmployeeForm
          onSubmit={handleAddEmployee}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Delete"
        size="small"
      >
        <DeleteConfirmation
          employeeName={deleteTarget?.full_name}
          onConfirm={handleDeleteEmployee}
          onCancel={() => setDeleteTarget(null)}
        />
      </Modal>
    </section>
  );
}
