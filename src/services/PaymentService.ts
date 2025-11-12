import { PokerGame, GamePlayer } from '../models/PokerGame';

export interface PaymentRule {
  firstPlace: number;
  secondPlace: number;
  thirdPlace: number;
}

export class PaymentService {
  static calculatePayments(game: PokerGame, customRules?: PaymentRule): void {
    const playerCount = game.Players.length;
    let rules: PaymentRule;

    if (customRules) {
      rules = customRules;
    } else {
      // Default payment rules
      if (playerCount <= 5 || game.WTA) {
        // Winner takes all
        rules = { firstPlace: 100, secondPlace: 0, thirdPlace: 0 };
      } else if (playerCount >= 6 && playerCount <= 7) {
        // 1st: 70%, 2nd: 30%
        rules = { firstPlace: 70, secondPlace: 30, thirdPlace: 0 };
      } else {
        // 8+ players: 1st: 70%, 2nd: 30%, 3rd: 20%
        rules = { firstPlace: 70, secondPlace: 30, thirdPlace: 20 };
      }
    }

    // Reset all winnings first
    game.Players.forEach(player => {
      player.WinningsInfo.Won = 0;
    });

    // Sort players by place (1st, 2nd, 3rd, etc.)
    const sortedPlayers = [...game.Players]
      .filter(p => p.Place !== null && p.Place !== undefined)
      .sort((a, b) => (a.Place || 999) - (b.Place || 999));

    // Apply payment rules
    if (sortedPlayers.length > 0 && rules.firstPlace > 0) {
      sortedPlayers[0].WinningsInfo.Won = (game.PayAmount * rules.firstPlace) / 100;
    }

    if (sortedPlayers.length > 1 && rules.secondPlace > 0) {
      sortedPlayers[1].WinningsInfo.Won = (game.PayAmount * rules.secondPlace) / 100;
    }

    if (sortedPlayers.length > 2 && rules.thirdPlace > 0) {
      sortedPlayers[2].WinningsInfo.Won = (game.PayAmount * rules.thirdPlace) / 100;
    }

    // Calculate total payout
    game.TotalPayout = game.Players.reduce((sum, player) => sum + player.WinningsInfo.Won, 0);
  }

  static updatePlayerStats(game: PokerGame, dataService: any): void {
    game.Players.forEach(gamePlayer => {
      const player = dataService.getPlayer(gamePlayer.PlayerName);
      if (player) {
        player.NumberOfGamesPlayed++;
        player.TotalAmountOfDues += gamePlayer.WinningsInfo.Dues;
        
        if (gamePlayer.Place === 1) {
          player.TotalNumberofWins++;
        }
        
        player.TotalAmountOfWins += gamePlayer.WinningsInfo.Won;
        dataService.updatePlayer(player);
      }
    });
  }
}

