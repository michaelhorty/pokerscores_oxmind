import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Player } from '../../models/player.model';
import { PaymentType } from '../../models/payment-type.model';

@Component({
  selector: 'app-player-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './player-management.component.html',
  styleUrl: './player-management.component.css'
})
export class PlayerManagementComponent implements OnInit {
  players: Player[] = [];
  showAddForm = false;
  editingPlayer: Player | null = null;
  newPlayer = {
    FriendlyName: '',
    PaymentTypes: [] as PaymentType[]
  };
  newPaymentType = {
    Name: '',
    ID: ''
  };
  loading = false;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadPlayers();
  }

  loadPlayers() {
    this.loading = true;
    this.apiService.getPlayers().subscribe({
      next: (players) => {
        this.players = players;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading players:', err);
        this.loading = false;
      }
    });
  }

  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
    if (!this.showAddForm) {
      this.resetForm();
    }
  }

  resetForm() {
    this.newPlayer = {
      FriendlyName: '',
      PaymentTypes: []
    };
    this.newPaymentType = {
      Name: '',
      ID: ''
    };
    this.editingPlayer = null;
  }

  addPaymentType() {
    if (this.newPaymentType.Name && this.newPaymentType.ID) {
      this.newPlayer.PaymentTypes.push({ ...this.newPaymentType });
      this.newPaymentType = { Name: '', ID: '' };
    }
  }

  removePaymentType(index: number) {
    this.newPlayer.PaymentTypes.splice(index, 1);
  }

  createPlayer() {
    if (!this.newPlayer.FriendlyName.trim()) {
      alert('Player name is required');
      return;
    }

    this.apiService.createPlayer(this.newPlayer).subscribe({
      next: () => {
        this.loadPlayers();
        this.toggleAddForm();
        this.resetForm();
      },
      error: (err) => {
        console.error('Error creating player:', err);
        alert('Failed to create player. Player may already exist.');
      }
    });
  }

  editPlayer(player: Player) {
    this.editingPlayer = { ...player };
    this.newPlayer = {
      FriendlyName: this.editingPlayer.FriendlyName,
      PaymentTypes: [...this.editingPlayer.PaymentTypes]
    };
    this.showAddForm = true;
  }

  updatePlayer() {
    if (!this.editingPlayer) return;

    this.apiService.updatePlayer(this.editingPlayer.FriendlyName, this.newPlayer).subscribe({
      next: () => {
        this.loadPlayers();
        this.toggleAddForm();
        this.resetForm();
      },
      error: (err) => {
        console.error('Error updating player:', err);
        alert('Failed to update player');
      }
    });
  }

  cancelEdit() {
    this.toggleAddForm();
    this.resetForm();
  }
}

