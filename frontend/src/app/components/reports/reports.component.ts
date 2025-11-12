import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PokerGame } from '../../models/poker-game.model';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  playerReport: any[] = [];
  gameHistory: PokerGame[] = [];
  selectedGame: PokerGame | null = null;
  gameReport: any = null;
  dateFrom: string = '';
  dateTo: string = '';
  reportType: 'players' | 'games' | 'game-detail' = 'players';
  loading = false;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadPlayerReport();
  }

  loadPlayerReport() {
    this.loading = true;
    this.apiService.getPlayerReport().subscribe({
      next: (report) => {
        this.playerReport = report;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading player report:', err);
        this.loading = false;
      }
    });
  }

  loadGameHistory() {
    this.loading = true;
    this.apiService.getGameHistory(this.dateFrom || undefined, this.dateTo || undefined).subscribe({
      next: (games) => {
        this.gameHistory = games;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading game history:', err);
        this.loading = false;
      }
    });
  }

  loadGameReport(gameId: string) {
    this.loading = true;
    this.apiService.getGameReport(gameId).subscribe({
      next: (report) => {
        this.gameReport = report;
        this.selectedGame = report.game;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading game report:', err);
        this.loading = false;
      }
    });
  }

  setReportType(type: 'players' | 'games' | 'game-detail') {
    this.reportType = type;
    if (type === 'games') {
      this.loadGameHistory();
    } else if (type === 'players') {
      this.loadPlayerReport();
    }
  }

  viewGameDetail(gameId: string) {
    this.reportType = 'game-detail';
    this.loadGameReport(gameId);
  }

  applyDateFilter() {
    if (this.reportType === 'games') {
      this.loadGameHistory();
    }
  }

  clearDateFilter() {
    this.dateFrom = '';
    this.dateTo = '';
    if (this.reportType === 'games') {
      this.loadGameHistory();
    }
  }
}

