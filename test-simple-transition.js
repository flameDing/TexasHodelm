// 简单测试翻前到翻牌的过渡
const { TexasHoldem, Player } = require('./game');

console.log('=== 简单测试翻前到翻牌的过渡 ===\n');

// 创建2人游戏
const game = new TexasHoldem();
const player1 = new Player('p1', 'Player 1', 1000);
const player2 = new Player('p2', 'Player 2', 1000);

game.addPlayer(player1);
game.addPlayer(player2);

// 开始游戏
console.log('开始游戏 - 翻前阶段');
game.startGame();
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);

// 小盲跟注
console.log('\n1. 小盲跟注');
game.playerAction('call');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);

// 大盲过牌
console.log('\n2. 大盲过牌');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);

console.log('\n=== 测试完成 ===');
