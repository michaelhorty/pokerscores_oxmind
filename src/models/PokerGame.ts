import { Player } from './Player';
import { PayInfo } from './PayInfo';

export class GamePlayer {
  PlayerId: string;
  PlayerName: string;
  Alias: string;
  WinningsInfo: PayInfo;
  Place: number | null;

  constructor(playerId: string = '', playerName: string = '', alias: string = '') {
    this.PlayerId = playerId;
    this.PlayerName = playerName;
    this.Alias = alias;
    this.WinningsInfo = new PayInfo();
    this.Place = null;
  }
}

export class PokerGame {
  Id: string;
  NameOfGame: string;
  DateTimeOfGame: string;
  Players: GamePlayer[];
  WTA: boolean;
  PayAmount: number;
  TotalPayout: number;
  PaymentsFinalized: boolean;

  constructor(nameOfGame: string = '', dateTimeOfGame: string = '', payAmount: number = 0) {
    this.Id = this.generateId();
    this.NameOfGame = nameOfGame;
    this.DateTimeOfGame = dateTimeOfGame;
    this.Players = [];
    this.WTA = false;
    this.PayAmount = payAmount;
    this.TotalPayout = 0;
    this.PaymentsFinalized = false;
  }

  private generateId(): string {
    return `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

