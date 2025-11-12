import express, { Request, Response } from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { DataService } from './services/DataService';
import { PaymentService } from './services/PaymentService';
import { PokerGame, GamePlayer } from './models/PokerGame';
import { Player } from './models/Player';
import { PaymentType } from './models/PaymentType';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const dataService = new DataService();

// ========== GAMES ENDPOINTS ==========

// Get all active games
app.get('/api/games/active', (req: Request, res: Response) => {
  try {
    const games = dataService.getActiveGames();
    res.json(games);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch active games' });
  }
});

// Get game history
app.get('/api/games/history', (req: Request, res: Response) => {
  try {
    const dateFrom = req.query.dateFrom as string;
    const dateTo = req.query.dateTo as string;
    
    let games = dataService.getGameHistory();
    
    if (dateFrom) {
      games = games.filter(g => g.DateTimeOfGame >= dateFrom);
    }
    if (dateTo) {
      games = games.filter(g => g.DateTimeOfGame <= dateTo);
    }
    
    res.json(games);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game history' });
  }
});

// Get a specific game (active or history)
app.get('/api/games/:id', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const activeGames = dataService.getActiveGames();
    const historyGames = dataService.getGameHistory();
    
    const game = activeGames.find(g => g.Id === gameId) || 
                 historyGames.find(g => g.Id === gameId);
    
    if (game) {
      res.json(game);
    } else {
      res.status(404).json({ error: 'Game not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game' });
  }
});

// Create a new game
app.post('/api/games', (req: Request, res: Response) => {
  try {
    const { NameOfGame, DateTimeOfGame, PayAmount, WTA } = req.body;
    
    if (!NameOfGame || !DateTimeOfGame || PayAmount === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const game = new PokerGame(NameOfGame, DateTimeOfGame, PayAmount);
    game.WTA = WTA || false;
    
    dataService.addActiveGame(game);
    res.status(201).json(game);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create game' });
  }
});

// Update a game
app.put('/api/games/:id', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const activeGames = dataService.getActiveGames();
    const game = activeGames.find(g => g.Id === gameId);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    Object.assign(game, req.body);
    dataService.updateActiveGame(game);
    res.json(game);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update game' });
  }
});

// Delete an active game
app.delete('/api/games/:id', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const success = dataService.removeActiveGame(gameId);
    
    if (success) {
      res.json({ message: 'Game deleted successfully' });
    } else {
      res.status(404).json({ error: 'Game not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete game' });
  }
});

// Finalize a game (move to history)
app.post('/api/games/:id/finalize', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const activeGames = dataService.getActiveGames();
    const game = activeGames.find(g => g.Id === gameId);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    // Apply payment rules if not already applied
    if (!game.PaymentsFinalized) {
      PaymentService.calculatePayments(game, req.body.paymentRules);
      PaymentService.updatePlayerStats(game, dataService);
    }
    
    game.PaymentsFinalized = true;
    const success = dataService.finalizeGame(gameId);
    
    if (success) {
      res.json({ message: 'Game finalized successfully', game });
    } else {
      res.status(500).json({ error: 'Failed to finalize game' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to finalize game' });
  }
});

// ========== GAME PLAYERS ENDPOINTS ==========

// Add a player to a game
app.post('/api/games/:id/players', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const activeGames = dataService.getActiveGames();
    const game = activeGames.find(g => g.Id === gameId);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    const { PlayerName, Alias } = req.body;
    const player = dataService.getPlayer(PlayerName);
    
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    const gamePlayer = new GamePlayer(
      player.FriendlyName,
      player.FriendlyName,
      Alias || player.FriendlyName
    );
    gamePlayer.WinningsInfo.Dues = game.PayAmount;
    
    // Add alias if it's new
    if (Alias && !player.AliasesUsed.includes(Alias)) {
      player.AliasesUsed.push(Alias);
      dataService.updatePlayer(player);
    }
    
    game.Players.push(gamePlayer);
    dataService.updateActiveGame(game);
    
    res.status(201).json(gamePlayer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add player to game' });
  }
});

// Update a game player
app.put('/api/games/:id/players/:playerId', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const activeGames = dataService.getActiveGames();
    const game = activeGames.find(g => g.Id === gameId);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    const playerId = req.params.playerId;
    const gamePlayer = game.Players.find(p => p.PlayerId === playerId);
    
    if (!gamePlayer) {
      return res.status(404).json({ error: 'Player not found in game' });
    }
    
    Object.assign(gamePlayer, req.body);
    dataService.updateActiveGame(game);
    
    res.json(gamePlayer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update game player' });
  }
});

// Delete a player from a game
app.delete('/api/games/:id/players/:playerId', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const activeGames = dataService.getActiveGames();
    const game = activeGames.find(g => g.Id === gameId);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    const playerId = req.params.playerId;
    const index = game.Players.findIndex(p => p.PlayerId === playerId);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Player not found in game' });
    }
    
    game.Players.splice(index, 1);
    dataService.updateActiveGame(game);
    
    res.json({ message: 'Player removed from game' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove player from game' });
  }
});

// Set player place in game
app.post('/api/games/:id/players/:playerId/place', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const activeGames = dataService.getActiveGames();
    const game = activeGames.find(g => g.Id === gameId);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    const playerId = req.params.playerId;
    const { place } = req.body;
    const gamePlayer = game.Players.find(p => p.PlayerId === playerId);
    
    if (!gamePlayer) {
      return res.status(404).json({ error: 'Player not found in game' });
    }
    
    gamePlayer.Place = place;
    
    // Recalculate payments if game is being finalized
    if (req.body.recalculatePayments) {
      PaymentService.calculatePayments(game);
    }
    
    dataService.updateActiveGame(game);
    res.json(gamePlayer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to set player place' });
  }
});

// ========== PLAYERS ENDPOINTS ==========

// Get all players
app.get('/api/players', (req: Request, res: Response) => {
  try {
    const players = dataService.getPlayers();
    res.json(players);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

// Get a specific player
app.get('/api/players/:name', (req: Request, res: Response) => {
  try {
    const player = dataService.getPlayer(req.params.name);
    if (player) {
      res.json(player);
    } else {
      res.status(404).json({ error: 'Player not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch player' });
  }
});

// Create a new player
app.post('/api/players', (req: Request, res: Response) => {
  try {
    const { FriendlyName, PaymentTypes } = req.body;
    
    if (!FriendlyName) {
      return res.status(400).json({ error: 'FriendlyName is required' });
    }
    
    // Check if player already exists
    if (dataService.getPlayer(FriendlyName)) {
      return res.status(409).json({ error: 'Player already exists' });
    }
    
    const player = new Player(FriendlyName);
    
    if (PaymentTypes && Array.isArray(PaymentTypes)) {
      player.PaymentTypes = PaymentTypes.map((pt: any) => 
        new PaymentType(pt.Name, pt.ID)
      );
    }
    
    dataService.addPlayer(player);
    res.status(201).json(player);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create player' });
  }
});

// Update a player
app.put('/api/players/:name', (req: Request, res: Response) => {
  try {
    const playerName = req.params.name;
    const player = dataService.getPlayer(playerName);
    
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    
    Object.assign(player, req.body);
    
    if (req.body.PaymentTypes) {
      player.PaymentTypes = req.body.PaymentTypes.map((pt: any) => 
        new PaymentType(pt.Name, pt.ID)
      );
    }
    
    dataService.updatePlayer(player);
    res.json(player);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update player' });
  }
});

// ========== REPORTING ENDPOINTS ==========

// Get aggregated player statistics
app.get('/api/reports/players', (req: Request, res: Response) => {
  try {
    const players = dataService.getPlayers();
    const activeGames = dataService.getActiveGames();
    const historyGames = dataService.getGameHistory();
    const allGames = [...activeGames, ...historyGames];
    
    const stats = players.map(player => {
      const playerGames = allGames.filter(g => 
        g.Players.some(p => p.PlayerName === player.FriendlyName)
      );
      
      return {
        ...player,
        NetWinnings: player.NetWinnings(),
        GamesPlayed: playerGames.length,
        TotalDues: player.TotalAmountOfDues,
        TotalWins: player.TotalAmountOfWins,
        NumberOfWins: player.TotalNumberofWins
      };
    });
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate player report' });
  }
});

// Get game report
app.get('/api/reports/games/:id', (req: Request, res: Response) => {
  try {
    const gameId = req.params.id;
    const activeGames = dataService.getActiveGames();
    const historyGames = dataService.getGameHistory();
    const game = activeGames.find(g => g.Id === gameId) || 
                 historyGames.find(g => g.Id === gameId);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    
    const report = {
      game: game,
      players: game.Players.map(gp => ({
        PlayerName: gp.PlayerName,
        Alias: gp.Alias,
        Dues: gp.WinningsInfo.Dues,
        Won: gp.WinningsInfo.Won,
        Net: gp.WinningsInfo.Net(),
        Paid: gp.WinningsInfo.Paid,
        Place: gp.Place
      }))
    };
    
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate game report' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

