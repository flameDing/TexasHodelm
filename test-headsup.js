// 测试2人对局（Heads-Up）翻前特殊规则
const { TexasHoldem, Player } = require('./game');

console.log('=== 测试2人对局翻前特殊规则 ===\n');

// 创建2人游戏
const game = new TexasHoldem();
const player1 = new Player('p1', 'Player 1', 1000);
const player2 = new Player('p2', 'Player 2', 1000);

game.addPlayer(player1);
game.addPlayer(player2);

// 开始游戏
game.startGame();

console.log('游戏阶段:', game.phase);
console.log('玩家数:', game.players.length);
console.log('当前玩家索引:', game.currentPlayerIndex);
console.log('小盲玩家:', game.players[game.dealerIndex].name, '(索引', game.dealerIndex, ')');
console.log('大盲玩家:', game.players[(game.dealerIndex + 1) % 2].name, '(索引', (game.dealerIndex + 1) % 2, ')');
console.log('当前下注:', game.currentBet);
console.log('当前玩家已下注:', game.players[game.currentPlayerIndex].currentBet);

// 测试1: 小盲尝试过牌（应该失败）
console.log('\n1. 测试小盲尝试过牌:');
const result1 = game.playerAction('check');
console.log(`   小盲尝试过牌结果: ${result1 ? '成功' : '失败'} (预期: 失败)`);

// 测试2: 小盲正常跟注
game.currentPlayerIndex = game.dealerIndex; // 重置当前玩家为小盲
console.log('\n2. 测试小盲正常跟注:');
const result2 = game.playerAction('call');
console.log(`   小盲跟注结果: ${result2 ? '成功' : '失败'} (预期: 成功)`);
console.log(`   底池: ${game.pot}`);
console.log(`   当前玩家索引: ${game.currentPlayerIndex} (预期: 大盲索引)`);

// 测试3: 大盲在小盲跟注后可以过牌
console.log('\n3. 测试大盲在小盲跟注后过牌:');
const result3 = game.playerAction('check');
console.log(`   大盲过牌结果: ${result3 ? '成功' : '失败'} (预期: 成功)`);
console.log(`   游戏阶段: ${game.phase} (预期: flop)`);

// 重置游戏测试其他情况
console.log('\n=== 重置游戏测试其他情况 ===');
game.startGame();

// 测试4: 小盲正常加注
game.currentPlayerIndex = game.dealerIndex; // 重置当前玩家为小盲
console.log('\n4. 测试小盲正常加注:');
const result4 = game.playerAction('raise', 100);
console.log(`   小盲加注结果: ${result4 ? '成功' : '失败'} (预期: 成功)`);
console.log(`   底池: ${game.pot}`);
console.log(`   当前下注: ${game.currentBet}`);
console.log(`   当前玩家索引: ${game.currentPlayerIndex} (预期: 大盲索引)`);

// 测试5: 小盲弃牌
game.startGame();
game.currentPlayerIndex = game.dealerIndex; // 重置当前玩家为小盲
console.log('\n5. 测试小盲弃牌:');
const result5 = game.playerAction('fold');
console.log(`   小盲弃牌结果: ${result5 ? '成功' : '失败'} (预期: 成功)`);
console.log(`   游戏阶段: ${game.phase} (预期: showdown)`);

console.log('\n=== 所有测试完成 ===');
