/* ========================================
   State & Data
======================================== */
let employees = [];
let selectedEmployeeId = null;
let deleteEmployeeId = null;

/* ========================================
   DOM Elements
======================================== */
const navLinks = document.querySelectorAll('.nav-link');
const views = document.querySelectorAll('.view');

// Employees view
const employeesLoading = document.getElementById('employees-loading');
const employeesEmpty = document.getElementById('employees-empty');
const employeesError = document.getElementById('employees-error');
const employeesTableWrapper = document.getElementById('employees-table-wrapper');
const employeesTbody = document.getElementById('employees-tbody');
const addEmployeeBtn = document.getElementById('add-employee-btn');

// Attendance view
const attendanceEmployeeSelect = document.getElementById('attendance-employee-select');
const markAttendanceBtn = document.getElementById('mark-attendance-btn');
const attendanceLoading = document.getElementById('attendance-loading');
const attendanceEmpty = document.getElementById('attendance-empty');
const attendanceSelectPrompt = document.getElementById('attendance-select-prompt');
const attendanceTableWrapper = document.getElementById('attendance-table-wrapper');
const attendanceTbody = document.getElementById('attendance-tbody');

// Modals
const employeeModal = document.getElementById('employee-modal');
const attendanceModal = document.getElementById('attendance-modal');
const deleteModal = document.getElementById('delete-modal');

// Forms
const employeeForm = document.getElementById('employee-form');
const attendanceForm = document.getElementById('attendance-form');

// Toast
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

/* ========================================
   Navigation
======================================== */
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        const viewName = link.dataset.view;
        
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        views.forEach(v => v.classList.add('hidden'));
        views.forEach(v => v.classList.remove('active'));
        
        const targetView = document.getElementById(`${viewName}-view`);
        targetView.classList.remove('hidden');
        targetView.classList.add('active');
        
        if (viewName === 'attendance') {
            populateAttendanceSelect();
        }
    });
});

/* ========================================
   Toast Notifications
======================================== */
function showToast(message, type = 'default') {
    toastMessage.textContent = message;
    toast.className = 'toast';
    if (type === 'success') toast.classList.add('success');
    if (type === 'error') toast.classList.add('error');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

/* ========================================
   Employee Functions
======================================== */
async function loadEmployees() {
    employeesLoading.classList.remove('hidden');
    employeesEmpty.classList.add('hidden');
    employeesError.classList.add('hidden');
    employeesTableWrapper.classList.add('hidden');
    
    try {
        const response = await fetch('/api/employees');
        if (!response.ok) throw new Error('Failed to load employees');
        
        const result = await response.json();
        employees = result.data;
        
        employeesLoading.classList.add('hidden');
        
        if (employees.length === 0) {
            employeesEmpty.classList.remove('hidden');
        } else {
            renderEmployeesTable();
            employeesTableWrapper.classList.remove('hidden');
        }
    } catch (error) {
        employeesLoading.classList.add('hidden');
        employeesError.classList.remove('hidden');
        console.error('Error loading employees:', error);
    }
}

function renderEmployeesTable() {
    employeesTbody.innerHTML = employees.map(emp => `
        <tr>
            <td><strong>${escapeHtml(emp.employee_id)}</strong></td>
            <td>${escapeHtml(emp.full_name)}</td>
            <td>${escapeHtml(emp.email)}</td>
            <td>${escapeHtml(emp.department)}</td>
            <td>
                <button class="btn btn-icon" onclick="confirmDelete('${escapeHtml(emp.employee_id)}', '${escapeHtml(emp.full_name)}')" title="Delete">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
            </td>
        </tr>
    `).join('');
}

function openEmployeeModal() {
    employeeForm.reset();
    clearFormErrors('employee-form');
    employeeModal.classList.remove('hidden');
}

function closeEmployeeModal() {
    employeeModal.classList.add('hidden');
}

async function handleEmployeeSubmit(event) {
    event.preventDefault();
    clearFormErrors('employee-form');
    
    const submitBtn = document.getElementById('employee-submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Adding...';
    
    const payload = {
        employee_id: document.getElementById('emp-id').value.trim(),
        full_name: document.getElementById('emp-name').value.trim(),
        email: document.getElementById('emp-email').value.trim(),
        department: document.getElementById('emp-dept').value.trim()
    };
    
    try {
        const response = await fetch('/api/employees', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            if (result.errors) {
                displayFormErrors(result.errors, {
                    employee_id: 'emp-id',
                    full_name: 'emp-name',
                    email: 'emp-email',
                    department: 'emp-dept'
                });
            }
            showToast(result.message || 'Failed to add employee', 'error');
        } else {
            closeEmployeeModal();
            showToast('Employee added successfully', 'success');
            loadEmployees();
        }
    } catch (error) {
        showToast('An error occurred', 'error');
        console.error('Error adding employee:', error);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Add Employee';
    }
}

function confirmDelete(employeeId, fullName) {
    deleteEmployeeId = employeeId;
    document.getElementById('delete-emp-name').textContent = fullName;
    deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
    deleteModal.classList.add('hidden');
    deleteEmployeeId = null;
}

async function handleDeleteConfirm() {
    if (!deleteEmployeeId) return;
    
    const confirmBtn = document.getElementById('confirm-delete-btn');
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Deleting...';
    
    try {
        const response = await fetch(`/api/employees/${deleteEmployeeId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const result = await response.json();
            showToast(result.message || 'Failed to delete employee', 'error');
        } else {
            closeDeleteModal();
            showToast('Employee deleted successfully', 'success');
            loadEmployees();
        }
    } catch (error) {
        showToast('An error occurred', 'error');
        console.error('Error deleting employee:', error);
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Delete';
    }
}

/* ========================================
   Attendance Functions
======================================== */
function populateAttendanceSelect() {
    attendanceEmployeeSelect.innerHTML = '<option value="">-- Select Employee --</option>';
    employees.forEach(emp => {
        const option = document.createElement('option');
        option.value = emp.employee_id;
        option.textContent = `${emp.full_name} (${emp.employee_id})`;
        attendanceEmployeeSelect.appendChild(option);
    });
}

attendanceEmployeeSelect.addEventListener('change', () => {
    const employeeId = attendanceEmployeeSelect.value;
    markAttendanceBtn.disabled = !employeeId;
    
    if (employeeId) {
        selectedEmployeeId = employeeId;
        loadAttendance(employeeId);
    } else {
        selectedEmployeeId = null;
        attendanceTableWrapper.classList.add('hidden');
        attendanceEmpty.classList.add('hidden');
        attendanceSelectPrompt.classList.remove('hidden');
    }
});

async function loadAttendance(employeeId) {
    attendanceSelectPrompt.classList.add('hidden');
    attendanceEmpty.classList.add('hidden');
    attendanceTableWrapper.classList.add('hidden');
    attendanceLoading.classList.remove('hidden');
    
    try {
        const response = await fetch(`/api/employees/${employeeId}/attendance`);
        if (!response.ok) throw new Error('Failed to load attendance');
        
        const result = await response.json();
        const records = result.data;
        
        attendanceLoading.classList.add('hidden');
        
        if (records.length === 0) {
            attendanceEmpty.classList.remove('hidden');
        } else {
            renderAttendanceTable(records);
            attendanceTableWrapper.classList.remove('hidden');
        }
    } catch (error) {
        attendanceLoading.classList.add('hidden');
        showToast('Failed to load attendance records', 'error');
        console.error('Error loading attendance:', error);
    }
}

function renderAttendanceTable(records) {
    attendanceTbody.innerHTML = records.map(record => `
        <tr>
            <td>${formatDate(record.date)}</td>
            <td>
                <span class="badge ${record.status === 'Present' ? 'badge-success' : 'badge-danger'}">
                    ${escapeHtml(record.status)}
                </span>
            </td>
        </tr>
    `).join('');
}

function openAttendanceModal() {
    if (!selectedEmployeeId) return;
    
    const emp = employees.find(e => e.employee_id === selectedEmployeeId);
    if (!emp) return;
    
    attendanceForm.reset();
    clearFormErrors('attendance-form');
    document.getElementById('attendance-emp-name').textContent = `${emp.full_name} (${emp.employee_id})`;
    document.getElementById('att-date').value = new Date().toISOString().split('T')[0];
    attendanceModal.classList.remove('hidden');
}

function closeAttendanceModal() {
    attendanceModal.classList.add('hidden');
}

async function handleAttendanceSubmit(event) {
    event.preventDefault();
    clearFormErrors('attendance-form');
    
    const submitBtn = document.getElementById('attendance-submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
    
    const payload = {
        date: document.getElementById('att-date').value,
        status: document.getElementById('att-status').value
    };
    
    try {
        const response = await fetch(`/api/employees/${selectedEmployeeId}/attendance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            if (result.errors) {
                displayFormErrors(result.errors, {
                    date: 'att-date',
                    status: 'att-status'
                });
            }
            showToast(result.message || 'Failed to mark attendance', 'error');
        } else {
            closeAttendanceModal();
            showToast('Attendance marked successfully', 'success');
            loadAttendance(selectedEmployeeId);
        }
    } catch (error) {
        showToast('An error occurred', 'error');
        console.error('Error marking attendance:', error);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Mark Attendance';
    }
}

/* ========================================
   Utility Functions
======================================== */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function clearFormErrors(formId) {
    const form = document.getElementById(formId);
    form.querySelectorAll('.form-control').forEach(input => {
        input.classList.remove('error');
    });
    form.querySelectorAll('.error-text').forEach(span => {
        span.textContent = '';
    });
}

function displayFormErrors(errors, fieldMapping) {
    Object.entries(errors).forEach(([field, message]) => {
        const inputId = fieldMapping[field];
        if (inputId) {
            const input = document.getElementById(inputId);
            const errorSpan = document.getElementById(`${inputId}-error`);
            if (input) input.classList.add('error');
            if (errorSpan) errorSpan.textContent = message;
        }
    });
}

/* ========================================
   Event Listeners
======================================== */
addEmployeeBtn.addEventListener('click', openEmployeeModal);
markAttendanceBtn.addEventListener('click', openAttendanceModal);
document.getElementById('confirm-delete-btn').addEventListener('click', handleDeleteConfirm);

// Close modals on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeEmployeeModal();
        closeAttendanceModal();
        closeDeleteModal();
    }
});

/* ========================================
   Initialize
======================================== */
loadEmployees();
