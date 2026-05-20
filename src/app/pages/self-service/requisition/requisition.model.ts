export enum RequisitionStatus {
  PENDING = 'PENDING',
  HOD_APPROVED = 'HOD_APPROVED',
  HR_APPROVED = 'HR_APPROVED',
  POSITION_CREATED = 'POSITION_CREATED',
  JOB_POSTING_PUBLISHED = 'JOB_POSTING_PUBLISHED',
  RECRUITMENT_IN_PROGRESS = 'RECRUITMENT_IN_PROGRESS',
  OFFER_EXTENDED = 'OFFER_EXTENDED',
  POSITION_FILLED = 'POSITION_FILLED',
  REQUISITION_CLOSED = 'REQUISITION_CLOSED',
  REJECTED = 'REJECTED'
}

export interface Requisition {
  id?: number;
  employeeType: string;
  designation: string;
  department: string;
  project: string;
  requiredPosition?: number;
  replacementName?: string;
  requiredJoiningDate?: string;
  educationalQualifications: string;
  yearsOfExperience: number;
  skills: string;
  certifications: string;
  jobDescription: string;
  status?: RequisitionStatus;
  createdBy?: number;
  createdByName?: string;
  createdByEmployeeId?: string;
  createdByDesignation?: string;
  hodApprovedBy?: number;
  hrApprovedBy?: number;
  statusUpdatedBy?: number;
  rejectedBy?: number;
  reasonForRejection?: string;
  notes?: string;
  createdAt?: string;
  hodApprovedAt?: string;
  hrApprovedAt?: string;
  statusUpdatedAt?: string;
  rejectedAt?: string;
  lastModifiedAt?: string;
}
