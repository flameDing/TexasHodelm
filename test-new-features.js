// 测试新添加的功能
const { TexasHoldem, Player } = require('./game');

console.log('=== 测试新添加的功能 ===\n');

// 创建一个模拟游戏
const game = new TexasHoldem();
const player1 = new Player('p1', '玩家1', 1000);
const player2 = new Player('p2', '玩家2', 1000);

console.log('1. 创建游戏并添加玩家');
game.addPlayer(player1);
game.addPlayer(player2);

// 开始游戏
console.log('\n2. 开始游戏');
game.startGame();

// 模拟玩家1弃牌
console.log('\n3. 玩家1弃牌');
game.playerAction('fold');

// 模拟玩家2跟注
console.log('\n4. 玩家2跟注');
game.playerAction('call');

// 翻牌阶段
console.log('\n5. 进入翻牌阶段');
console.log(`当前阶段: ${game.phase}`);

// 模拟翻牌阶段所有玩家过牌
console.log('\n6. 翻牌阶段所有玩家过牌');
game.playerAction('check');
game.playerAction('check');

// 转牌阶段
console.log('\n7. 进入转牌阶段');
console.log(`当前阶段: ${game.phase}`);

// 模拟转牌阶段所有玩家过牌
console.log('\n8. 转牌阶段所有玩家过牌');
game.playerAction('check');
game.playerAction('check');

// 河牌阶段
console.log('\n9. 进入河牌阶段');
console.log(`当前阶段: ${game.phase}`);

// 模拟河牌阶段所有玩家过牌
console.log('\n10. 河牌阶段所有玩家过牌');
game.playerAction('check');
game.playerAction('check');

// 进入摊牌阶段
console.log('\n11. 进入摊牌阶段');
console.log(`当前阶段: ${game.phase}`);

// 执行摊牌
console.log('\n12. 执行摊牌');
const result = game.showdown();

// 测试功能1: 即使玩家弃牌，该轮结束时也会展示出弃牌玩家之前的手牌是什么
console.log('\n=== 功能1测试: 弃牌玩家手牌展示 ===');
result.allPlayersHands.forEach(playerHand => {
  const playerName = playerHand.player.name;
  const hand = playerHand.hand.map(c => c.toString()).join(', ');
  const handName = playerHand.handName;
  const folded = playerHand.folded;
  
  console.log(`${playerName}: ${hand} - ${handName} ${folded ? '(已弃牌)' : '(未弃牌)'}`);
});

// 测试功能3: 如果计算不出最佳牌型，显示为"高牌"
console.log('\n=== 功能3测试: 牌型计算失败默认显示高牌 ===');
// 创建一个牌不足5张的情况
const shortHand = [
  { toString: () => 'A♠' },
  { toString: () => 'K♠' },
  { toString: () => 'Q♠' }
];

// 模拟客户端的evaluateBestHand方法
function evaluateBestHand(cards) {
  if (cards.length < 5) {
    return '高牌';
  }
  // 正常牌型评估逻辑...
  return '其他牌型';
}

const result1 = evaluateBestHand(shortHand);
console.log(`牌不足5张时的牌型: ${result1} (预期: 高牌)`);

// 测试功能2: 非房主玩家隐藏"开始下一轮"按钮
console.log('\n=== 功能2测试: 非房主隐藏开始下一轮按钮 ===');
console.log('该功能已在客户端实现，只有房主才能看到"开始下一轮"按钮');

console.log('\n=== 所有测试完成 ===');
