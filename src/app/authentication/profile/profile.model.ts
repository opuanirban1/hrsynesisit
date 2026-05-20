export class UserInfo {
  id: string;
  previousEmpId: string;
  fullName: string;
  phoneNumber: string;
  officialEmail: string;
  personalEmail: string;
  emergencyContact: string;
  nationality: string;
  identificationNo: string;
  birthDate: string;
  birthPlace: string;
  gender: string;
  religion: string;
  maritalStatus: string;
  bloodGroup: string;
  joiningDate: string;
  employmentType: string;
  department: Department = new Department();
  designation: Designation = new Designation();
}

export class Department {
  id: string;
  longName: string;
  shortName: string;
  createdBy: string;
  createdAt: string;
  lastModifiedBy: string;
  lastModifiedAt: string;
}

export class Designation {
  id: string;
  longName: string;
  shortName: string;
  createdBy: string;
  createdAt: string;
  lastModifiedBy: string;
  lastModifiedAt: string;
}

export class UploadProfilePicture {
  profilePicture: string;
  folderName: string;
  employeeId: number;
  fileType: string;
}
