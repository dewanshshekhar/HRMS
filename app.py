import re
from datetime import datetime

from flask import Flask, jsonify, request
from flask_cors import CORS
from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError

from models import Attendance, Employee, db
from schemas import (
    AttendanceCreate,
    AttendanceDataResponse,
    AttendanceListResponse,
    AttendanceResponse,
    EmployeeCreate,
    EmployeeDataResponse,
    EmployeeListResponse,
    EmployeeResponse,
)


EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
ALLOWED_STATUS = {"Present", "Absent"}


def create_app():
	app = Flask(__name__, static_folder="dist", static_url_path="")
	app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///hrms.db"
	app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

	# Enable CORS for React frontend
	CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])

	db.init_app(app)

	with app.app_context():
		db.create_all()

	@app.get("/")
	def index():
		return app.send_static_file("index.html")

	@app.get("/api/employees")
	def list_employees():
		employees = Employee.query.order_by(Employee.created_at.desc()).all()
		response = EmployeeListResponse(
			data=[EmployeeResponse.model_validate(emp) for emp in employees]
		)
		return jsonify(response.model_dump(mode="json"))

	@app.post("/api/employees")
	def add_employee():
		payload = request.get_json(silent=True) or {}
		
		# Validate with Pydantic
		try:
			employee_data = EmployeeCreate(
				employee_id=(payload.get("employee_id") or "").strip(),
				full_name=(payload.get("full_name") or "").strip(),
				email=(payload.get("email") or "").strip().lower(),
				department=(payload.get("department") or "").strip(),
			)
		except ValidationError as e:
			errors = {}
			for error in e.errors():
				field = error["loc"][0] if error["loc"] else "general"
				errors[field] = error["msg"]
			return jsonify({"message": "Validation failed.", "errors": errors}), 400

		employee = Employee(
			employee_id=employee_data.employee_id,
			full_name=employee_data.full_name,
			email=employee_data.email,
			department=employee_data.department,
		)
		db.session.add(employee)
		try:
			db.session.commit()
		except IntegrityError:
			db.session.rollback()
			return (
				jsonify(
					{
						"message": "Employee already exists.",
						"errors": {
							"employee_id": "Employee ID or email already exists."
						},
					}
				),
				409,
			)

		response = EmployeeDataResponse(
			data=EmployeeResponse.model_validate(employee)
		)
		return jsonify(response.model_dump(mode="json")), 201

	@app.delete("/api/employees/<string:employee_id>")
	def delete_employee(employee_id):
		employee = Employee.query.filter_by(employee_id=employee_id).first()
		if not employee:
			return jsonify({"message": "Employee not found."}), 404
		db.session.delete(employee)
		db.session.commit()
		return jsonify({"message": "Employee deleted."})

	@app.get("/api/employees/<string:employee_id>/attendance")
	def list_attendance(employee_id):
		employee = Employee.query.filter_by(employee_id=employee_id).first()
		if not employee:
			return jsonify({"message": "Employee not found."}), 404
		records = (
			Attendance.query.filter_by(employee_id=employee_id)
			.order_by(Attendance.date.desc())
			.all()
		)
		response = AttendanceListResponse(
			data=[AttendanceResponse.model_validate(rec) for rec in records]
		)
		return jsonify(response.model_dump(mode="json"))

	@app.post("/api/employees/<string:employee_id>/attendance")
	def mark_attendance(employee_id):
		employee = Employee.query.filter_by(employee_id=employee_id).first()
		if not employee:
			return jsonify({"message": "Employee not found."}), 404

		payload = request.get_json(silent=True) or {}
		
		# Validate with Pydantic
		try:
			attendance_data = AttendanceCreate(
				date=(payload.get("date") or "").strip(),
				status=(payload.get("status") or "").strip().title(),
			)
		except ValidationError as e:
			errors = {}
			for error in e.errors():
				field = error["loc"][0] if error["loc"] else "general"
				errors[field] = error["msg"]
			return jsonify({"message": "Validation failed.", "errors": errors}), 400

		# Additional validation
		errors = {}
		try:
			parsed_date = datetime.strptime(attendance_data.date, "%Y-%m-%d").date()
		except ValueError:
			errors["date"] = "Date must be in YYYY-MM-DD format."
			parsed_date = None
		
		if attendance_data.status not in ALLOWED_STATUS:
			errors["status"] = "Status must be Present or Absent."

		if errors:
			return jsonify({"message": "Validation failed.", "errors": errors}), 400

		attendance = Attendance(
			employee_id=employee_id,
			date=parsed_date,
			status=attendance_data.status
		)
		db.session.add(attendance)
		try:
			db.session.commit()
		except IntegrityError:
			db.session.rollback()
			return (
				jsonify(
					{
						"message": "Attendance already marked for this date.",
						"errors": {"date": "Duplicate attendance date."},
					}
				),
				409,
			)

		response = AttendanceDataResponse(
			data=AttendanceResponse.model_validate(attendance)
		)
		return jsonify(response.model_dump(mode="json")), 201

	@app.errorhandler(404)
	def not_found(_error):
		return jsonify({"message": "Resource not found."}), 404

	@app.errorhandler(405)
	def method_not_allowed(_error):
		return jsonify({"message": "Method not allowed."}), 405

	@app.errorhandler(500)
	def server_error(_error):
		return jsonify({"message": "Internal server error."}), 500

	return app


app = create_app()


if __name__ == "__main__":
	app.run(debug=True)
