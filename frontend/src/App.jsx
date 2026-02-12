import { useState } from 'react';
import Header from './components/Header';
import EmployeesView from './components/EmployeesView';
import AttendanceView from './components/AttendanceView';
import Toast from './components/Toast';
import { ToastProvider } from './context/ToastContext';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('employees');
  const [employees, setEmployees] = useState([]);

  return (
    <ToastProvider>
      <div className="app">
        <Header activeView={activeView} onViewChange={setActiveView} />
        <main className="main container">
          {activeView === 'employees' ? (
            <EmployeesView employees={employees} setEmployees={setEmployees} />
          ) : (
            <AttendanceView employees={employees} />
          )}
        </main>
        <Toast />
      </div>
    </ToastProvider>
  );
}

export default App;
