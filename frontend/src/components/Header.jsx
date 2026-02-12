export default function Header({ activeView, onViewChange }) {
  return (
    <header className="header">
      <div className="container header-content">
        <h1 className="logo">HRMS <span>Lite</span></h1>
        <nav className="nav">
          <button
            className={`nav-link ${activeView === 'employees' ? 'active' : ''}`}
            onClick={() => onViewChange('employees')}
          >
            Employees
          </button>
          <button
            className={`nav-link ${activeView === 'attendance' ? 'active' : ''}`}
            onClick={() => onViewChange('attendance')}
          >
            Attendance
          </button>
        </nav>
      </div>
    </header>
  );
}
