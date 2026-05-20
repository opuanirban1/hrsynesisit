export class AttendanceApproveRequest {
  id: number;
  status: number;
}

export class ApprovalRequestList {
  applicationId: number[] = [];
  status: number;
}
