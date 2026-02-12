# HRMS-Lite

A lightweight Human Resource Management System for managing employees and attendance.

## Features

- **Employee Management**: Add, view, and delete employees
- **Attendance Tracking**: Mark and view attendance records per employee
- **RESTful API**: Full REST API with Pydantic validation and error handling
- **Modern UI**: Clean, responsive React frontend

## Tech Stack

- **Backend**: Python, Flask, Flask-SQLAlchemy, Pydantic
- **Database**: SQLite
- **Frontend**: React 19, Vite

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 18+

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/calebjubal/HRMS-Lite.git
   cd HRMS-Lite
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

### Development

Run both the Flask backend and React frontend in development mode:

1. Start the Flask backend:
   ```bash
   python app.py
   ```

2. In another terminal, start the React dev server:
   ```bash
   cd frontend
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

### Production Build

Build the React frontend and serve with Flask:

```bash
cd frontend
npm run build
cd ..
python app.py
```

Then open `http://127.0.0.1:5000`


## API Endpoints

### Employees

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | List all employees |
| POST | `/api/employees` | Add a new employee |
| DELETE | `/api/employees/<employee_id>` | Delete an employee |

### Attendance

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees/<employee_id>/attendance` | Get attendance records |
| POST | `/api/employees/<employee_id>/attendance` | Mark attendance |

## Project Structure

```
HRMS-Lite/
├── app.py              # Flask application and API routes
├── models.py           # SQLAlchemy database models
├── schemas.py          # Pydantic validation schemas
├── requirements.txt    # Python dependencies
├── frontend/           # React frontend
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── context/    # React context providers
│   │   ├── services/   # API service layer
│   │   ├── App.jsx     # Main application component
│   │   └── App.css     # Application styles
│   ├── package.json
│   └── vite.config.js
├── dist/               # Production build output
└── README.md
```

## Pydantic Schemas

The API uses Pydantic models for request/response validation:

- `EmployeeCreate` / `EmployeeResponse` - Employee data validation
- `AttendanceCreate` / `AttendanceResponse` - Attendance record validation
- `DashboardSummary` - Dashboard metrics
- `DepartmentResponse` - Department data
- `AdminResponse` - Admin user data

## License

MIT License
