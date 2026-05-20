export class EmployeeBasicInfo {
  workLocation: string;
  officialPhoneNumber: string;
  phoneNumber: string;
  personalEmail: string;
  fatherName: string;
  motherName: string;
  nidNumber: string;
  employeeId: number;
  maritalStatus: string;
  bloodGroup: string;
  religion: string;
  gender: string;
  nationality: string;
  birthPlace: string;
  tin: string;
  passportNumber: string;
  birthDate: string;
  changesColumns: string;
  approveCount: number;
  requestCount: number;
  approveStatus: string;
  imageByte: string;
  digitalSignature: string;
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactAddress: string;
  emergencyContactMobile: string;
}

export class EducationInformation {

  employeeId: number;
  approveStatus: string;
  educationInformationLists: EducationInformationList[];
}

export class NomineeInformation {

  employeeId: number;
  approveStatus: string;
  nomineeInformationList: NomineeInformationList[];
}
export class RejectedEmployeeInfoDto {

  employeeId: number;
  rejectedReason: string;
}

export class NomineeInformationList {
  nomineeName: string;
  nomineePhoneNumber: string;
  relationWithNominee: string;
  nomineeNidNumber: string;
  // nomineeEmail: string;
  isNominee: boolean;
  isInsuranceNominee: boolean;
  isProvidentFundNominee: boolean;
  isGratuityNominee: boolean;
  presentAddress: string;
  permanentAddress: string;
  birthDate: string;
  changesColumns: string;
  approveCount: number;
  requestCount: number;
  approveStatus: string;
  occupation: string;
  academicQualification: string;
  bloodGroup: string;
  gender: string;
  isSynesisEmployee: boolean;
  designation: string;
  department: string;
}

export class EducationInformationList {

  level: string;
  duration: string;
  startingYear: string;
  degree: string;
  institute: string;
  subject: string;
  passingYear: string;
  resultType: string;
  result: string;
  changesColumns: string;
  approveCount: number;
  requestCount: number;
  approveStatus: string;
  achievement: string;

}

export class ExperienceList {

  organizationName: string;
  designation: string;
  department: string;
  joiningDate: string;
  departureDate: string;
  responsibilities: string;
  address: string;
  totalDuration: string;
  changesColumns: string;
  approveCount: number;
  requestCount: number;
  approveStatus: string;
  isCurrent: boolean;
}

export class ExperienceInformation {

  employeeId: number;
  approveStatus: string;
  experienceList: ExperienceList[] = [];
}

export class TrainingAndCertificate {

  type: string;
  trainingTitle: string;
  institute: string;
  certificationNumber: string;
  duration: string;
  yearOfHeld: string;
  changesColumns: string;
  approveCount: number;
  requestCount: number;
  approveStatus: string;
  // startDate = Training "Start Date" / Certification "Issue Date"
  // endDate   = Training "End Date"   / Certification "Expiry Date"
  startDate: string;
  endDate: string;
  attachmentLink: string;
  remarks: string;
}

export class Address {

  type: string;
  district: string;
  thana: string;
  postCode: string;
  address: string;
  changesColumns: string;
  approveCount: number;
  requestCount: number;
  approveStatus: string;
  roadBlockHouse: string;
}

export class TrainingAndCertificateInfo {

  employeeId: number;
  approveStatus: string;
  programType: string;
  certificateLists: TrainingAndCertificate[] = [];
}

export class AddressInfo {

  employeeId: number;
  approveStatus: string;
  addressList: Address[] = [];
}

export class BankInfo {

  bankName: string;
  branchName: string;
  accountNumber: string;
  accountName: string;
  routingNumber: string;
  employeeId: number;
  changesColumns: string;
  approveCount: number;
  requestCount: number;
  approveStatus: string;
}

export class EmployeeInformationForApproveDto {
  workLocation: string;
  officialPhoneNumber: string;
  contactNumber: string;
  personalEmail: string;
  fatherName: string;
  motherName: string;
  nidNumber: string;
  employeeId: number;
  maritalStatus: string;
  bloodGroup: string;
  religion: string;
  gender: string;
  nationality: string;
  birthPlace: string;
  birthDate: string;
  eTinNumber: string;
  approve: boolean;
  approveBy: number;
  addressInfoDto: AddressInfo;
  bankInfoDto: BankInfo;
  experienceInformationDto: ExperienceInformation;
  employeeTrainingAndCertificateDto: TrainingAndCertificateInfo;
  educationInformationDto: EducationInformation;
}

export const STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVE',
  VERIFY: 'VERIFY',
};

export const TRAINING_TYPE = {
  TRAINING: 'TRAINING',
  CERTIFICATION: 'CERTIFICATION',
  OTHER: 'OTHER',
};
