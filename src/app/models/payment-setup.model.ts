export class PaymentSetup {
  id: number;
  tag: string;
  tagName: string;
  shift: string;
  amount: number;
  shiftHours: number;
  createdAt: Date | null;
  updatedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;

  constructor(data: any = {}) {
    this.id = data.id || 0;
    this.tag = data.tag || '';
    this.tagName = data.tagName || '';
    this.shift = data.shift || '';
    this.amount = data.amount || 0;
    this.shiftHours = data.shiftHours || 0;
    this.createdAt = data.createdAt ? new Date(data.createdAt) : null;
    this.updatedAt = data.updatedAt ? new Date(data.updatedAt) : null;
    this.createdBy = data.createdBy || null;
    this.updatedBy = data.updatedBy || null;
  }
} 