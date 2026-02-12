import { useState } from 'react';
import { useToast } from '../hooks/useToast';

export default function EmployeeForm({ onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    employee_id: '',
    full_name: '',
    email: '',
    department: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    try {
      await onSubmit(formData);
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
      }
      showToast(err.message || 'Failed to add employee', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body">
        <div className="form-group">
          <label htmlFor="employee_id">Employee ID *</label>
          <input
            type="text"
            id="employee_id"
            name="employee_id"
            className={`form-control ${errors.employee_id ? 'error' : ''}`}
            placeholder="E.g., EMP001"
            value={formData.employee_id}
            onChange={handleChange}
            required
          />
          <span className="error-text">{errors.employee_id || ''}</span>
        </div>
        <div className="form-group">
          <label htmlFor="full_name">Full Name *</label>
          <input
            type="text"
            id="full_name"
            name="full_name"
            className={`form-control ${errors.full_name ? 'error' : ''}`}
            placeholder="E.g., John Doe"
            value={formData.full_name}
            onChange={handleChange}
            required
          />
          <span className="error-text">{errors.full_name || ''}</span>
        </div>
        <div className="form-group">
          <label htmlFor="email">Email Address *</label>
          <input
            type="email"
            id="email"
            name="email"
            className={`form-control ${errors.email ? 'error' : ''}`}
            placeholder="E.g., john@company.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <span className="error-text">{errors.email || ''}</span>
        </div>
        <div className="form-group">
          <label htmlFor="department">Department *</label>
          <input
            type="text"
            id="department"
            name="department"
            className={`form-control ${errors.department ? 'error' : ''}`}
            placeholder="E.g., Engineering"
            value={formData.department}
            onChange={handleChange}
            required
          />
          <span className="error-text">{errors.department || ''}</span>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add Employee'}
        </button>
      </div>
    </form>
  );
}
