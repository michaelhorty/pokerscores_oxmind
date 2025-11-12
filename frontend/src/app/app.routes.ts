import { Routes } from '@angular/router';
import { GameListComponent } from './components/game-list/game-list.component';
import { CreateGameComponent } from './components/create-game/create-game.component';
import { GameDetailComponent } from './components/game-detail/game-detail.component';
import { PlayerManagementComponent } from './components/player-management/player-management.component';
import { ReportsComponent } from './components/reports/reports.component';

export const routes: Routes = [
  { path: '', component: GameListComponent },
  { path: 'games/new', component: CreateGameComponent },
  { path: 'games/:id', component: GameDetailComponent },
  { path: 'players', component: PlayerManagementComponent },
  { path: 'reports', component: ReportsComponent },
  { path: '**', redirectTo: '' }
];
