import { PaymentType } from './payment-type.model';

export class Player {
  FriendlyName: string = '';
  AliasesUsed: string[] = [];
  PaymentTypes: PaymentType[] = [];
  NumberOfGamesPlayed: number = 0;
  TotalAmountOfDues: number = 0;
  TotalNumberofWins: number = 0;
  TotalAmountOfWins: number = 0;

  NetWinnings(): number {
    return this.TotalAmountOfWins - this.TotalAmountOfDues;
  }
}

