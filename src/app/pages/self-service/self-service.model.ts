export enum SelfServiceApplicationType {
  Employment_Certificate,
  No_Objection_Certificate,
  Resignation_Letter,
}

export class SelfServiceRequiredFieldRequest {
  fatherName: boolean = false;
  motherName: boolean = false;
  serviceApplicationType: boolean = false;
  organization: boolean = false;
  permanentAddress: boolean = false;
  passportNumber: boolean = false;
  visitCountry: boolean = false;
  purposeOfVisit: boolean = false;
  startDate: boolean = false;
  endDate: boolean = false;
  employeeType: boolean = false;
  applicationRemarks: boolean = false;
  durationForNoc: boolean = false;
  leaveType: boolean = false;
  relieverNameWithProject: boolean = false;
  lastWorkingDate: boolean = false;
  reasonForResignation: boolean = false;
  employeeTypeLabel: string;
  projectName: boolean = false;
}

export class SelfServiceRequestDto {
  id: number;
  employeeId: number;
  fatherName: string;
  motherName: string;
  permanentAddress: string;
  organization: string;
  passportNumber: string;
  visitCountry: string;
  purposeOfVisit: string;
  employeeType: string;
  startDate: string;
  endDate: string;
  selfServiceApplicationType: SelfServiceApplicationType;
  applicationRemarks: string;
  durationForNoc: number;
  leaveType: string;
  relieverNameWithProject: string;
  lastWorkingDate: string;
  reasonForResignation: string;
  projectName: string;
}
export class Employee {
  department: string;
  name: string;
  id: string;
}

export class SelfServiceApplication {
  id: number;
  employeeId: number;
  registrationNumber: string;
  applicationDate: string;
  employeeName: string;
  designation: string;
  department: string;
  approvalStatus: string;
  selfServiceApplicationType: string;
  remarks: string;
  durationForNoc: number;
  leaveType: string;
  relieverNameWithProject: string;
  projectName: string;
  // Add other fields as needed
}

export class ResignationApplication {
  id: number;
  employeeId: number;
  registrationNumber: string | null;
  applicationDate: string;
  employeeName: string;
  gender: string | null;
  fatherName: string;
  motherName: string;
  permanentAddress: string | null;
  designation: string;
  department: string;
  joiningDate: string;
  organization: string;
  passportNumber: string | null;
  employeeType: string;
  visitCountry: string | null;
  purposeOfVisit: string | null;
  startDate: string | null;
  endDate: string | null;
  printCount: number;
  createdBy: number;
  lastModifiedBy: number | null;
  createdAt: string;
  lastModifiedAt: string | null;
  version: number;
  approvedBy: number | null;
  approvedAt: string | null;
  approvalStatus: string;
  remarks: string | null;
  reasonForRejection: string | null;
  selfServiceApplicationType: string;
  durationForNoc: number | null;
  leaveType: string | null;
  relieverNameWithProject: string | null;
  lastWorkingDate: string;
  resignationDate: string;
  typeOfSeparation: string;
  noticePeriodStatus: string;
  actualNoticePeriodDays: number;
  requiredNoticePeriodDays: number;
  noticePeriodRemarks: string;
  reasonForResignation: string;
  exitInterviewLink: string | null;
  lineManagerRemark: string | null;
  approvedByLineManager: number | null;
  approvedByLineManagerAt: string | null;
  hrRemark: string | null;
  approvedByHr: number | null;
  approvedByHrAt: string | null;
  hodRemark: string | null;
  approvedByHod: number | null;
  approvedByHodAt: string | null;
  resignationApprovedStatus: string | null;
  projectName: string | null;
}

export class SearchResponse {
  isLineManager: boolean;
  isHR: boolean;
  isHOD: boolean;
  applications: ResignationApplication[];
}
