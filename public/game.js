class TexasHoldemClient {
  constructor() {
    this.socket = null;
    this.playerId = null;
    this.roomId = null;
    this.roomStatus = null;
    this.gameState = null;
    this.gameConfig = {
      initialChips: 1000,
      turnTimeLimit: 30
    };
    this.timerInterval = null;
    this.timeLeft = 0;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.connectToServer();
  }

  connectToServer() {
    // 使用相对路径连接Socket.IO服务器
    this.socket = io();
    
    this.socket.on('connect', () => {
      console.log('连接到服务器');
      document.getElementById('connectionStatus').textContent = '已连接';
    });

    this.socket.on('disconnect', () => {
      console.log('与服务器断开连接');
      document.getElementById('connectionStatus').textContent = '已断开';
    });
    
    // 添加连接错误处理
    this.socket.on('connect_error', (error) => {
      console.error('Socket.IO连接错误:', error);
      document.getElementById('connectionStatus').textContent = '连接失败';
      alert('无法连接到服务器，请检查网络设置或服务器状态');
    });

    this.socket.on('roomCreated', (data) => {
      console.log('房间创建成功:', data.roomId);
      this.roomId = data.roomId;
      document.getElementById('roomIdDisplay').textContent = data.roomId;
      alert(`房间创建成功！房间号: ${data.roomId}\n请将房间号分享给你的朋友`);
      document.getElementById('loginScreen').classList.add('hidden');
      document.getElementById('gameScreen').classList.remove('hidden');
      // 初始化房间状态
      this.roomStatus = {
        roomId: data.roomId,
        playerCount: 1,
        creatorId: this.socket.id,
        gameStarted: false
      };
      this.updateRoomStatus();
      this.updateStartGameButton();
    });

    this.socket.on('roomError', (data) => {
      console.log('房间错误:', data.message);
      alert(data.message);
    });

    this.socket.on('roomsList', (data) => {
      console.log('房间列表:', data.rooms);
      this.renderRoomsList(data.rooms);
    });

    this.socket.on('playerJoined', (data) => {
      console.log('玩家加入:', data.name);
      this.updatePlayersList();
    });

    this.socket.on('playerLeft', (data) => {
      console.log('玩家离开:', data.name);
      this.updatePlayersList();
    });

    this.socket.on('gameState', (state) => {
      this.gameState = state;
      this.renderGameState();
      // 显示房间号
      if (this.roomId) {
        document.getElementById('roomIdDisplay').textContent = this.roomId;
      }
      // 只有当游戏已经开始并且有当前玩家时才启动计时器
      if (this.roomStatus && this.roomStatus.gameStarted && this.gameState.phase !== 'showdown') {
        this.startTimer();
      } else {
        this.stopTimer();
      }
      // 如果收到游戏状态，说明已经成功加入房间，切换到游戏界面
      if (!document.getElementById('gameScreen').classList.contains('hidden')) {
        // 已经在游戏界面，不需要切换
      } else if (this.gameState) {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('gameScreen').classList.remove('hidden');
      }
    });

    this.socket.on('gameStarted', (state) => {
      this.gameState = state;
      // 确保 roomStatus.gameStarted 为 true
      if (this.roomStatus) {
        this.roomStatus.gameStarted = true;
      }
      // 清除上一局的游戏结果信息
      document.getElementById('gameMessage').textContent = '';
      // 重新显示操作按钮
      const actionButtons = document.querySelectorAll('.action-btn');
      actionButtons.forEach(btn => btn.classList.remove('hidden'));
      this.renderGameState();
      this.startTimer();
    });

    this.socket.on('showdown', (data) => {
      this.renderShowdown(data);
      this.stopTimer();
      // 隐藏操作按钮
      const actionButtons = document.querySelectorAll('.action-btn');
      actionButtons.forEach(btn => btn.classList.add('hidden'));
    });
    
    // 下一局游戏相关事件
    this.socket.on('requestNextGame', () => {
      console.log('收到开始下一局游戏的请求');
      // 显示确认提示
      document.getElementById('nextGameConfirm').classList.remove('hidden');
    });
    
    this.socket.on('nextGameConfirmed', (data) => {
      console.log('所有玩家已确认开始下一局:', data);
      this.roomStatus = data.roomStatus;
      this.updateGameUI();
      this.updatePlayersList();
      this.updateStartGameButton();
      // 隐藏确认提示
      document.getElementById('nextGameConfirm').classList.add('hidden');
      // 注意：游戏状态将在随后的gameStarted事件中更新
    });
    
    this.socket.on('nextGameCancelled', () => {
      console.log('开始下一局游戏已取消');
      // 隐藏确认提示
      document.getElementById('nextGameConfirm').classList.add('hidden');
    });
    
    // 聊天功能
    this.socket.on('chatMessage', (data) => {
      this.addChatMessage(data.sender, data.content);
    });
    
    this.socket.on('chatHistory', (data) => {
      data.messages.forEach(msg => {
        this.addChatMessage(msg.sender, msg.content);
      });
    });

    this.socket.on('gameConfig', (config) => {
      this.gameConfig = config;
      this.updateSettingsForm();
    });

    this.socket.on('playerTimeout', (data) => {
      document.getElementById('gameMessage').textContent = data.message;
      // 超时后启动计时器，确保游戏继续
      setTimeout(() => {
        this.startTimer();
      }, 1000);
    });

    this.socket.on('roomStatus', (data) => {
      this.roomStatus = data;
      this.updateRoomStatus();
      this.updateStartGameButton();
    });
  }

  setupEventListeners() {
    console.log('设置事件监听器...');
    
    // 标签页切换
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.target.dataset.tab;
        this.switchTab(tab);
      });
    });

    // 创建房间
    const createRoomBtn = document.getElementById('createRoomBtn');
    console.log('找到创建房间按钮:', createRoomBtn);
    if (createRoomBtn) {
      createRoomBtn.addEventListener('click', () => {
        console.log('创建房间按钮被点击！');
        this.createRoom();
      });
    } else {
      console.error('找不到创建房间按钮！');
    }

    // 加入房间
    document.getElementById('joinRoomBtn').addEventListener('click', () => {
      this.joinRoom();
    });

    // 刷新房间列表
    document.getElementById('refreshRoomsBtn').addEventListener('click', () => {
      this.getRooms();
    });

    // 输入框回车事件
    document.getElementById('playerName').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.createRoom();
      }
    });

    document.getElementById('joinPlayerName').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.joinRoom();
      }
    });

    document.getElementById('roomId').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.joinRoom();
      }
    });

    // 游戏设置
    document.getElementById('settingsBtn').addEventListener('click', () => {
      this.openSettingsModal();
    });

    document.getElementById('closeSettings').addEventListener('click', () => {
      this.closeSettingsModal();
    });

    document.getElementById('saveSettings').addEventListener('click', () => {
      this.saveSettings();
    });

    // 开始下一局
    document.getElementById('nextHandBtn').addEventListener('click', () => {
      this.requestNextGame();
    });

    document.getElementById('startGameBtn').addEventListener('click', () => {
      this.startGame();
    });
    
    // 确认开始下一局
    document.getElementById('confirmNextGame').addEventListener('click', () => {
      this.confirmNextGame();
    });
    
    // 取消开始下一局
    document.getElementById('cancelNextGame').addEventListener('click', () => {
      this.cancelNextGame();
    });
    
    // 聊天功能
    const sendChatBtn = document.getElementById('sendChatBtn');
    const chatInput = document.getElementById('chatInput');
    
    if (sendChatBtn) {
      sendChatBtn.addEventListener('click', () => {
        this.sendChatMessage();
      });
    }
    
    if (chatInput) {
      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.sendChatMessage();
        }
      });
    }

    // 时间限制选项
    document.getElementById('unlimitedTime').addEventListener('change', (e) => {
      document.getElementById('turnTimeLimit').disabled = e.target.checked;
    });

    document.getElementById('settingsUnlimitedTime').addEventListener('change', (e) => {
      document.getElementById('settingsTurnTimeLimit').disabled = e.target.checked;
    });

    // 游戏操作按钮
    document.querySelectorAll('.action-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.target.dataset.action;
        if (action === 'raise') {
          this.showRaiseControls();
        } else {
          this.sendPlayerAction(action);
        }
      });
    });

    document.getElementById('confirmRaise').addEventListener('click', () => {
      const amount = parseInt(document.getElementById('raiseAmount').value);
      const currentBet = this.gameState.currentBet || 0;
      
      if (!isNaN(amount)) {
        if (amount <= currentBet) {
          alert('加注金额必须大于当前下注金额');
          return;
        }
        this.sendPlayerAction('raise', amount);
        this.hideRaiseControls();
      }
    });

    document.getElementById('cancelRaise').addEventListener('click', () => {
      this.hideRaiseControls();
    });
  }

  switchTab(tab) {
    // 切换标签按钮
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    
    // 切换内容
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById(`${tab}-tab`).classList.add('active');
    
    // 如果切换到房间列表，自动刷新
    if (tab === 'list') {
      this.getRooms();
    }
  }

  createRoom() {
    console.log('开始创建房间...');
    
    const playerName = document.getElementById('playerName').value.trim();
    console.log('玩家名称:', playerName);
    
    if (!playerName) {
      alert('请输入你的名字');
      return;
    }

    const initialChips = parseInt(document.getElementById('initialChips').value);
    const turnTimeLimit = document.getElementById('unlimitedTime').checked ? null : parseInt(document.getElementById('turnTimeLimit').value);
    
    console.log('初始筹码:', initialChips);
    console.log('思考时长:', turnTimeLimit);
    
    if (!this.socket) {
      console.error('Socket连接未初始化！');
      alert('连接失败，请刷新页面重试');
      return;
    }
    
    console.log('发送createRoom事件...');
    this.socket.emit('createRoom', {
      playerName,
      initialChips,
      turnTimeLimit
    });
    
    console.log('createRoom事件发送完成');
  }

  joinRoom() {
    const playerName = document.getElementById('joinPlayerName').value.trim();
    const roomId = document.getElementById('roomId').value.trim();
    
    if (!playerName) {
      alert('请输入你的名字');
      return;
    }
    
    if (!roomId) {
      alert('请输入房间号');
      return;
    }

    this.roomId = roomId;
    this.socket.emit('joinRoom', {
      roomId,
      playerName
    });
  }

  joinRoomById(roomId) {
    const playerName = prompt('请输入你的名字:');
    if (playerName) {
      this.roomId = roomId;
      this.socket.emit('joinRoom', {
        roomId,
        playerName
      });
    }
  }

  getRooms() {
    this.socket.emit('getRooms');
  }

  sendPlayerAction(action, amount = 0) {
    this.socket.emit('playerAction', { action, amount });
  }

  startNewGame() {
    this.socket.emit('startNewGame');
  }

  startGame() {
    this.socket.emit('startGame');
  }
  
  requestNextGame() {
    this.socket.emit('requestNextGame');
  }
  
  confirmNextGame() {
    this.socket.emit('confirmNextGame');
    // 隐藏确认提示
    document.getElementById('nextGameConfirm').classList.add('hidden');
  }
  
  cancelNextGame() {
    this.socket.emit('cancelNextGame');
    // 隐藏确认提示
    document.getElementById('nextGameConfirm').classList.add('hidden');
  }

  updateRoomStatus() {
    if (!this.roomStatus) return;
    
    const roomStatusElement = document.getElementById('roomStatus');
    const playerListElement = document.getElementById('playerList');
    
    roomStatusElement.innerHTML = `
      <div>房间号: ${this.roomStatus.roomId}</div>
      <div>玩家数量: ${this.roomStatus.playerCount}/9</div>
      <div>游戏状态: ${this.roomStatus.gameStarted ? '已开始' : '等待开始'}</div>
    `;
    
    playerListElement.innerHTML = '';
    if (this.gameState && this.gameState.players) {
      this.gameState.players.forEach(player => {
        const playerItem = document.createElement('div');
        playerItem.className = `player-item ${player.id === this.roomStatus.creatorId ? 'creator' : ''}`;
        playerItem.textContent = player.name + (player.id === this.roomStatus.creatorId ? ' (房主)' : '');
        playerListElement.appendChild(playerItem);
      });
    }
  }

  updateStartGameButton() {
    const startGameBtn = document.getElementById('startGameBtn');
    const nextHandBtn = document.getElementById('nextHandBtn');
    
    if (!this.roomStatus) {
      startGameBtn.classList.add('hidden');
      nextHandBtn.classList.add('hidden');
      return;
    }
    
    // 显示或隐藏开始游戏按钮（只有房主能看到）
    if (this.roomStatus.creatorId === this.socket.id && !this.roomStatus.gameStarted && this.roomStatus.playerCount >= 2) {
      startGameBtn.classList.remove('hidden');
    } else {
      startGameBtn.classList.add('hidden');
    }
    
    // 显示或隐藏开始下一局按钮（只有房主才能看到，且游戏已结束）
    if (this.roomStatus.creatorId === this.socket.id && this.roomStatus.gameStarted && this.gameState && this.gameState.phase === 'showdown') {
      nextHandBtn.classList.remove('hidden');
    } else {
      nextHandBtn.classList.add('hidden');
    }
  }

  openSettingsModal() {
    this.updateSettingsForm();
    document.getElementById('gameSettingsModal').classList.remove('hidden');
  }

  closeSettingsModal() {
    document.getElementById('gameSettingsModal').classList.add('hidden');
  }

  updateSettingsForm() {
    document.getElementById('settingsInitialChips').value = this.gameConfig.initialChips;
    document.getElementById('settingsTurnTimeLimit').value = this.gameConfig.turnTimeLimit || 30;
    document.getElementById('settingsUnlimitedTime').checked = this.gameConfig.turnTimeLimit === null;
    document.getElementById('settingsTurnTimeLimit').disabled = this.gameConfig.turnTimeLimit === null;
  }

  saveSettings() {
    const initialChips = parseInt(document.getElementById('settingsInitialChips').value);
    const turnTimeLimit = document.getElementById('settingsUnlimitedTime').checked ? null : parseInt(document.getElementById('settingsTurnTimeLimit').value);

    this.socket.emit('updateGameConfig', {
      initialChips,
      turnTimeLimit
    });

    this.closeSettingsModal();
  }

  showRaiseControls() {
    document.getElementById('actionButtons').classList.add('hidden');
    document.getElementById('raiseControls').classList.remove('hidden');
    
    // 设置默认加注金额为当前下注金额加上最小加注金额
    const currentBet = this.gameState.currentBet || 0;
    const minRaise = currentBet > 0 ? currentBet : 10;
    const defaultRaise = currentBet + minRaise;
    document.getElementById('raiseAmount').value = defaultRaise;
  }

  hideRaiseControls() {
    document.getElementById('raiseControls').classList.add('hidden');
    document.getElementById('actionButtons').classList.remove('hidden');
  }

  renderGameState() {
    if (!this.gameState) {
      console.log('游戏状态为空');
      return;
    }

    console.log('渲染游戏状态:', this.gameState);

    document.getElementById('potAmount').textContent = this.gameState.pot || 0;
    
    // 翻译轮次名称为中文并添加英文名
    const phaseNames = {
      'preflop': '翻前 (Pre-flop)',
      'flop': '翻牌 (Flop)',
      'turn': '转牌 (Turn)',
      'river': '河牌 (River)',
      'showdown': '摊牌 (Showdown)'
    };
    document.getElementById('currentPhase').textContent = phaseNames[this.gameState.phase] || '等待开始';

    // 更新当前行动的玩家
    const currentPlayer = this.gameState.players.find(p => p.isCurrentPlayer);
    if (currentPlayer) {
      document.getElementById('currentPlayerName').textContent = currentPlayer.name;
    } else {
      document.getElementById('currentPlayerName').textContent = '--';
    }

    // 显示或隐藏行动按钮
    const actionButtons = document.getElementById('actionButtons');
    const raiseControls = document.getElementById('raiseControls');
    if (this.roomStatus && this.roomStatus.gameStarted) {
      actionButtons.classList.remove('hidden');
      raiseControls.classList.add('hidden');
    } else {
      actionButtons.classList.add('hidden');
      raiseControls.classList.add('hidden');
    }

    this.renderCommunityCards();
    this.renderPlayers();
    this.updateActionButtons();
    this.updateBestHandDisplay();
  }
  
  updateBestHandDisplay() {
    const myPlayer = this.gameState.players.find(p => p.id === this.socket.id);
    if (!myPlayer || !myPlayer.hand || myPlayer.hand.length === 0) {
      document.getElementById('bestHandDisplay').innerHTML = `
        <h4>最佳牌型</h4>
        <p>等待发牌...</p>
      `;
      return;
    }
    
    // 收集所有可用的牌（手牌+公共牌）
    const allCards = [...myPlayer.hand];
    if (this.gameState.communityCards && this.gameState.communityCards.length > 0) {
      allCards.push(...this.gameState.communityCards);
    }
    
    // 计算最佳牌型
    const bestHand = this.evaluateBestHand(allCards);
    document.getElementById('bestHandDisplay').innerHTML = `
      <h4>最佳牌型</h4>
      <p>${bestHand}</p>
    `;
  }
  
  evaluateBestHand(cards) {
    if (cards.length < 5) {
      return '高牌';
    }
    
    // 这里使用简化的牌型评估算法
    // 实际项目中可以使用更复杂的算法
    const values = cards.map(card => {
      const rank = card.slice(0, -1);
      const valueMap = { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 };
      return valueMap[rank] || 0;
    }).sort((a, b) => b - a);
    
    const suits = cards.map(card => card.slice(-1));
    
    // 检查是否是同花
    const isFlush = suits.every(s => s === suits[0]);
    
    // 检查是否是顺子
    let isStraight = true;
    for (let i = 0; i < values.length - 1; i++) {
      if (values[i] - values[i + 1] !== 1) {
        isStraight = false;
        break;
      }
    }
    
    // 检查牌型
    if (isFlush && isStraight) {
      if (values[0] === 14 && values[1] === 13 && values[2] === 12 && values[3] === 11 && values[4] === 10) {
        return '皇家同花顺';
      } else {
        return '同花顺';
      }
    } else if (isFlush) {
      return '同花';
    } else if (isStraight) {
      return '顺子';
    }
    
    // 检查对子、三条等
    const valueCounts = {};
    values.forEach(v => valueCounts[v] = (valueCounts[v] || 0) + 1);
    const counts = Object.values(valueCounts).sort((a, b) => b - a);
    
    if (counts[0] === 4) {
      return '四条';
    } else if (counts[0] === 3 && counts[1] === 2) {
      return '葫芦';
    } else if (counts[0] === 3) {
      return '三条';
    } else if (counts[0] === 2 && counts[1] === 2) {
      return '两对';
    } else if (counts[0] === 2) {
      return '一对';
    } else {
      return '高牌';
    }
  }

  renderCommunityCards() {
    const container = document.getElementById('communityCards');
    container.innerHTML = '';

    console.log('渲染公共牌:', this.gameState.communityCards);

    if (!this.gameState.communityCards || this.gameState.communityCards.length === 0) {
      console.log('公共牌为空');
      return;
    }

    this.gameState.communityCards.forEach(cardStr => {
      console.log('卡片数据:', cardStr);
      const card = this.createCardElement(cardStr);
      container.appendChild(card);
    });
  }

  renderPlayers() {
    const otherPlayersContainer = document.getElementById('otherPlayers');
    const myPlayerContainer = document.getElementById('myPlayer');
    
    otherPlayersContainer.innerHTML = '';
    myPlayerContainer.innerHTML = '';

    console.log('渲染玩家:', this.gameState.players);

    if (!this.gameState.players || this.gameState.players.length === 0) {
      console.log('玩家列表为空');
      return;
    }

    this.gameState.players.forEach(player => {
      console.log('玩家数据:', player.name, '手牌:', player.hand);
      if (player.id === this.socket.id) {
        this.renderMyPlayer(player, myPlayerContainer);
      } else {
        this.renderOtherPlayer(player, otherPlayersContainer);
      }
    });
  }

  renderMyPlayer(player, container) {
    const playerCard = document.createElement('div');
    playerCard.className = 'player-card active';
    
    let playerTags = '';
    if (player.isDealer) playerTags += ' (庄家)';
    if (player.isSmallBlind) playerTags += ' (小盲)';
    if (player.isBigBlind) playerTags += ' (大盲)';
    
    let handHTML = '';
    if (player.folded) {
      handHTML = '<div class="folded-hand">已弃牌</div>';
    } else {
      handHTML = player.hand.map(cardStr => this.createCardElement(cardStr).outerHTML).join('');
    }
    
    playerCard.innerHTML = `
      <div class="player-name">${player.name} (我)${playerTags}</div>
      <div class="player-chips">筹码: ${player.chips}</div>
      <div class="player-bet">下注: ${player.currentBet}</div>
      <div class="player-cards">
        ${handHTML}
      </div>
    `;
    
    container.appendChild(playerCard);
  }

  renderOtherPlayer(player, container) {
    const playerCard = document.createElement('div');
    playerCard.className = `player-card ${player.folded ? 'folded' : ''} ${player.isCurrentPlayer ? 'active' : ''}`;
    
    let handHTML = '';
    if (this.gameState.phase === 'showdown') {
      // 摊牌阶段显示所有玩家的手牌，包括已弃牌的
      handHTML = player.hand.map(cardStr => this.createCardElement(cardStr).outerHTML).join('');
    } else if (player.folded) {
      handHTML = '<div class="folded-hand">已弃牌</div>';
    } else {
      handHTML = '<div class="card back"></div><div class="card back"></div>';
    }
    
    let playerTags = '';
    if (player.isDealer) playerTags += ' (庄家)';
    if (player.isSmallBlind) playerTags += ' (小盲)';
    if (player.isBigBlind) playerTags += ' (大盲)';
    if (player.isCurrentPlayer) playerTags += ' (当前回合)';
    
    playerCard.innerHTML = `
      <div class="player-name">${player.name}${playerTags}</div>
      <div class="player-chips">筹码: ${player.chips}</div>
      <div class="player-bet">下注: ${player.currentBet}</div>
      <div class="player-cards">
        ${handHTML}
      </div>
    `;
    
    container.appendChild(playerCard);
  }

  createCardElement(cardStr) {
    console.log('创建卡片元素:', cardStr);
    const card = document.createElement('div');
    card.className = 'card';
    
    if (!cardStr || cardStr.length < 2) {
      console.error('无效的卡片数据:', cardStr);
      card.innerHTML = '<div>无效卡片</div>';
      return card;
    }
    
    const suit = cardStr.slice(-1);
    const rank = cardStr.slice(0, -1);
    
    console.log('卡片花色:', suit, '点数:', rank);
    
    if (suit === '♥' || suit === '♦') {
      card.classList.add('red');
    } else {
      card.classList.add('black');
    }
    
    card.innerHTML = `
      <div class="card-rank">${rank}</div>
      <div class="card-suit">${suit}</div>
    `;
    
    return card;
  }

  renderShowdown(data) {
    if (data.isFinalWinner) {
      // 最终获胜者，游戏结束
      document.getElementById('gameMessage').textContent = `游戏结束! ${data.winner.name} 获得整场比赛的胜利!`;
      document.getElementById('nextHandBtn').classList.add('hidden');
    } else if (data.winningPlayers && data.winningPlayers.length > 1) {
      // 多个玩家平分底池
      const winnerNames = data.winningPlayers.map(p => p.name).join('、');
      const potPerPlayer = Math.floor(this.gameState.pot / data.winningPlayers.length);
      const remainder = this.gameState.pot % data.winningPlayers.length;
      
      document.getElementById('gameMessage').textContent = `游戏结束! ${winnerNames} 牌型相同，平分底池，每人获得 ${potPerPlayer} ${remainder > 0 ? '+' + remainder + ' (余数)' : ''} 筹码`;
      document.getElementById('nextHandBtn').classList.remove('hidden');
    } else if (data.winner) {
      // 单个玩家获胜
      document.getElementById('gameMessage').textContent = `游戏结束! ${data.winner.name} 获胜，获得 ${this.gameState.pot} 筹码`;
      document.getElementById('nextHandBtn').classList.remove('hidden');
    } else {
      // 无获胜者
      document.getElementById('gameMessage').textContent = '游戏结束! 无获胜者';
      document.getElementById('nextHandBtn').classList.remove('hidden');
    }
  }

  updateActionButtons() {
    const buttons = document.querySelectorAll('.action-btn');
    const isMyTurn = this.gameState.players.some(p => p.id === this.socket.id && p.isCurrentPlayer);
    const myPlayer = this.gameState.players.find(p => p.id === this.socket.id);
    
    if (!myPlayer) return;
    
    buttons.forEach(btn => {
      const action = btn.dataset.action;
      let disabled = !isMyTurn || myPlayer.folded || myPlayer.allIn;
      let disabledReason = '';
      
      if (!disabled) {
        // 检查是否有其他玩家已经all-in
        const hasAllInPlayer = this.gameState.players.some(p => p.id !== myPlayer.id && p.allIn && !p.folded);
        let allInPlayer = null;
        
        if (hasAllInPlayer) {
          allInPlayer = this.gameState.players.find(p => p.id !== myPlayer.id && p.allIn && !p.folded);
          
          // 如果当前玩家的筹码比all-in玩家少，限制其操作选项：只能选择fold或all-in
          if (myPlayer.chips < allInPlayer.chips) {
            // 不能选择check或raise
            if (action === 'check' || action === 'raise') {
              disabled = true;
              disabledReason = '筹码比all-in玩家少，只能选择弃牌或全押';
            }
            
            // 如果选择call，实际上只能all-in，所以禁用call按钮
            if (action === 'call') {
              disabled = true;
              disabledReason = '筹码不足，只能全押';
            }
          } else {
            // 当前玩家的筹码比all-in玩家多，可以选择fold, call, raise或all-in，但不能check
            if (action === 'check') {
              disabled = true;
              disabledReason = '有玩家已经all-in，不能过牌';
            }
          }
        }
        
        switch (action) {
          case 'check':
            // 德州扑克规则：只有当前下注为0时才能过牌
            // 特殊规则：2人对局翻前阶段，小盲不能过牌
            const isHeadsUpPreflop = this.gameState.phase === 'preflop' && this.gameState.players.length === 2;
            const isSmallBlind = myPlayer.isSmallBlind;
            
            if (isHeadsUpPreflop && isSmallBlind) {
              disabled = true;
              disabledReason = '2人对局翻前阶段，小盲不能过牌';
            } else if (this.gameState.currentBet > 0 && myPlayer.currentBet < this.gameState.currentBet) {
              disabled = true;
              disabledReason = '当前已有下注，无法过牌';
            }
            break;
          case 'call':
            if (myPlayer.currentBet >= this.gameState.currentBet) {
              disabled = true;
              disabledReason = '当前下注金额已等于底池，无需跟注';
            }
            break;
          case 'raise':
            if (myPlayer.chips <= 0) {
              disabled = true;
              disabledReason = '筹码不足，无法加注';
            }
            break;
          case 'allin':
            if (myPlayer.chips <= 0) {
              disabled = true;
              disabledReason = '筹码不足，无法全押';
            }
            break;
        }
      } else {
        if (!isMyTurn) {
          disabledReason = '现在不是你的回合';
        } else if (myPlayer.folded) {
          disabledReason = '你已经弃牌';
        } else if (myPlayer.allIn) {
          disabledReason = '你已经全押';
        }
      }
      
      btn.disabled = disabled;
      if (disabled) {
        btn.classList.add('disabled');
        btn.title = disabledReason;
      } else {
        btn.classList.remove('disabled');
        btn.title = '';
      }
    });
  }

  // 聊天功能辅助方法
  addChatMessage(sender, content) {
    const chatMessages = document.getElementById('chatMessages');
    const messageElement = document.createElement('div');
    messageElement.className = 'chat-message';
    messageElement.innerHTML = `<span class="sender">${sender}:</span><span class="content">${content}</span>`;
    chatMessages.appendChild(messageElement);
    
    // 滚动到底部
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  
  sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const content = chatInput.value.trim();
    
    if (content) {
      this.socket.emit('chatMessage', { content });
      chatInput.value = '';
    }
  }
  
  startTimer() {
    this.stopTimer();
    
    if (this.gameConfig.turnTimeLimit) {
      this.timeLeft = this.gameConfig.turnTimeLimit;
      document.getElementById('timeLeft').textContent = this.timeLeft;
      
      this.timerInterval = setInterval(() => {
        this.timeLeft--;
        document.getElementById('timeLeft').textContent = this.timeLeft;
        
        if (this.timeLeft <= 0) {
          this.stopTimer();
        }
      }, 1000);
    } else {
      document.getElementById('timeLeft').textContent = '不限';
    }
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  updatePlayersList() {
    // 这里可以实现玩家列表更新
  }

  renderRoomsList(rooms) {
    const roomsList = document.getElementById('roomsList');
    
    if (rooms.length === 0) {
      roomsList.innerHTML = '<p class="no-rooms">暂无可用房间</p>';
      return;
    }
    
    roomsList.innerHTML = '';
    
    rooms.forEach(room => {
      const roomItem = document.createElement('div');
      roomItem.className = 'room-item';
      
      roomItem.innerHTML = `
        <div class="room-info">
          <div class="room-id">房间号: ${room.roomId}</div>
          <div class="room-players">玩家: ${room.playerCount} 人</div>
        </div>
        <button class="join-room-btn" data-room-id="${room.roomId}">加入</button>
      `;
      
      roomsList.appendChild(roomItem);
    });
    
    // 添加加入房间按钮事件
    document.querySelectorAll('.join-room-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const roomId = e.target.dataset.roomId;
        this.joinRoomById(roomId);
      });
    });
  }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', () => {
  new TexasHoldemClient();
  
  // 测试卡片渲染
  setTimeout(() => {
    console.log('测试卡片渲染...');
    const testContainer = document.createElement('div');
    testContainer.style.position = 'fixed';
    testContainer.style.top = '10px';
    testContainer.style.right = '10px';
    testContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    testContainer.style.padding = '10px';
    testContainer.style.borderRadius = '5px';
    testContainer.style.zIndex = '1000';
    
    const testCard = document.createElement('div');
    testCard.className = 'card red';
    testCard.innerHTML = `
      <div class="card-rank">A</div>
      <div class="card-suit">♥</div>
    `;
    
    testContainer.appendChild(testCard);
    document.body.appendChild(testContainer);
    console.log('测试卡片已添加到页面');
  }, 2000);
});
