export class EmployeeNameWithId {
  public id: string;
  public name: string;
  public department: string;

  constructor(id: string, name: string, department: string) {
    this.id = id;
    this.name = name;
    this.department = department;
  }
}
