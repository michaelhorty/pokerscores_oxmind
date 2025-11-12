export class PayInfo {
  Dues: number;
  Won: number;
  Paid: boolean;

  constructor(dues: number = 0, won: number = 0, paid: boolean = false) {
    this.Dues = dues;
    this.Won = won;
    this.Paid = paid;
  }

  Net(): number {
    return this.Won - this.Dues;
  }
}

