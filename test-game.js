// 测试游戏逻辑
const { TexasHoldem, Player, Card, Deck, HandEvaluator } = require('./game');

console.log('=== 测试德州扑克游戏逻辑 ===\n');

// 测试1: 手牌评估
console.log('1. 测试手牌评估');
const player1 = new Player('p1', 'Player 1', 1000);
player1.hand = [new Card('♠', 'A'), new Card('♥', 'A')]; // 一对A

const communityCards = [
  new Card('♦', 'K'),
  new Card('♣', 'K'),
  new Card('♠', 'Q'),
  new Card('♥', 'J'),
  new Card('♦', '10')
];

const allCards = [...player1.hand, ...communityCards];
const result = HandEvaluator.evaluate(allCards);
console.log(`   玩家1手牌: ${player1.hand.map(c => c.toString()).join(', ')}`);
console.log(`   公共牌: ${communityCards.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result.rank)}`);
console.log(`   最佳手牌: ${result.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result.kickers.join(', ')}`);

// 测试2: 比较相同牌型
console.log('\n2. 测试相同牌型比较');
const player2 = new Player('p2', 'Player 2', 1000);
player2.hand = [new Card('♠', 'A'), new Card('♦', 'A')]; // 一对A，不同花色

const allCards2 = [...player2.hand, ...communityCards];
const result2 = HandEvaluator.evaluate(allCards2);

console.log(`   玩家1手牌: ${player1.hand.map(c => c.toString()).join(', ')}`);
console.log(`   玩家2手牌: ${player2.hand.map(c => c.toString()).join(', ')}`);
console.log(`   玩家1牌型: ${HandEvaluator.getHandName(result.rank)} (${result.kickers.join(', ')})`);
console.log(`   玩家2牌型: ${HandEvaluator.getHandName(result2.rank)} (${result2.kickers.join(', ')})`);
console.log(`   比较结果: ${HandEvaluator.compareResults(result, result2)}`);

// 测试3: 游戏流程
console.log('\n3. 测试游戏流程');
const game = new TexasHoldem();

// 添加玩家
const p1 = new Player('p1', 'Player 1', 1000);
const p2 = new Player('p2', 'Player 2', 1000);
const p3 = new Player('p3', 'Player 3', 1000);

game.addPlayer(p1);
game.addPlayer(p2);
game.addPlayer(p3);

// 开始游戏
game.startGame();

console.log('   游戏阶段:', game.phase);
console.log('   当前玩家索引:', game.currentPlayerIndex);
console.log('   玩家数:', game.players.length);
console.log('   底池:', game.pot);
console.log('   当前下注:', game.currentBet);

// 测试玩家行动
console.log('\n4. 测试玩家行动');
console.log(`   玩家${game.currentPlayerIndex + 1}行动: call`);
game.playerAction('call');
console.log(`   底池: ${game.pot}, 当前下注: ${game.currentBet}, 当前玩家: ${game.currentPlayerIndex}`);

console.log(`   玩家${game.currentPlayerIndex + 1}行动: raise, 100`);
game.playerAction('raise', 100);
console.log(`   底池: ${game.pot}, 当前下注: ${game.currentBet}, 当前玩家: ${game.currentPlayerIndex}`);

console.log(`   玩家${game.currentPlayerIndex + 1}行动: fold`);
game.playerAction('fold');
console.log(`   底池: ${game.pot}, 当前下注: ${game.currentBet}, 当前玩家: ${game.currentPlayerIndex}`);

console.log('\n=== 测试完成 ===');
