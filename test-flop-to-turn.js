// 专门测试翻牌阶段过牌后进入转牌
const { TexasHoldem, Player } = require('./game');

console.log('=== 测试翻牌阶段过牌后进入转牌 ===\n');

// 创建2人游戏
const game = new TexasHoldem();
const player1 = new Player('p1', 'Player 1', 1000);
const player2 = new Player('p2', 'Player 2', 1000);

game.addPlayer(player1);
game.addPlayer(player2);

// 开始游戏
console.log('1. 开始游戏 - 翻前阶段');
game.startGame();
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);

// 小盲跟注
console.log('\n2. 小盲跟注');
game.playerAction('call');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);

// 大盲过牌 - 进入翻牌
console.log('\n3. 大盲过牌 - 进入翻牌');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);
console.log(`   公共牌数量: ${game.communityCards.length} (预期: 3)`);

// 翻牌阶段 - 玩家1过牌
console.log('\n4. 翻牌阶段 - 玩家1过牌');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);

// 翻牌阶段 - 玩家2过牌 - 应该进入转牌
console.log('\n5. 翻牌阶段 - 玩家2过牌 - 应该进入转牌');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase} (预期: turn)`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);
console.log(`   公共牌数量: ${game.communityCards.length} (预期: 4)`);

console.log('\n=== 测试完成 ===');
