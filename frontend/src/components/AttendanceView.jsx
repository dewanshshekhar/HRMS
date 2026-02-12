import { useState } from 'react';
import { fetchAttendance, markAttendance } from '../services/api';
import { useToast } from '../hooks/useToast';
import Modal from './Modal';
import Spinner from './Spinner';
import AttendanceForm from './AttendanceForm';

// Icons
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
  </svg>
);

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function AttendanceView({ employees }) {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { showToast } = useToast();

  const selectedEmployee = employees.find((e) => e.employee_id === selectedEmployeeId);

  const loadAttendance = async (employeeId) => {
    setLoading(true);
    try {
      const data = await fetchAttendance(employeeId);
      setRecords(data);
    } catch (err) {
      showToast('Failed to load attendance records', 'error');
      console.error('Error loading attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeChange = (e) => {
    const employeeId = e.target.value;
    setSelectedEmployeeId(employeeId);
    if (employeeId) {
      loadAttendance(employeeId);
    } else {
      setRecords([]);
    }
  };

  const handleMarkAttendance = async (attendanceData) => {
    await markAttendance(selectedEmployeeId, attendanceData);
    showToast('Attendance marked successfully', 'success');
    setShowModal(false);
    loadAttendance(selectedEmployeeId);
  };

  return (
    <section>
      <div className="view-header">
        <h2>Attendance Management</h2>
      </div>

      <div className="attendance-controls">
        <div className="form-group">
          <label htmlFor="attendance-employee-select">Select Employee</label>
          <select
            id="attendance-employee-select"
            className="form-control"
            value={selectedEmployeeId}
            onChange={handleEmployeeChange}
          >
            <option value="">-- Select Employee --</option>
            {employees.map((emp) => (
              <option key={emp.employee_id} value={emp.employee_id}>
                {emp.full_name} ({emp.employee_id})
              </option>
            ))}
          </select>
        </div>
        <button
          className="btn btn-primary"
          disabled={!selectedEmployeeId}
          onClick={() => setShowModal(true)}
        >
          Mark Attendance
        </button>
      </div>

      {loading ? (
        <Spinner text="Loading attendance records..." />
      ) : !selectedEmployeeId ? (
        <div className="state-message">
          <UserIcon />
          <p>Select an employee to view attendance</p>
        </div>
      ) : records.length === 0 ? (
        <div className="state-message">
          <CalendarIcon />
          <p>No attendance records found</p>
          <p className="subtitle">Mark attendance to see records</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record, index) => (
                <tr key={record.id || index}>
                  <td>{formatDate(record.date)}</td>
                  <td>
                    <span className={`badge ${record.status === 'Present' ? 'badge-success' : 'badge-danger'}`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mark Attendance Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Mark Attendance"
      >
        <AttendanceForm
          employee={selectedEmployee}
          onSubmit={handleMarkAttendance}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </section>
  );
}
