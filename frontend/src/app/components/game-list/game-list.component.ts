import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { PokerGame } from '../../models/poker-game.model';

@Component({
  selector: 'app-game-list',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  templateUrl: './game-list.component.html',
  styleUrl: './game-list.component.css'
})
export class GameListComponent implements OnInit {
  activeGames: PokerGame[] = [];
  loading = false;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadGames();
  }

  loadGames() {
    this.loading = true;
    this.apiService.getActiveGames().subscribe({
      next: (games) => {
        this.activeGames = games;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading games:', err);
        this.loading = false;
      }
    });
  }

  deleteGame(gameId: string, gameName: string) {
    if (confirm(`Are you sure you want to delete "${gameName}"?`)) {
      this.apiService.deleteGame(gameId).subscribe({
        next: () => {
          this.loadGames();
        },
        error: (err) => {
          console.error('Error deleting game:', err);
          alert('Failed to delete game');
        }
      });
    }
  }
}

