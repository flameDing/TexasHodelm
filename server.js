const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const { TexasHoldem, Player } = require('./game');

const app = express();
const server = http.createServer(app);
// 配置Socket.io允许跨域连接
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    allowedHeaders: ["*"],
    credentials: true
  },
  transports: ["websocket", "polling"] // 显式指定传输方式
});

app.use(express.static('public'));

class Room {
  constructor(roomId, creatorId) {
    this.roomId = roomId;
    this.creatorId = creatorId;
    this.game = new TexasHoldem();
    this.players = new Map();
    this.createdAt = new Date();
    this.gameConfig = {
      initialChips: 1000,
      turnTimeLimit: null
    };
    this.gameStarted = false;
    
    // 下一局游戏相关属性
    this.nextGameRequested = false;
    this.nextGameConfirmations = new Set();
    this.nextGameRejections = new Set();
    
    // 聊天历史
    this.chatHistory = [];
  }

  addPlayer(player) {
    this.players.set(player.id, player);
    this.game.addPlayer(player);
  }

  removePlayer(playerId) {
    this.players.delete(playerId);
    const index = this.game.players.findIndex(p => p.id === playerId);
    if (index !== -1) {
      this.game.players.splice(index, 1);
    }
  }

  getPlayerCount() {
    return this.players.size;
  }

  isEmpty() {
    return this.players.size === 0;
  }
  
  // 请求开始下一局游戏
  requestNextGame() {
    if (this.nextGameRequested) {
      return false; // 已经请求过了
    }
    this.nextGameRequested = true;
    this.nextGameConfirmations.clear();
    this.nextGameRejections.clear();
    return true;
  }
  
  // 确认开始下一局游戏
  confirmNextGame(playerId) {
    if (!this.nextGameRequested) {
      return false;
    }
    this.nextGameConfirmations.add(playerId);
    this.nextGameRejections.delete(playerId);
    return true;
  }
  
  // 取消开始下一局游戏
  cancelNextGame(playerId) {
    if (!this.nextGameRequested) {
      return false;
    }
    this.nextGameRejections.add(playerId);
    this.nextGameConfirmations.delete(playerId);
    return true;
  }
  
  // 检查是否所有玩家都已确认
  isNextGameConfirmed() {
    if (!this.nextGameRequested) {
      return false;
    }
    // 至少需要2个玩家才能开始新一局
    if (this.players.size < 2) {
      return false;
    }
    // 检查是否所有非房主玩家都已确认
    let nonCreatorPlayersCount = 0;
    let confirmedNonCreatorPlayersCount = 0;
    
    this.players.forEach((player, playerId) => {
      if (playerId !== this.creatorId) {
        nonCreatorPlayersCount++;
        if (this.nextGameConfirmations.has(playerId)) {
          confirmedNonCreatorPlayersCount++;
        }
      }
    });
    
    // 房主自动确认，只需检查非房主玩家
    return confirmedNonCreatorPlayersCount >= nonCreatorPlayersCount;
  }
  
  // 重置游戏，准备开始新一局
  resetGame() {
    // 重置所有玩家的筹码和状态
    this.players.forEach((player, playerId) => {
      player.chips = this.gameConfig.initialChips;
      player.outOfGame = false;
      player.hand = [];
      player.currentBet = 0;
      player.folded = false;
      player.allIn = false;
    });
    
    // 重置游戏状态
    this.game = new TexasHoldem();
    this.players.forEach(player => {
      this.game.addPlayer(player);
    });
    
    // 重置下一局游戏请求状态
    this.nextGameRequested = false;
    this.nextGameConfirmations.clear();
    this.nextGameRejections.clear();
    
    // 启动新游戏
    this.gameStarted = true;
    this.game.startGame();
    
    return this.game;
  }
}

class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  createRoom(creatorId) {
    const roomId = this.generateRoomId();
    const room = new Room(roomId, creatorId);
    this.rooms.set(roomId, room);
    return room;
  }

  joinRoom(roomId, player) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.addPlayer(player);
      return room;
    }
    return null;
  }

  leaveRoom(roomId, playerId) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.removePlayer(playerId);
      if (room.isEmpty()) {
        this.rooms.delete(roomId);
      }
      return true;
    }
    return false;
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  getRooms() {
    return Array.from(this.rooms.values()).map(room => ({
      roomId: room.roomId,
      playerCount: room.getPlayerCount(),
      createdAt: room.createdAt
    }));
  }

  generateRoomId() {
    let roomId;
    do {
      roomId = Math.floor(100000 + Math.random() * 900000).toString();
    } while (this.rooms.has(roomId));
    return roomId;
  }
}

const roomManager = new RoomManager();
const connectedPlayers = new Map();
const playerRooms = new Map(); // 存储玩家所在的房间

io.on('connection', (socket) => {
  console.log('玩家连接:', socket.id);

  socket.on('createRoom', (data) => {
    const { playerName, initialChips, turnTimeLimit } = data;
    const room = roomManager.createRoom(socket.id);
    
    if (initialChips) {
      room.gameConfig.initialChips = initialChips;
      room.game.setInitialChips(initialChips);
    }
    
    if (turnTimeLimit !== undefined) {
      room.gameConfig.turnTimeLimit = turnTimeLimit;
      room.game.setTurnTimeLimit(turnTimeLimit);
    }
    
    const player = new Player(socket.id, playerName, room.gameConfig.initialChips);
    room.addPlayer(player);
    connectedPlayers.set(socket.id, player);
    playerRooms.set(socket.id, room.roomId);
    
    socket.join(room.roomId);
    
    io.to(room.roomId).emit('roomCreated', {
      roomId: room.roomId,
      playerId: socket.id,
      playerName: playerName
    });
    
    io.to(room.roomId).emit('playerJoined', {
      id: socket.id,
      name: playerName,
      totalPlayers: room.getPlayerCount()
    });

    io.to(room.roomId).emit('gameState', room.game.getGameState());
    io.to(room.roomId).emit('gameConfig', room.gameConfig);
  });

  socket.on('joinRoom', (data) => {
    const { roomId, playerName } = data;
    const room = roomManager.getRoom(roomId);
    
    if (!room) {
      socket.emit('roomError', {
        message: '房间不存在'
      });
      return;
    }
    
    const player = new Player(socket.id, playerName, room.gameConfig.initialChips);
    room.addPlayer(player);
    connectedPlayers.set(socket.id, player);
    playerRooms.set(socket.id, roomId);
    
    socket.join(roomId);
    
    io.to(roomId).emit('playerJoined', {
      id: socket.id,
      name: playerName,
      totalPlayers: room.getPlayerCount()
    });

    io.to(roomId).emit('gameState', room.game.getGameState());
    io.to(roomId).emit('gameConfig', room.gameConfig);
    
    // 通知所有玩家房间状态
    io.to(roomId).emit('roomStatus', {
      roomId: room.roomId,
      playerCount: room.getPlayerCount(),
      creatorId: room.creatorId,
      gameStarted: room.gameStarted
    });
    
    // 发送聊天历史给新加入的玩家
    socket.emit('chatHistory', {
      messages: room.chatHistory
    });
  });

  socket.on('getRooms', () => {
    const rooms = roomManager.getRooms();
    socket.emit('roomsList', {
      rooms: rooms
    });
  });

  socket.on('playerAction', (data) => {
    const { action, amount } = data;
    const player = connectedPlayers.get(socket.id);
    const roomId = playerRooms.get(socket.id);
    const room = roomManager.getRoom(roomId);
    
    if (!player || !room || player.folded) return;
    
    room.game.stopTurnTimer();
    const success = room.game.playerAction(action, amount);
    
    if (success) {
      io.to(roomId).emit('gameState', room.game.getGameState());
      
      if (room.game.phase === 'showdown') {
        const result = room.game.showdown();
        io.to(roomId).emit('showdown', {
          winner: result.winner,
          bestHand: result.bestHand,
          allPlayersHands: result.allPlayersHands,
          winningPlayers: result.winningPlayers
        });
      } else {
        startTurnTimer(room);
      }
    }
  });

  socket.on('startGame', () => {
    const player = connectedPlayers.get(socket.id);
    const roomId = playerRooms.get(socket.id);
    const room = roomManager.getRoom(roomId);
    
    if (player && room && room.creatorId === socket.id && room.getPlayerCount() >= 2 && !room.gameStarted) {
      room.gameStarted = true;
      room.game.startGame();
      io.to(roomId).emit('gameStarted', room.game.getGameState());
      startTurnTimer(room);
      io.to(roomId).emit('roomStatus', {
        roomId: room.roomId,
        playerCount: room.getPlayerCount(),
        creatorId: room.creatorId,
        gameStarted: room.gameStarted
      });
    }
  });

  // 注意：startNewGame事件已被requestNextGame替代，以符合德州扑克术语规范
  
  // 下一局游戏请求事件
  socket.on('requestNextGame', () => {
    const player = connectedPlayers.get(socket.id);
    const roomId = playerRooms.get(socket.id);
    const room = roomManager.getRoom(roomId);
    
    // 只有当游戏已经结束（处于showdown阶段）时，房主才能请求开始下一局
    if (player && room && room.creatorId === socket.id && room.gameStarted && room.game.phase === 'showdown') {
      const success = room.requestNextGame();
      if (success) {
        // 通知所有玩家房主请求开始下一局
        io.to(roomId).emit('requestNextGame');
      }
    }
  });
  
  // 确认开始下一局游戏事件
  socket.on('confirmNextGame', () => {
    const player = connectedPlayers.get(socket.id);
    const roomId = playerRooms.get(socket.id);
    const room = roomManager.getRoom(roomId);
    
    if (player && room && room.nextGameRequested) {
      room.confirmNextGame(socket.id);
      
      // 检查是否所有玩家都已确认
      if (room.isNextGameConfirmed()) {
        // 重置游戏
        room.resetGame();
        
        // 通知所有玩家游戏已重置，准备开始新一局
        io.to(roomId).emit('nextGameConfirmed', {
          roomStatus: {
            roomId: room.roomId,
            playerCount: room.getPlayerCount(),
            creatorId: room.creatorId,
            gameStarted: room.gameStarted
          }
        });
        
        // 发送游戏开始事件，包含新的游戏状态
        io.to(roomId).emit('gameStarted', room.game.getGameState());
        startTurnTimer(room);
      }
    }
  });
  
  // 取消开始下一局游戏事件
  socket.on('cancelNextGame', () => {
    const player = connectedPlayers.get(socket.id);
    const roomId = playerRooms.get(socket.id);
    const room = roomManager.getRoom(roomId);
    
    if (player && room && room.nextGameRequested) {
      room.cancelNextGame(socket.id);
      
      // 如果有玩家取消，就取消整个下一局请求
      room.nextGameRequested = false;
      room.nextGameConfirmations.clear();
      room.nextGameRejections.clear();
      
      // 通知所有玩家开始下一局已取消
      io.to(roomId).emit('nextGameCancelled');
    }
  });
  
  // 聊天功能
  socket.on('chatMessage', (data) => {
    const roomId = playerRooms.get(socket.id);
    const room = roomManager.getRoom(roomId);
    const player = connectedPlayers.get(socket.id);
    
    if (!room || !player) return;
    
    const { content } = data;
    const senderName = player.name;
    
    // 保存聊天消息到历史记录
    room.chatHistory.push({ sender: senderName, content, timestamp: new Date() });
    
    // 只保留最近的100条消息
    if (room.chatHistory.length > 100) {
      room.chatHistory.shift();
    }
    
    // 广播消息给房间内所有玩家
    io.to(roomId).emit('chatMessage', { sender: senderName, content });
  });

  socket.on('updateGameConfig', (config) => {
    const roomId = playerRooms.get(socket.id);
    const room = roomManager.getRoom(roomId);
    
    if (room) {
      if (config.initialChips) {
        room.gameConfig.initialChips = config.initialChips;
        room.game.setInitialChips(config.initialChips);
      }
      if (config.turnTimeLimit !== undefined) {
        room.gameConfig.turnTimeLimit = config.turnTimeLimit;
        room.game.setTurnTimeLimit(config.turnTimeLimit);
      }
      io.to(roomId).emit('gameConfig', room.gameConfig);
    }
  });

  function startTurnTimer(room) {
    if (room.game.turnTimeLimit) {
      room.game.startTurnTimer(() => {
        handleTimeout(room);
      });
    }
  }

  function handleTimeout(room) {
    const currentPlayer = room.game.players[room.game.currentPlayerIndex];
    if (currentPlayer && !currentPlayer.folded && !currentPlayer.allIn) {
      room.game.playerAction('fold');
      io.to(room.roomId).emit('gameState', room.game.getGameState());
      io.to(room.roomId).emit('playerTimeout', {
        playerId: currentPlayer.id,
        message: `${currentPlayer.name} 超时，自动弃牌`
      });
      // 检查游戏是否应该进入下一个阶段
      const activePlayers = room.game.players.filter(p => !p.folded && !p.allIn);
      if (activePlayers.length > 0 && room.game.phase !== 'showdown') {
        // 如果还有活跃玩家，启动下一个玩家的计时器
        startTurnTimer(room);
      } else if (activePlayers.length === 1 && room.game.phase !== 'showdown') {
        // 如果只剩下一个活跃玩家，直接进入摊牌
        room.game.phase = 'showdown';
        const result = room.game.showdown();
        io.to(room.roomId).emit('showdown', {
          winner: result.winner,
          bestHand: result.bestHand,
          allPlayersHands: result.allPlayersHands,
          winningPlayers: result.winningPlayers
        });
      }
    }
  }

  socket.on('disconnect', () => {
    console.log('玩家断开连接:', socket.id);
    const player = connectedPlayers.get(socket.id);
    const roomId = playerRooms.get(socket.id);
    
    if (player && roomId) {
      const room = roomManager.getRoom(roomId);
      if (room) {
        // 检查断开连接的玩家是否是当前玩家
        const isCurrentPlayer = room.game.currentPlayerIndex >= 0 && 
                               room.game.players[room.game.currentPlayerIndex] && 
                               room.game.players[room.game.currentPlayerIndex].id === socket.id;
        
        room.removePlayer(socket.id);
        
        io.to(roomId).emit('playerLeft', {
          id: socket.id,
          name: player.name,
          totalPlayers: room.getPlayerCount()
        });
        
        if (!room.isEmpty()) {
          // 如果玩家数量少于2人，结束游戏
          if (room.getPlayerCount() < 2) {
            io.to(roomId).emit('gameEnded', {
              reason: '玩家不足，游戏结束'
            });
          } else {
            io.to(roomId).emit('gameState', room.game.getGameState());
            
            // 如果断开连接的玩家是当前玩家，继续游戏
            if (isCurrentPlayer && room.game.phase !== 'showdown') {
              room.game.nextPlayer();
              io.to(roomId).emit('gameState', room.game.getGameState());
              startTurnTimer(room);
            }
          }
        }
      }
      
      connectedPlayers.delete(socket.id);
      playerRooms.delete(socket.id);
    }
  });
});

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`德州扑克服务器运行在 http://localhost:${PORT}`);
});
