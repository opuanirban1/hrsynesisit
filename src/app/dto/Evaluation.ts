export class Evaluation {
  private id: number;
  private employeeId: number;
  private year: number;
  private evaluationBy: number;

  constructor(employeeId: number, year: number, evaluationBy: number, id?: number,) {
    this.id = id;
    this.employeeId = employeeId;
    this.year = year;
    this.evaluationBy = evaluationBy;
  }
}

