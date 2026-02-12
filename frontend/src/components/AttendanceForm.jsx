import { useState } from 'react';
import { useToast } from '../hooks/useToast';

export default function AttendanceForm({ employee, onSubmit, onCancel }) {
  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    date: today,
    status: '',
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
      showToast(err.message || 'Failed to mark attendance', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body">
        <div className="form-group">
          <label>Employee</label>
          <p className="form-static">
            {employee?.full_name} ({employee?.employee_id})
          </p>
        </div>
        <div className="form-group">
          <label htmlFor="date">Date *</label>
          <input
            type="date"
            id="date"
            name="date"
            className={`form-control ${errors.date ? 'error' : ''}`}
            value={formData.date}
            onChange={handleChange}
            required
          />
          <span className="error-text">{errors.date || ''}</span>
        </div>
        <div className="form-group">
          <label htmlFor="status">Status *</label>
          <select
            id="status"
            name="status"
            className={`form-control ${errors.status ? 'error' : ''}`}
            value={formData.status}
            onChange={handleChange}
            required
          >
            <option value="">-- Select Status --</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
          </select>
          <span className="error-text">{errors.status || ''}</span>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : 'Mark Attendance'}
        </button>
      </div>
    </form>
  );
}
