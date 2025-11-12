import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PokerGame, GamePlayer } from '../models/poker-game.model';
import { Player } from '../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // Games
  getActiveGames(): Observable<PokerGame[]> {
    return this.http.get<PokerGame[]>(`${this.apiUrl}/games/active`);
  }

  getGameHistory(dateFrom?: string, dateTo?: string): Observable<PokerGame[]> {
    let url = `${this.apiUrl}/games/history`;
    const params: string[] = [];
    if (dateFrom) params.push(`dateFrom=${dateFrom}`);
    if (dateTo) params.push(`dateTo=${dateTo}`);
    if (params.length > 0) url += '?' + params.join('&');
    return this.http.get<PokerGame[]>(url);
  }

  getGame(id: string): Observable<PokerGame> {
    return this.http.get<PokerGame>(`${this.apiUrl}/games/${id}`);
  }

  createGame(game: Partial<PokerGame>): Observable<PokerGame> {
    return this.http.post<PokerGame>(`${this.apiUrl}/games`, game);
  }

  updateGame(id: string, game: Partial<PokerGame>): Observable<PokerGame> {
    return this.http.put<PokerGame>(`${this.apiUrl}/games/${id}`, game);
  }

  deleteGame(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/games/${id}`);
  }

  finalizeGame(id: string, paymentRules?: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/games/${id}/finalize`, { paymentRules });
  }

  // Game Players
  addPlayerToGame(gameId: string, playerName: string, alias?: string): Observable<GamePlayer> {
    return this.http.post<GamePlayer>(`${this.apiUrl}/games/${gameId}/players`, {
      PlayerName: playerName,
      Alias: alias
    });
  }

  updateGamePlayer(gameId: string, playerId: string, updates: Partial<GamePlayer>): Observable<GamePlayer> {
    return this.http.put<GamePlayer>(`${this.apiUrl}/games/${gameId}/players/${playerId}`, updates);
  }

  removePlayerFromGame(gameId: string, playerId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/games/${gameId}/players/${playerId}`);
  }

  setPlayerPlace(gameId: string, playerId: string, place: number, recalculatePayments: boolean = false): Observable<GamePlayer> {
    return this.http.post<GamePlayer>(`${this.apiUrl}/games/${gameId}/players/${playerId}/place`, {
      place,
      recalculatePayments
    });
  }

  // Players
  getPlayers(): Observable<Player[]> {
    return this.http.get<Player[]>(`${this.apiUrl}/players`);
  }

  getPlayer(name: string): Observable<Player> {
    return this.http.get<Player>(`${this.apiUrl}/players/${encodeURIComponent(name)}`);
  }

  createPlayer(player: Partial<Player>): Observable<Player> {
    return this.http.post<Player>(`${this.apiUrl}/players`, player);
  }

  updatePlayer(name: string, player: Partial<Player>): Observable<Player> {
    return this.http.put<Player>(`${this.apiUrl}/players/${encodeURIComponent(name)}`, player);
  }

  // Reports
  getPlayerReport(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/reports/players`);
  }

  getGameReport(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/reports/games/${id}`);
  }
}

