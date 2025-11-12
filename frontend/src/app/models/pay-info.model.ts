export class PayInfo {
  Dues: number = 0;
  Won: number = 0;
  Paid: boolean = false;

  Net(): number {
    return this.Won - this.Dues;
  }
}

