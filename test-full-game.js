// 完整测试游戏流程和阶段转换
const { TexasHoldem, Player } = require('./game');

console.log('=== 完整测试游戏流程和阶段转换 ===\n');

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

// 大盲过牌
console.log('\n3. 大盲过牌 - 进入翻牌阶段');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);

// 翻牌阶段 - 两个玩家都过牌
console.log('\n4. 翻牌阶段 - 玩家1过牌');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);

console.log('\n5. 翻牌阶段 - 玩家2过牌 - 进入转牌阶段');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);

// 转牌阶段 - 两个玩家都过牌
console.log('\n6. 转牌阶段 - 玩家1过牌');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);

console.log('\n7. 转牌阶段 - 玩家2过牌 - 进入河牌阶段');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);

// 河牌阶段 - 两个玩家都过牌
console.log('\n8. 河牌阶段 - 玩家1过牌');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   当前玩家: Player ${game.currentPlayerIndex + 1}`);

console.log('\n9. 河牌阶段 - 玩家2过牌 - 进入摊牌阶段');
game.playerAction('check');
console.log(`   当前阶段: ${game.phase}`);
console.log(`   公共牌: ${game.communityCards.map(c => c.toString()).join(', ')}`);

console.log('\n=== 完整游戏流程测试完成 ===');
