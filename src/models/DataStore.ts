import { ActiveGames } from './ActiveGames';
import { GameHistory } from './GameHistory';
import { Player } from './Player';

export class DataStore {
  ActiveGames: ActiveGames;
  GameHistory: GameHistory;
  Players: Player[];

  constructor() {
    this.ActiveGames = new ActiveGames();
    this.GameHistory = new GameHistory();
    this.Players = [];
  }
}

