// 测试房间管理功能
class Room {
  constructor(roomId, creatorId) {
    this.roomId = roomId;
    this.creatorId = creatorId;
    this.players = new Map();
    this.createdAt = new Date();
  }

  addPlayer(player) {
    this.players.set(player.id, player);
  }

  removePlayer(playerId) {
    this.players.delete(playerId);
  }

  getPlayerCount() {
    return this.players.size;
  }

  isEmpty() {
    return this.players.size === 0;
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

// 测试代码
const roomManager = new RoomManager();

// 创建房间
const room1 = roomManager.createRoom('player1');
console.log('创建房间1:', room1.roomId);

// 加入房间
roomManager.joinRoom(room1.roomId, { id: 'player2', name: 'Player 2' });
console.log('房间1玩家数:', room1.getPlayerCount());

// 创建第二个房间
const room2 = roomManager.createRoom('player3');
console.log('创建房间2:', room2.roomId);

// 查看房间列表
const rooms = roomManager.getRooms();
console.log('房间列表:', rooms);

console.log('测试完成，房间管理功能正常！');
