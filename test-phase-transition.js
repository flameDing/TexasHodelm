// 详细测试游戏阶段切换
const { TexasHoldem, Player } = require('./game');

console.log('=== 详细测试游戏阶段切换 ===\n');

// 创建2人游戏
const game = new TexasHoldem();
const player1 = new Player('p1', 'Player 1', 1000);
const player2 = new Player('p2', 'Player 2', 1000);

game.addPlayer(player1);
game.addPlayer(player2);

// 开始游戏
console.log('开始游戏:');
game.startGame();
console.log(`   初始阶段: ${game.phase}`);
console.log(`   当前玩家索引: ${game.currentPlayerIndex}`);
console.log(`   小盲玩家: ${game.players[game.dealerIndex].name}`);
console.log(`   大盲玩家: ${game.players[(game.dealerIndex + 1) % 2].name}`);
console.log(`   底池: ${game.pot}`);
console.log(`   当前下注: ${game.currentBet}`);
console.log(`   小盲已下注: ${game.players[game.dealerIndex].currentBet}`);
console.log(`   大盲已下注: ${game.players[(game.dealerIndex + 1) % 2].currentBet}`);

// 小盲跟注
console.log('\n1. 小盲跟注:');
const result1 = game.playerAction('call');
console.log(`   结果: ${result1 ? '成功' : '失败'}`);
console.log(`   阶段: ${game.phase}`);
console.log(`   当前玩家索引: ${game.currentPlayerIndex}`);
console.log(`   底池: ${game.pot}`);
console.log(`   当前下注: ${game.currentBet}`);
console.log(`   小盲已下注: ${game.players[game.dealerIndex].currentBet}`);
console.log(`   大盲已下注: ${game.players[(game.dealerIndex + 1) % 2].currentBet}`);

// 大盲过牌
console.log('\n2. 大盲过牌:');
const result2 = game.playerAction('check');
console.log(`   结果: ${result2 ? '成功' : '失败'}`);
console.log(`   阶段: ${game.phase}`);
console.log(`   当前玩家索引: ${game.currentPlayerIndex}`);
console.log(`   底池: ${game.pot}`);
console.log(`   当前下注: ${game.currentBet}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);

// 两个玩家都过牌
console.log('\n3. 两个玩家都过牌:');
const result3 = game.playerAction('check');
console.log(`   玩家1过牌结果: ${result3 ? '成功' : '失败'}`);
console.log(`   阶段: ${game.phase}`);
console.log(`   当前玩家索引: ${game.currentPlayerIndex}`);

const result4 = game.playerAction('check');
console.log(`   玩家2过牌结果: ${result4 ? '成功' : '失败'}`);
console.log(`   阶段: ${game.phase}`);
console.log(`   当前玩家索引: ${game.currentPlayerIndex}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);

console.log('\n=== 测试完成 ===');
