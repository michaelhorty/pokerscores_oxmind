import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { PokerGame, GamePlayer } from '../../models/poker-game.model';
import { Player } from '../../models/player.model';

@Component({
  selector: 'app-game-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, DatePipe],
  templateUrl: './game-detail.component.html',
  styleUrl: './game-detail.component.css'
})
export class GameDetailComponent implements OnInit {
  game: PokerGame | null = null;
  players: Player[] = [];
  availablePlayers: Player[] = [];
  selectedPlayerName: string = '';
  selectedAlias: string = '';
  newAlias: string = '';
  showAddPlayerForm = false;
  showPaymentRules = false;
  customPaymentRules = {
    firstPlace: 70,
    secondPlace: 30,
    thirdPlace: 20
  };
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    const gameId = this.route.snapshot.paramMap.get('id');
    if (gameId) {
      this.loadGame(gameId);
      this.loadAllPlayers();
    }
  }

  loadGame(gameId: string) {
    this.loading = true;
    this.apiService.getGame(gameId).subscribe({
      next: (game) => {
        this.game = game;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading game:', err);
        alert('Failed to load game');
        this.loading = false;
      }
    });
  }

  loadAllPlayers() {
    this.apiService.getPlayers().subscribe({
      next: (players) => {
        this.players = players;
        this.updateAvailablePlayers();
      },
      error: (err) => {
        console.error('Error loading players:', err);
      }
    });
  }

  updateAvailablePlayers() {
    if (!this.game) return;
    const gamePlayerNames = this.game.Players.map(p => p.PlayerName);
    this.availablePlayers = this.players.filter(p => !gamePlayerNames.includes(p.FriendlyName));
  }

  toggleAddPlayerForm() {
    this.showAddPlayerForm = !this.showAddPlayerForm;
    if (this.showAddPlayerForm) {
      this.updateAvailablePlayers();
    }
  }

  addPlayer() {
    if (!this.game || !this.selectedPlayerName) return;

    const player = this.players.find(p => p.FriendlyName === this.selectedPlayerName);
    if (!player) return;

    const alias = this.newAlias || this.selectedAlias || player.FriendlyName;

    this.apiService.addPlayerToGame(this.game.Id, this.selectedPlayerName, alias).subscribe({
      next: () => {
        this.loadGame(this.game!.Id);
        this.selectedPlayerName = '';
        this.selectedAlias = '';
        this.newAlias = '';
        this.showAddPlayerForm = false;
      },
      error: (err) => {
        console.error('Error adding player:', err);
        alert('Failed to add player');
      }
    });
  }

  removePlayer(playerId: string) {
    if (!this.game) return;
    if (confirm('Are you sure you want to remove this player from the game?')) {
      this.apiService.removePlayerFromGame(this.game.Id, playerId).subscribe({
        next: () => {
          this.loadGame(this.game!.Id);
        },
        error: (err) => {
          console.error('Error removing player:', err);
          alert('Failed to remove player');
        }
      });
    }
  }

  setPlayerPlace(gamePlayer: GamePlayer, place: number) {
    if (!this.game) return;
    this.apiService.setPlayerPlace(this.game.Id, gamePlayer.PlayerId, place, false).subscribe({
      next: () => {
        this.loadGame(this.game!.Id);
      },
      error: (err) => {
        console.error('Error setting place:', err);
        alert('Failed to set player place');
      }
    });
  }

  updatePlayerWinnings(gamePlayer: GamePlayer, won: number) {
    if (!this.game) return;
    gamePlayer.WinningsInfo.Won = won;
    this.apiService.updateGamePlayer(this.game.Id, gamePlayer.PlayerId, {
      WinningsInfo: gamePlayer.WinningsInfo
    }).subscribe({
      next: () => {
        this.loadGame(this.game!.Id);
      },
      error: (err) => {
        console.error('Error updating winnings:', err);
        alert('Failed to update winnings');
      }
    });
  }

  togglePaid(gamePlayer: GamePlayer) {
    if (!this.game) return;
    gamePlayer.WinningsInfo.Paid = !gamePlayer.WinningsInfo.Paid;
    this.apiService.updateGamePlayer(this.game.Id, gamePlayer.PlayerId, {
      WinningsInfo: gamePlayer.WinningsInfo
    }).subscribe({
      next: () => {
        // No need to reload, just update locally
      },
      error: (err) => {
        console.error('Error updating paid status:', err);
        gamePlayer.WinningsInfo.Paid = !gamePlayer.WinningsInfo.Paid; // Revert
        alert('Failed to update paid status');
      }
    });
  }

  finalizeGame() {
    if (!this.game) return;
    if (confirm('Are you sure you want to finalize this game? This will apply payment rules and move it to history.')) {
      const paymentRules = this.showPaymentRules ? this.customPaymentRules : undefined;
      this.apiService.finalizeGame(this.game.Id, paymentRules).subscribe({
        next: () => {
          this.router.navigate(['/']);
        },
        error: (err) => {
          console.error('Error finalizing game:', err);
          alert('Failed to finalize game');
        }
      });
    }
  }

  getPlayerAliases(playerName: string): string[] {
    const player = this.players.find(p => p.FriendlyName === playerName);
    return player ? [player.FriendlyName, ...player.AliasesUsed] : [];
  }

  getSortedPlayers(): GamePlayer[] {
    if (!this.game) return [];
    return [...this.game.Players].sort((a, b) => {
      if (a.Place === null && b.Place === null) return 0;
      if (a.Place === null) return 1;
      if (b.Place === null) return -1;
      return a.Place - b.Place;
    });
  }
}

