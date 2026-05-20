export interface Referral {
  id?: number;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  positionAppliedFor?: string;
  relationship?: string;
  resumeUri?: string;
  referredById?: number;
  referredByName?: string;
  referralDate?: string;
  status?: string;
  remarks?: string;
  jobOpening?: string;
}

export interface ReferralRequest {
  id?: number;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  positionAppliedFor?: string;
  relationship?: string;
  resumeUri?: string;
  referredById?: number;
  remarks?: string;
  jobOpening?: string;
}

