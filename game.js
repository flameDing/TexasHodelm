class Card {
  constructor(suit, rank) {
    this.suit = suit;
    this.rank = rank;
  }

  get value() {
    const values = { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 };
    return values[this.rank];
  }

  toString() {
    return `${this.rank}${this.suit}`;
  }
}

class Deck {
  constructor() {
    this.cards = [];
    this.reset();
  }

  reset() {
    const suits = ['♠', '♥', '♦', '♣'];
    const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    this.cards = [];
    for (let suit of suits) {
      for (let rank of ranks) {
        this.cards.push(new Card(suit, rank));
      }
    }
    this.shuffle();
  }

  shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  deal() {
    return this.cards.pop();
  }
}

class HandEvaluator {
  static evaluate(cards) {
    const combinations = this.getCombinations(cards, 5);
    let bestHand = null;
    let bestResult = { rank: -1, kickers: [] };

    for (let combo of combinations) {
      const result = this.evaluateFiveCards(combo);
      if (this.compareResults(result, bestResult) > 0) {
        bestResult = result;
        bestHand = combo;
      }
    }

    return { rank: bestResult.rank, cards: bestHand, kickers: bestResult.kickers };
  }

  static compareResults(result1, result2) {
    // 首先比较牌型等级
    if (result1.rank !== result2.rank) {
      return result1.rank - result2.rank;
    }
    
    // 牌型等级相同，比较kickers
    for (let i = 0; i < Math.max(result1.kickers.length, result2.kickers.length); i++) {
      const k1 = result1.kickers[i] || 0;
      const k2 = result2.kickers[i] || 0;
      if (k1 !== k2) {
        return k1 - k2;
      }
    }
    
    // 所有kickers都相同，平局
    return 0;
  }

  static getCombinations(cards, k) {
    if (k === 0) return [[]];
    if (cards.length === 0) return [];

    const [first, ...rest] = cards;
    const withFirst = this.getCombinations(rest, k - 1).map(combo => [first, ...combo]);
    const withoutFirst = this.getCombinations(rest, k);

    return [...withFirst, ...withoutFirst];
  }

  static evaluateFiveCards(cards) {
    const values = cards.map(c => c.value).sort((a, b) => b - a);
    const suits = cards.map(c => c.suit);
    
    const isFlush = suits.every(s => s === suits[0]);
    const isStraight = this.isStraight(values);
    const counts = this.countValues(values);
    const countValues = Object.values(counts).sort((a, b) => b - a);

    // 创建一个排序的键数组，用于比较相同牌型
    const sortedValues = Object.keys(counts)
      .map(Number)
      .sort((a, b) => {
        // 首先按出现次数排序
        if (counts[b] !== counts[a]) return counts[b] - counts[a];
        // 出现次数相同，按牌值大小排序
        return b - a;
      });

    if (isFlush && isStraight && values[0] === 14) {
      // 检查是否为A-2-3-4-5同花顺（不是皇家同花顺）
      if (values.includes(5) && values.includes(2)) {
        // A-2-3-4-5同花顺，按普通同花顺处理
        let kickers = [5, 4, 3, 2, 1];
        return { rank: 8, kickers: kickers };
      } else {
        // 皇家同花顺
        return { rank: 9, kickers: sortedValues };
      }
    } else if (isFlush && isStraight) {
      // 同花顺
      let kickers;
      // 处理特殊同花顺：A-2-3-4-5（最小同花顺，最大牌为5）
      if (values.includes(14) && values.includes(2) && values.includes(3) && values.includes(4) && values.includes(5)) {
        // 对于A-2-3-4-5，将A视为1，所以kickers应该是[5, 4, 3, 2, 1]
        kickers = [5, 4, 3, 2, 1];
      } else {
        // 普通同花顺，按正常顺序
        kickers = sortedValues;
      }
      return { rank: 8, kickers: kickers };
    } else if (countValues[0] === 4) {
      // 四条
      return { rank: 7, kickers: sortedValues };
    } else if (countValues[0] === 3 && countValues[1] === 2) {
      // 葫芦
      return { rank: 6, kickers: sortedValues };
    } else if (isFlush) {
      // 同花
      return { rank: 5, kickers: sortedValues };
    } else if (isStraight) {
      // 顺子
      let kickers;
      // 处理特殊顺子：A-2-3-4-5（最小顺子，最大牌为5）
      if (values.includes(14) && values.includes(2) && values.includes(3) && values.includes(4) && values.includes(5)) {
        // 对于A-2-3-4-5，将A视为1，所以kickers应该是[5, 4, 3, 2, 1]
        kickers = [5, 4, 3, 2, 1];
      } else {
        // 普通顺子，按正常顺序
        kickers = sortedValues;
      }
      return { rank: 4, kickers: kickers };
    } else if (countValues[0] === 3) {
      // 三条
      return { rank: 3, kickers: sortedValues };
    } else if (countValues[0] === 2 && countValues[1] === 2) {
      // 两对
      return { rank: 2, kickers: sortedValues };
    } else if (countValues[0] === 2) {
      // 一对
      return { rank: 1, kickers: sortedValues };
    } else {
      // 高牌
      return { rank: 0, kickers: sortedValues };
    }
  }

  static isStraight(values) {
    const sorted = [...new Set(values)].sort((a, b) => b - a);
    if (sorted.length !== 5) return false;
    
    // 正常顺子：如10-J-Q-K-A
    if (sorted[0] - sorted[4] === 4) return true;
    
    // 特殊顺子：A-2-3-4-5（最小顺子）
    if (sorted[0] === 14 && sorted[1] === 5 && sorted[2] === 4 && sorted[3] === 3 && sorted[4] === 2) return true;
    
    return false;
  }

  static countValues(values) {
    const counts = {};
    values.forEach(v => counts[v] = (counts[v] || 0) + 1);
    return counts;
  }

  static getHandName(rank) {
    const names = ['高牌', '一对', '两对', '三条', '顺子', '同花', '葫芦', '四条', '同花顺', '皇家同花顺'];
    return names[rank];
  }
}

class Player {
  constructor(id, name, chips = 1000) {
    this.id = id;
    this.name = name;
    this.chips = chips;
    this.hand = [];
    this.currentBet = 0;
    this.folded = false;
    this.allIn = false;
    this.outOfGame = false; // 标记玩家是否被淘汰
  }

  resetHand() {
    this.hand = [];
    this.currentBet = 0;
    this.folded = false;
    this.allIn = false;
    // 注意：outOfGame状态不应该被重置，被淘汰的玩家不能参与下一局
  }

  bet(amount) {
    const actualAmount = Math.min(amount, this.chips);
    this.chips -= actualAmount;
    this.currentBet += actualAmount;
    if (this.chips === 0) {
      this.allIn = true;
    }
    return actualAmount;
  }

  fold() {
    this.folded = true;
  }
}

class TexasHoldem {
  constructor() {
    this.deck = new Deck();
    this.players = [];
    this.communityCards = [];
    this.pot = 0;
    this.currentPlayerIndex = 0;
    this.dealerIndex = 0;
    this.smallBlind = 10;
    this.bigBlind = 20;
    this.currentBet = 0;
    this.phase = 'preflop';
    this.initialChips = 1000;
    this.turnTimeLimit = null; // null表示不限制
    this.turnTimer = null;
  }

  addPlayer(player) {
    this.players.push(player);
  }

  setInitialChips(chips) {
    this.initialChips = chips;
  }

  setTurnTimeLimit(seconds) {
    this.turnTimeLimit = seconds;
  }

  startTurnTimer(callback) {
    if (this.turnTimeLimit && this.turnTimer) {
      clearTimeout(this.turnTimer);
    }
    
    if (this.turnTimeLimit) {
      this.turnTimer = setTimeout(() => {
        callback();
      }, this.turnTimeLimit * 1000);
    }
  }

  stopTurnTimer() {
    if (this.turnTimer) {
      clearTimeout(this.turnTimer);
      this.turnTimer = null;
    }
  }

  startGame() {
    // 获取未被淘汰的玩家
    const activePlayers = this.players.filter(p => !p.outOfGame);
    
    // 如果只剩一个未被淘汰的玩家，直接宣布该玩家获胜
    if (activePlayers.length === 1) {
      this.phase = 'showdown';
      return { winner: activePlayers[0], isFinalWinner: true };
    }
    
    // 至少需要2个未被淘汰的玩家才能开始游戏
    if (activePlayers.length < 2) return false;
    
    this.deck.reset();
    this.communityCards = [];
    this.pot = 0;
    this.currentBet = 0;
    this.phase = 'preflop';
    
    // 只重置未被淘汰玩家的手牌
    this.players.forEach(p => {
      if (!p.outOfGame) {
        p.resetHand();
      }
    });
    
    this.dealHoleCards();
    this.postBlinds();
    
    // 翻前阶段从大盲注的下一个玩家开始行动
    // 对于2人游戏，小盲注（按钮位）先行动，然后大盲注
    if (activePlayers.length === 2) {
      // 找到小盲注玩家（按钮位）
      this.currentPlayerIndex = this.players.findIndex(p => p.id === activePlayers[0].id);
    } else {
      // 多人游戏：小盲(+1)、大盲(+2)，所以从+3开始
      this.currentPlayerIndex = (this.dealerIndex + 3) % this.players.length; // 大盲注的下一个玩家
    }
    
    // 确保当前玩家是活跃的（未弃牌且未全下）
    let rounds = 0;
    while (rounds < this.players.length) {
      const player = this.players[this.currentPlayerIndex];
      if (!player.folded && !player.allIn) {
        break;
      }
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
      rounds++;
    }
    
    return true;
  }

  dealHoleCards() {
    for (let i = 0; i < 2; i++) {
      this.players.forEach(player => {
        if (!player.folded && !player.outOfGame) {
          player.hand.push(this.deck.deal());
        }
      });
    }
  }

  postBlinds() {
    // 获取未被淘汰的玩家
    const activePlayers = this.players.filter(p => !p.outOfGame);
    
    if (activePlayers.length < 2) return;
    
    let sbPlayer, bbPlayer;
    
    if (activePlayers.length === 2) {
      // 2人游戏：按钮位是小盲，另一个是大盲
      sbPlayer = activePlayers[0];
      bbPlayer = activePlayers[1];
    } else {
      // 多人游戏：小盲注是按钮位的下一家，大盲注是小盲注的下一家
      const sbIndex = (this.dealerIndex + 1) % this.players.length;
      const bbIndex = (this.dealerIndex + 2) % this.players.length;
      
      // 确保小盲和大盲都是未被淘汰的玩家
      sbPlayer = this.players[sbIndex];
      bbPlayer = this.players[bbIndex];
      
      // 如果小盲被淘汰，找到下一个未被淘汰的玩家
      if (sbPlayer.outOfGame) {
        for (let i = 1; i < this.players.length; i++) {
          const index = (sbIndex + i) % this.players.length;
          if (!this.players[index].outOfGame) {
            sbPlayer = this.players[index];
            break;
          }
        }
      }
      
      // 如果大盲被淘汰，找到下一个未被淘汰的玩家
      if (bbPlayer.outOfGame) {
        for (let i = 1; i < this.players.length; i++) {
          const index = (bbIndex + i) % this.players.length;
          if (!this.players[index].outOfGame) {
            bbPlayer = this.players[index];
            break;
          }
        }
      }
    }
    
    const sbAmount = Math.min(this.smallBlind, sbPlayer.chips);
    const bbAmount = Math.min(this.bigBlind, bbPlayer.chips);
    
    this.pot += sbPlayer.bet(sbAmount);
    this.pot += bbPlayer.bet(bbAmount);
    this.currentBet = this.bigBlind;
  }

  playerAction(action, amount = 0) {
    const player = this.players[this.currentPlayerIndex];
    
    if (player.folded || player.allIn) {
      this.nextPlayer();
      return true;
    }
    
    // 检查是否有其他玩家已经all-in
    const hasAllInPlayer = this.players.some(p => p.id !== player.id && p.allIn && !p.folded);
    let allInPlayer = null;
    
    if (hasAllInPlayer) {
      allInPlayer = this.players.find(p => p.id !== player.id && p.allIn && !p.folded);
      
      // 如果当前玩家的筹码比all-in玩家少，限制其操作选项：只能选择fold或all-in
      if (player.chips < allInPlayer.chips) {
        // 不能选择check或raise
        if (action === 'check' || action === 'raise') {
          return false;
        }
        
        // 如果选择call，实际上只能all-in
        if (action === 'call') {
          // 直接处理为all-in
          const allInAmount = player.chips;
          const actualAllIn = player.bet(allInAmount);
          this.pot += actualAllIn;
          if (player.currentBet > this.currentBet) {
            this.currentBet = player.currentBet;
          }
          this.nextPlayer();
          return true;
        }
      } else {
        // 当前玩家的筹码比all-in玩家多，可以选择fold, call, raise或all-in，但不能check
        if (action === 'check') {
          return false;
        }
      }
    }

    // 2人对局翻前阶段特殊规则：小盲没有过牌选项
    if (this.players.length === 2 && this.phase === 'preflop') {
      const isSmallBlind = this.currentPlayerIndex === this.dealerIndex;
      if (isSmallBlind && action === 'check') {
        return false; // 小盲在翻前不能过牌
      }
    }

    // 保存当前阶段，用于后续检查是否发生了阶段变化
    const previousPhase = this.phase;

    switch (action) {
      case 'fold':
        player.fold();
        break;
      case 'check':
        // 只有当前下注等于玩家已经下注的金额时才能过牌
        if (this.currentBet === player.currentBet) {
          break;
        }
        return false;
      case 'call':
        const callAmount = this.currentBet - player.currentBet;
        if (callAmount > player.chips) {
          // 筹码不足，只能all-in
          const actualCall = player.chips;
          this.pot += player.bet(actualCall);
        } else {
          this.pot += player.bet(callAmount);
        }
        break;
      case 'raise':
        const callAmountToRaise = this.currentBet - player.currentBet;
        const totalBetAfterRaise = player.currentBet + callAmountToRaise + amount;
        const raiseAmount = amount;
        
        // 检查最小加注要求（至少是当前下注的金额）
        const minRaiseAmount = this.phase === 'preflop' ? this.bigBlind : this.currentBet;
        if (raiseAmount < minRaiseAmount) return false;
        
        // 检查玩家是否有足够的筹码
        if (callAmountToRaise + raiseAmount > player.chips) return false;
        
        this.pot += player.bet(callAmountToRaise + raiseAmount);
        this.currentBet = totalBetAfterRaise;
        break;
      case 'allin':
        const allInAmount = player.chips;
        const actualAllIn = player.bet(allInAmount);
        this.pot += actualAllIn;
        if (player.currentBet > this.currentBet) {
          this.currentBet = player.currentBet;
        }
        break;
    }

    this.nextPlayer();
    return true;
  }

  nextPlayer() {
    // 获取活跃玩家和全押玩家
    const activePlayers = this.players.filter(p => !p.folded && !p.allIn);
    const allInPlayers = this.players.filter(p => !p.folded && p.allIn);
    
    // 如果只剩下一个活跃玩家，直接进入摊牌
    if (activePlayers.length <= 1 && allInPlayers.length === 0) {
      this.phase = 'showdown';
      this.showdown();
      return;
    }
    
    // 如果所有人都All-in，发完所有公共牌并进入摊牌
    if (activePlayers.length === 0 && allInPlayers.length >= 2) {
      // 发完所有剩余的公共牌
      while (this.communityCards.length < 5) {
        this.dealCommunityCards(1);
      }
      this.phase = 'showdown';
      this.showdown();
      return;
    }
    
    // 检查是否所有未弃牌的玩家都已经完成行动
    const maxBet = Math.max(...this.players.map(p => p.currentBet));
    
    // 计算未全押玩家是否都已经跟注到当前最大下注
    const allActivePlayersCalled = activePlayers.length === 0 || activePlayers.every(p => p.currentBet === maxBet);
    
    // 多人对局：如果所有未全押玩家都已经跟注到最大下注，进入下一阶段
    // 注意：全押玩家不需要继续行动
    if (this.players.length > 2 && allActivePlayersCalled) {
      this.nextPhase();
      return;
    }
    
    // 2人对局翻前阶段特殊处理
    if (this.players.length === 2 && this.phase === 'preflop') {
      const sbPlayer = this.players[this.dealerIndex];
      const bbPlayer = this.players[(this.dealerIndex + 1) % 2];
      
      // 小盲和大盲都已行动且下注相等或其中一个all in
      const betsEqualOrAllIn = (sbPlayer.currentBet === bbPlayer.currentBet) || 
                               (sbPlayer.allIn && bbPlayer.currentBet === sbPlayer.currentBet) ||
                               (bbPlayer.allIn && sbPlayer.currentBet === bbPlayer.currentBet);
      
      // 只有当当前玩家是最后一个行动者（小盲位）时，才进入下一阶段
      // 这样确保两个玩家都有机会行动
      if (!sbPlayer.folded && !bbPlayer.folded && betsEqualOrAllIn) {
        const lastPlayerIndex = this.dealerIndex; // 小盲是翻前阶段的最后行动者
        if (this.currentPlayerIndex === lastPlayerIndex) {
          this.nextPhase();
          return;
        }
      }
    }
    
    // 对于其他阶段，检查是否完成了一轮行动
    // 在翻牌、转牌、河牌阶段，如果两个玩家都过牌（下注为0且相等）或有玩家all in，则进入下一阶段
    if (this.phase !== 'preflop' && this.players.length === 2) {
      const p1 = this.players[0];
      const p2 = this.players[1];
      
      // 检查两个玩家是否都未弃牌且下注相等或其中一个all in
      const betsEqualOrAllIn = (p1.currentBet === p2.currentBet) || 
                               (p1.allIn && p2.currentBet === p1.currentBet) ||
                               (p2.allIn && p1.currentBet === p2.currentBet);
      
      if (!p1.folded && !p2.folded && betsEqualOrAllIn) {
        // 如果当前玩家是最后一个行动的玩家，进入下一阶段
        // 在2人对局的翻牌、转牌、河牌阶段，小盲（按钮位）是最后行动者
        const lastPlayerIndex = this.dealerIndex; // 小盲是最后行动者
        
        if (this.currentPlayerIndex === lastPlayerIndex) {
          this.nextPhase();
          return;
        }
      }
    }
    
    // 寻找下一个活跃玩家
    let nextIndex = (this.currentPlayerIndex + 1) % this.players.length;
    let foundNext = false;
    let rounds = 0;
    
    while (rounds < this.players.length) {
      const player = this.players[nextIndex];
      if (!player.folded && !player.allIn) {
        this.currentPlayerIndex = nextIndex;
        foundNext = true;
        break;
      }
      nextIndex = (nextIndex + 1) % this.players.length;
      rounds++;
    }
    
    // 如果没有找到下一个活跃玩家，进入下一阶段
    if (!foundNext) {
      this.nextPhase();
    }
  }

  nextPhase() {
    this.currentBet = 0;
    this.players.forEach(p => p.currentBet = 0);
    
    switch (this.phase) {
      case 'preflop':
        this.phase = 'flop';
        this.dealCommunityCards(3);
        break;
      case 'flop':
        this.phase = 'turn';
        this.dealCommunityCards(1);
        break;
      case 'turn':
        this.phase = 'river';
        this.dealCommunityCards(1);
        break;
      case 'river':
        this.phase = 'showdown';
        this.showdown();
        return;
    }
    
    // 新的阶段从按钮位的下一个玩家开始行动
    this.currentPlayerIndex = (this.dealerIndex + 1) % this.players.length;
    
    // 找到第一个活跃玩家（未弃牌且未全下）
    let rounds = 0;
    while (rounds < this.players.length) {
      const player = this.players[this.currentPlayerIndex];
      if (!player.folded && !player.allIn) {
        return;
      }
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
      rounds++;
    }
    
    // 如果没有活跃玩家，检查是否需要进入摊牌
    const activePlayers = this.players.filter(p => !p.folded);
    if (activePlayers.length <= 1) {
      this.phase = 'showdown';
      this.showdown();
    }
  }

  dealCommunityCards(count) {
    for (let i = 0; i < count; i++) {
      this.communityCards.push(this.deck.deal());
    }
  }

  showdown() {
    const activePlayers = this.players.filter(p => !p.folded);
    const allPlayersHands = [];

    // 评估所有玩家的手牌，包括已弃牌的
    this.players.forEach(player => {
      const allCards = [...player.hand, ...this.communityCards];
      const result = HandEvaluator.evaluate(allCards);
      allPlayersHands.push({
        player: player,
        hand: player.hand,
        bestHand: result.cards,
        handRank: result.rank,
        kickers: result.kickers,
        handName: HandEvaluator.getHandName(result.rank),
        folded: player.folded
      });
    });

    // 找出最佳牌型的玩家
    let bestResult = null;
    let winningPlayers = [];

    allPlayersHands.forEach(playerHand => {
      const currentResult = { rank: playerHand.handRank, kickers: playerHand.kickers };
      if (!bestResult) {
        // 第一个玩家
        bestResult = currentResult;
        winningPlayers = [playerHand];
      } else {
        const comparison = HandEvaluator.compareResults(currentResult, bestResult);
        if (comparison > 0) {
          // 当前玩家更好
          bestResult = currentResult;
          winningPlayers = [playerHand];
        } else if (comparison === 0) {
          // 相同牌型，加入获胜列表
          winningPlayers.push(playerHand);
        }
      }
    });

    const winner = winningPlayers.length === 1 ? winningPlayers[0].player : null;
    const bestHand = winningPlayers.length > 0 ? winningPlayers[0].bestHand : null;

    // 分配底池
    if (winningPlayers.length > 0) {
      const potPerWinner = Math.floor(this.pot / winningPlayers.length);
      const remainder = this.pot % winningPlayers.length;
      
      winningPlayers.forEach((winningHand, index) => {
        winningHand.player.chips += potPerWinner;
        // 处理余数，按座位顺序分配
        if (index < remainder) {
          winningHand.player.chips += 1;
        }
      });
    }

    // 检查玩家筹码，如果为0则标记为outOfGame
    this.players.forEach(player => {
      if (player.chips <= 0) {
        player.outOfGame = true;
      }
    });
    
    // 获取未被淘汰的玩家
    const remainingPlayers = this.players.filter(p => !p.outOfGame);
    
    // 如果只剩一个未被淘汰的玩家，标记为最终获胜者
    let isFinalWinner = false;
    if (remainingPlayers.length === 1) {
      isFinalWinner = true;
      winner = remainingPlayers[0];
    }
    
    this.dealerIndex = (this.dealerIndex + 1) % this.players.length;
    return { winner, bestHand, allPlayersHands, winningPlayers: winningPlayers.map(h => h.player), isFinalWinner };
  }

  getGameState() {
    const dealerIndex = this.dealerIndex;
    let smallBlindIndex, bigBlindIndex;
    
    if (this.players.length === 2) {
      // 2人游戏：按钮位是小盲，另一个是大盲
      smallBlindIndex = dealerIndex;
      bigBlindIndex = (dealerIndex + 1) % this.players.length;
    } else {
      // 多人游戏：小盲注是按钮位的下一家，大盲注是小盲注的下一家
      smallBlindIndex = (dealerIndex + 1) % this.players.length;
      bigBlindIndex = (dealerIndex + 2) % this.players.length;
    }
    
    return {
      players: this.players.map((p, index) => ({
        id: p.id,
        name: p.name,
        chips: p.chips,
        currentBet: p.currentBet,
        folded: p.folded,
        allIn: p.allIn,
        outOfGame: p.outOfGame,
        hand: p.hand.map(c => c.toString()),
        isCurrentPlayer: this.players[this.currentPlayerIndex] === p,
        isDealer: index === dealerIndex,
        isSmallBlind: index === smallBlindIndex,
        isBigBlind: index === bigBlindIndex
      })),
      communityCards: this.communityCards.map(c => c.toString()),
      pot: this.pot,
      currentBet: this.currentBet,
      phase: this.phase,
      currentPlayerIndex: this.currentPlayerIndex,
      dealerIndex: dealerIndex,
      smallBlindIndex: smallBlindIndex,
      bigBlindIndex: bigBlindIndex
    };
  }
}

module.exports = { TexasHoldem, Player, Card, Deck, HandEvaluator };
