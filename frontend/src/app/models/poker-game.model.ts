import { PayInfo } from './pay-info.model';

export class GamePlayer {
  PlayerId: string = '';
  PlayerName: string = '';
  Alias: string = '';
  WinningsInfo: PayInfo = new PayInfo();
  Place: number | null = null;
}

export class PokerGame {
  Id: string = '';
  NameOfGame: string = '';
  DateTimeOfGame: string = '';
  Players: GamePlayer[] = [];
  WTA: boolean = false;
  PayAmount: number = 0;
  TotalPayout: number = 0;
  PaymentsFinalized: boolean = false;
}

