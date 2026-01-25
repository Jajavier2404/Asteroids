// Load configuration from config file
// Make sure to update js/config.js to point to your backend server
let API_BASE_URL = 'http://localhost:3000/api';  // Default

// Override with config if available
if (typeof CONFIG !== 'undefined' && CONFIG.API_BASE_URL) {
    API_BASE_URL = CONFIG.API_BASE_URL;
}

class TriquiGame {
    constructor() {
        this.currentMatch = null;
        this.currentPlayer = null;
        this.mySymbol = null;
        this.roomCode = null;
        this.playerId = null;
        
        this.initializeElements();
        this.bindEvents();
    }
    
    initializeElements() {
        // Elements for creating game
        this.player1NameInput = document.getElementById('player1-name');
        this.createGameBtn = document.getElementById('create-game-btn');
        this.createdGameInfo = document.getElementById('created-game-info');
        this.roomCodeSpan = document.getElementById('room-code');
        this.playerSymbolSpan = document.getElementById('player-symbol');
        
        // Elements for joining game
        this.roomCodeInput = document.getElementById('room-code-input');
        this.player2NameInput = document.getElementById('player2-name');
        this.joinGameBtn = document.getElementById('join-game-btn');
        
        // Game section elements
        this.gameSection = document.getElementById('game-section');
        this.currentRoomCodeSpan = document.getElementById('current-room-code');
        this.currentPlayerSpan = document.getElementById('current-player');
        this.mySymbolSpan = document.getElementById('my-symbol');
        this.gameNumberSpan = document.getElementById('game-number');
        this.gameBoard = document.getElementById('game-board');
        this.gameStatusDiv = document.getElementById('game-status');
        this.refreshBtn = document.getElementById('refresh-btn');
        
        // Match info elements
        this.matchInfoSection = document.getElementById('match-info');
        this.playerXNameSpan = document.getElementById('player-x-name');
        this.playerOWinSpan = document.getElementById('player-o-name');
        this.playerXWinsSpan = document.getElementById('player-x-wins');
        this.playerOWinsSpan = document.getElementById('player-o-wins');
        this.matchStatusDiv = document.getElementById('match-status');
        
        // Message area
        this.messageArea = document.getElementById('message-area');
        this.messageText = document.getElementById('message-text');
    }
    
    bindEvents() {
        this.createGameBtn.addEventListener('click', () => this.createGame());
        this.joinGameBtn.addEventListener('click', () => this.joinGame());
        this.refreshBtn.addEventListener('click', () => this.getMatchStatus());
        
        // Add event listeners to board cells
        const cells = this.gameBoard.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.addEventListener('click', (e) => {
                const position = parseInt(e.target.getAttribute('data-position'));
                this.makeMove(position);
            });
        });
    }
    
    async createGame() {
        const playerName = this.player1NameInput.value.trim();
        if (!playerName) {
            this.showMessage('Por favor ingresa tu nombre', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/matches`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ playerName })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showMessage('Partida creada exitosamente!', 'success');
                this.roomCode = data.code;
                this.playerId = data.player.id;
                this.mySymbol = data.player.symbol;
                
                this.roomCodeSpan.textContent = data.code;
                this.playerSymbolSpan.textContent = data.player.symbol;
                this.createdGameInfo.classList.remove('hidden');
                
                // Switch to game view
                this.showGameView(data);
            } else {
                this.handleApiError(data, 'Error al crear partida');
            }
        } catch (error) {
            console.error('Error creating game:', error);
            this.showMessage('Error de conexión con el servidor', 'error');
        }
    }
    
    async joinGame() {
        const code = this.roomCodeInput.value.trim();
        const playerName = this.player2NameInput.value.trim();
        
        if (!code) {
            this.showMessage('Por favor ingresa el código de la sala', 'error');
            return;
        }
        
        if (!playerName) {
            this.showMessage('Por favor ingresa tu nombre', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/matches/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ code, playerName })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showMessage('Te has unido a la partida exitosamente!', 'success');
                this.currentMatch = data;
                this.roomCode = code;
                
                // Find current player info
                const player = data.players.find(p => p.symbol === 'O'); // Assuming player 2 is O
                this.playerId = player.id;
                this.mySymbol = player.symbol;
                
                // Switch to game view
                this.showGameView(data);
            } else {
                this.handleApiError(data, 'Error al unirse a la partida');
            }
        } catch (error) {
            console.error('Error joining game:', error);
            this.showMessage('Error de conexión con el servidor', 'error');
        }
    }
    
    showGameView(data) {
        // Hide creation sections
        document.getElementById('create-section').classList.add('hidden');
        document.getElementById('join-section').classList.add('hidden');
        
        // Show game section
        this.gameSection.classList.remove('hidden');
        this.matchInfoSection.classList.remove('hidden');
        
        this.currentRoomCodeSpan.textContent = this.roomCode;
        this.mySymbolSpan.textContent = this.mySymbol;
        
        // Update board if game data is available
        if (data.currentGame) {
            this.updateBoard(data.currentGame.board);
            this.gameNumberSpan.textContent = data.currentGame.gameNumber;
        }
        
        // Update match info
        this.updateMatchInfo(data);
    }
    
    async makeMove(position) {
        if (!this.roomCode || !this.playerId) {
            this.showMessage('No estás en una partida activa', 'error');
            return;
        }
        
        // Check if it's the current player's turn
        if (this.currentMatch && this.currentMatch.currentGame) {
            if (this.currentMatch.currentGame.nextTurnPlayerId !== this.playerId) {
                this.showMessage('No es tu turno', 'error');
                return;
            }
        }
        
        // Check if cell is already occupied
        const cell = document.querySelector(`.cell[data-position="${position}"]`);
        if (cell.classList.contains('occupied')) {
            this.showMessage('Esta casilla ya está ocupada', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/matches/${this.roomCode}/move`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    playerId: this.playerId,
                    position: position
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showMessage('Movimiento realizado exitosamente!', 'success');
                
                // Refresh the game status to get updated board
                setTimeout(() => {
                    this.getMatchStatus();
                }, 500);
            } else {
                this.handleApiError(data, 'Error al realizar el movimiento');
            }
        } catch (error) {
            console.error('Error making move:', error);
            this.showMessage('Error de conexión con el servidor', 'error');
        }
    }
    
    async getMatchStatus() {
        if (!this.roomCode) {
            this.showMessage('No hay sala activa', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/matches/${this.roomCode}`);
            const data = await response.json();
            
            if (response.ok) {
                this.currentMatch = data;
                
                // Update board
                if (data.games && data.games.length > 0) {
                    const currentGame = data.games.find(g => g.status === 'PLAYING');
                    if (currentGame) {
                        this.updateBoard(currentGame.board);
                        this.gameNumberSpan.textContent = currentGame.gameNumber;
                        
                        // Update current player
                        this.currentPlayerSpan.textContent = currentGame.nextTurnPlayerId;
                    } else {
                        // If no game is playing, show the last game
                        const lastGame = data.games[data.games.length - 1];
                        this.updateBoard(lastGame.board);
                        this.gameNumberSpan.textContent = lastGame.gameNumber;
                        this.currentPlayerSpan.textContent = 'Juego terminado';
                    }
                }
                
                // Update match info
                this.updateMatchInfo(data);
                
                // Update game status message
                this.updateGameStatusMessage(data);
                
                this.showMessage('Estado actualizado', 'info');
            } else {
                this.handleApiError(data, 'Error al obtener estado de la partida');
            }
        } catch (error) {
            console.error('Error getting match status:', error);
            this.showMessage('Error de conexión con el servidor', 'error');
        }
    }
    
    updateBoard(board) {
        if (!board) return;
        
        const cells = this.gameBoard.querySelectorAll('.cell');
        cells.forEach((cell, index) => {
            cell.textContent = board[index] || '';
            cell.className = 'cell';
            
            if (board[index]) {
                cell.classList.add('occupied');
                cell.classList.add(board[index].toLowerCase());
            }
        });
    }
    
    updateMatchInfo(matchData) {
        if (!matchData) return;
        
        // Update player info
        const playerX = matchData.players.find(p => p.symbol === 'X');
        const playerO = matchData.players.find(p => p.symbol === 'O');
        
        if (playerX) {
            this.playerXNameSpan.textContent = playerX.name || 'Jugador X';
            this.playerXWinsSpan.textContent = playerX.gamesWon;
        }
        
        if (playerO) {
            this.playerOWinSpan.textContent = playerO.name || 'Jugador O';
            this.playerOWinsSpan.textContent = playerO.gamesWon;
        }
        
        // Update match status
        let statusText = 'En progreso';
        if (matchData.status === 'FINISHED') {
            statusText = 'Terminada';
            if (matchData.winnerPlayerId) {
                const winner = matchData.players.find(p => p.id === matchData.winnerPlayerId);
                statusText += ` - Ganador: ${winner ? (winner.name || `Jugador ${winner.symbol}`) : 'Desconocido'}`;
            }
        }
        this.matchStatusDiv.textContent = `Estado: ${statusText}`;
    }
    
    updateGameStatusMessage(matchData) {
        if (!matchData || !matchData.games) return;
        
        const currentGame = matchData.games.find(g => g.status === 'PLAYING');
        if (currentGame) {
            this.gameStatusDiv.textContent = `Juego #${currentGame.gameNumber} en progreso`;
            this.gameStatusDiv.className = 'status-message progress';
        } else {
            // Check if the last game was a draw or had a winner
            const lastGame = matchData.games[matchData.games.length - 1];
            if (lastGame) {
                if (lastGame.winnerPlayerId) {
                    const winner = matchData.players.find(p => p.id === lastGame.winnerPlayerId);
                    this.gameStatusDiv.textContent = `Juego #${lastGame.gameNumber} terminado - Ganador: ${winner ? winner.symbol : 'Desconocido'}`;
                    this.gameStatusDiv.className = 'status-message win';
                } else {
                    this.gameStatusDiv.textContent = `Juego #${lastGame.gameNumber} terminado - Empate`;
                    this.gameStatusDiv.className = 'status-message draw';
                }
            }
        }
    }
    
    handleApiError(data, defaultMessage) {
        if (data && data.error) {
            const errorCode = data.error.code;
            const errorMessage = data.error.message || defaultMessage;
            
            switch (errorCode) {
                case 'ROOM_FULL':
                    this.showMessage('La sala está llena', 'error');
                    break;
                case 'NOT_YOUR_TURN':
                    this.showMessage('No es tu turno', 'error');
                    break;
                case 'CELL_OCCUPIED':
                    this.showMessage('Esta casilla ya está ocupada', 'error');
                    break;
                case 'MATCH_FINISHED':
                    this.showMessage('La partida ya ha terminado', 'error');
                    break;
                case 'GAME_FINISHED':
                    this.showMessage('Este juego ya ha terminado', 'error');
                    break;
                case 'MATCH_NOT_FOUND':
                    this.showMessage('Partida no encontrada', 'error');
                    break;
                default:
                    this.showMessage(errorMessage, 'error');
            }
        } else {
            this.showMessage(defaultMessage, 'error');
        }
    }
    
    showMessage(message, type) {
        this.messageText.textContent = message;
        this.messageArea.className = `message-area ${type}`;
        this.messageArea.classList.remove('hidden');
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            this.messageArea.classList.add('hidden');
        }, 3000);
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TriquiGame();
});