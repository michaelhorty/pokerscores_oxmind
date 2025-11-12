import { PaymentType } from './PaymentType';

export class Player {
  FriendlyName: string;
  AliasesUsed: string[];
  PaymentTypes: PaymentType[];
  NumberOfGamesPlayed: number;
  TotalAmountOfDues: number;
  TotalNumberofWins: number;
  TotalAmountOfWins: number;

  constructor(friendlyName: string = '') {
    this.FriendlyName = friendlyName;
    this.AliasesUsed = [];
    this.PaymentTypes = [];
    this.NumberOfGamesPlayed = 0;
    this.TotalAmountOfDues = 0;
    this.TotalNumberofWins = 0;
    this.TotalAmountOfWins = 0;
  }

  NetWinnings(): number {
    return this.TotalAmountOfWins - this.TotalAmountOfDues;
  }
}

