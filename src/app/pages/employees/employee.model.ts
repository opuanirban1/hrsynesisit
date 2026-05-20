export class EmployeeInfoForAdminDto {
  employeeName: string;
  designation: number;
  department: number;
  jobGrade: string;
  officeEmail: string;
  dateOfJoining: string;
  typesOfEmployment: string;
  typesOfEmployee: string;
  supervisorId: number;
  gender: string;
}

export class UserRoleInfo {
  roleName: string;
  levelOfPermission: string;
  employeeId: number;
}
