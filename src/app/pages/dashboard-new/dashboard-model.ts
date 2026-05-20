export class AttendanceDurationCountInfo {

  totalRequiredWorkingHours: string;
  totalPresentHours: string;
  totalExtraHours: string;
  requiredWorkingHours: number;
  presentHours: number;
  extraHours: number;
}

export class AttendanceInTimeCount {

  beforeNineThirty: number;
  afterNineThirty: number;
  early: number;
  lessThenSixHours: number;
  weekendAndHoliday: number;
  onLeave: number;
}

export class DailyAttendance {

  y: number;
  x: string;
}

export class LeaveAvailableSpend {

  casualLeave: number;
  sickLeave: number;
  maternalLeave: number;
  paternalLeave: number;
  earnedLeave: number;
  matrimonialLeave: number;
  leaveWithoutPay: number;
  alternativeLeave: number;
  availableLeave: number;
  gender: symbol;
}
