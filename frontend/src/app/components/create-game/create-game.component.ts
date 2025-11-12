import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-create-game',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-game.component.html',
  styleUrl: './create-game.component.css'
})
export class CreateGameComponent {
  game = {
    NameOfGame: '',
    DateTimeOfGame: new Date().toISOString().slice(0, 16),
    PayAmount: 0,
    WTA: false
  };
  loading = false;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  onSubmit() {
    if (!this.game.NameOfGame || !this.game.DateTimeOfGame || this.game.PayAmount <= 0) {
      alert('Please fill in all required fields');
      return;
    }

    this.loading = true;
    this.apiService.createGame(this.game).subscribe({
      next: (createdGame) => {
        this.router.navigate(['/games', createdGame.Id]);
      },
      error: (err) => {
        console.error('Error creating game:', err);
        alert('Failed to create game');
        this.loading = false;
      }
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }
}

