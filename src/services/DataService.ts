import * as fs from 'fs';
import * as path from 'path';
import { DataStore } from '../models/DataStore';
import { PokerGame } from '../models/PokerGame';
import { Player } from '../models/Player';

const DATA_DIR = path.join(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

export class DataService {
  private ensureDataDirectory(): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadData(): DataStore {
    this.ensureDataDirectory();
    
    if (!fs.existsSync(DATA_FILE)) {
      const defaultStore = new DataStore();
      this.saveData(defaultStore);
      return defaultStore;
    }

    try {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
      const data = JSON.parse(fileContent);
      return this.deserializeDataStore(data);
    } catch (error) {
      console.error('Error loading data:', error);
      return new DataStore();
    }
  }

  private saveData(store: DataStore): void {
    this.ensureDataDirectory();
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error saving data:', error);
      throw error;
    }
  }

  private deserializeDataStore(data: any): DataStore {
    const store = new DataStore();
    
    // Deserialize active games
    if (data.ActiveGames && data.ActiveGames.ActiveGames) {
      store.ActiveGames.ActiveGames = data.ActiveGames.ActiveGames.map((g: any) => 
        Object.assign(new PokerGame(), g)
      );
    }
    
    // Deserialize game history
    if (data.GameHistory && data.GameHistory.AllGames) {
      store.GameHistory.AllGames = data.GameHistory.AllGames.map((g: any) => 
        Object.assign(new PokerGame(), g)
      );
    }
    
    // Deserialize players
    if (data.Players) {
      store.Players = data.Players.map((p: any) => Object.assign(new Player(), p));
    }
    
    return store;
  }

  getDataStore(): DataStore {
    return this.loadData();
  }

  saveDataStore(store: DataStore): void {
    this.saveData(store);
  }

  // Helper methods for common operations
  getActiveGames(): PokerGame[] {
    return this.getDataStore().ActiveGames.ActiveGames;
  }

  getGameHistory(): PokerGame[] {
    return this.getDataStore().GameHistory.AllGames;
  }

  getPlayers(): Player[] {
    return this.getDataStore().Players;
  }

  addActiveGame(game: PokerGame): void {
    const store = this.getDataStore();
    store.ActiveGames.ActiveGames.push(game);
    this.saveDataStore(store);
  }

  removeActiveGame(gameId: string): boolean {
    const store = this.getDataStore();
    const index = store.ActiveGames.ActiveGames.findIndex(g => g.Id === gameId);
    if (index !== -1) {
      store.ActiveGames.ActiveGames.splice(index, 1);
      this.saveDataStore(store);
      return true;
    }
    return false;
  }

  updateActiveGame(game: PokerGame): boolean {
    const store = this.getDataStore();
    const index = store.ActiveGames.ActiveGames.findIndex(g => g.Id === game.Id);
    if (index !== -1) {
      store.ActiveGames.ActiveGames[index] = game;
      this.saveDataStore(store);
      return true;
    }
    return false;
  }

  finalizeGame(gameId: string): boolean {
    const store = this.getDataStore();
    const gameIndex = store.ActiveGames.ActiveGames.findIndex(g => g.Id === gameId);
    if (gameIndex !== -1) {
      const game = store.ActiveGames.ActiveGames[gameIndex];
      game.PaymentsFinalized = true;
      store.GameHistory.AllGames.push(game);
      store.ActiveGames.ActiveGames.splice(gameIndex, 1);
      this.saveDataStore(store);
      return true;
    }
    return false;
  }

  addPlayer(player: Player): void {
    const store = this.getDataStore();
    store.Players.push(player);
    this.saveDataStore(store);
  }

  updatePlayer(player: Player): boolean {
    const store = this.getDataStore();
    const index = store.Players.findIndex(p => p.FriendlyName === player.FriendlyName);
    if (index !== -1) {
      store.Players[index] = player;
      this.saveDataStore(store);
      return true;
    }
    return false;
  }

  getPlayer(friendlyName: string): Player | undefined {
    return this.getPlayers().find(p => p.FriendlyName === friendlyName);
  }
}

