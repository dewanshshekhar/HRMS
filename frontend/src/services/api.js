const API_BASE = import.meta.env.DEV 
  ? (import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000') 
  : (import.meta.env.VITE_API_URL || window.location.origin);

/**
 * @typedef {Object} Employee
 * @property {string} employee_id
 * @property {string} full_name
 * @property {string} email
 * @property {string} department
 * @property {string|null} created_at
 * @property {boolean} is_deleted
 */

/**
 * @typedef {Object} Attendance
 * @property {string|null} id
 * @property {string} employee_id
 * @property {string|null} date
 * @property {string} status
 * @property {string|null} created_at
 * @property {string|null} marked_by_admin_id
 */

/**
 * Fetch all employees
 * @returns {Promise<Employee[]>}
 */
export async function fetchEmployees() {
  const response = await fetch(`${API_BASE}/api/employees`);
  if (!response.ok) {
    throw new Error('Failed to load employees');
  }
  const result = await response.json();
  return result.data;
}

/**
 * Create a new employee
 * @param {Object} employeeData
 * @returns {Promise<Employee>}
 */
export async function createEmployee(employeeData) {
  const response = await fetch(`${API_BASE}/api/employees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(employeeData),
  });
  
  const result = await response.json();
  
  if (!response.ok) {
    const error = new Error(result.message || 'Failed to add employee');
    error.errors = result.errors;
    error.status = response.status;
    throw error;
  }
  
  return result.data;
}

/**
 * Delete an employee
 * @param {string} employeeId
 * @returns {Promise<void>}
 */
export async function deleteEmployee(employeeId) {
  const response = await fetch(`${API_BASE}/api/employees/${employeeId}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.message || 'Failed to delete employee');
  }
}

/**
 * Fetch attendance records for an employee
 * @param {string} employeeId
 * @returns {Promise<Attendance[]>}
 */
export async function fetchAttendance(employeeId) {
  const response = await fetch(`${API_BASE}/api/employees/${employeeId}/attendance`);
  if (!response.ok) {
    throw new Error('Failed to load attendance');
  }
  const result = await response.json();
  return result.data;
}

/**
 * Mark attendance for an employee
 * @param {string} employeeId
 * @param {Object} attendanceData
 * @returns {Promise<Attendance>}
 */
export async function markAttendance(employeeId, attendanceData) {
  const response = await fetch(`${API_BASE}/api/employees/${employeeId}/attendance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(attendanceData),
  });
  
  const result = await response.json();
  
  if (!response.ok) {
    const error = new Error(result.message || 'Failed to mark attendance');
    error.errors = result.errors;
    error.status = response.status;
    throw error;
  }
  
  return result.data;
}
