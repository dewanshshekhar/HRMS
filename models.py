from datetime import date

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Employee(db.Model):
	__tablename__ = "employees"

	id = db.Column(db.Integer, primary_key=True)
	employee_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
	full_name = db.Column(db.String(120), nullable=False)
	email = db.Column(db.String(120), unique=True, nullable=False, index=True)
	department = db.Column(db.String(120), nullable=False)
	created_at = db.Column(db.DateTime, server_default=db.func.now())

	attendance_records = db.relationship(
		"Attendance",
		backref="employee",
		cascade="all, delete-orphan",
		lazy=True,
	)

	def to_dict(self):
		return {
			"employee_id": self.employee_id,
			"full_name": self.full_name,
			"email": self.email,
			"department": self.department,
			"created_at": self.created_at.isoformat() if self.created_at else None,
		}


class Attendance(db.Model):
	__tablename__ = "attendance"

	id = db.Column(db.Integer, primary_key=True)
	employee_id = db.Column(
		db.String(50),
		db.ForeignKey("employees.employee_id"),
		nullable=False,
		index=True,
	)
	date = db.Column(db.Date, nullable=False)
	status = db.Column(db.String(10), nullable=False)  # Present / Absent
	created_at = db.Column(db.DateTime, server_default=db.func.now())

	__table_args__ = (
		db.UniqueConstraint("employee_id", "date", name="uq_employee_date"),
	)

	def to_dict(self):
		return {
			"employee_id": self.employee_id,
			"date": self.date.isoformat() if isinstance(self.date, date) else None,
			"status": self.status,
			"created_at": self.created_at.isoformat() if self.created_at else None,
		}
