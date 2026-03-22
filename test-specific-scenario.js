// 测试具体的德州扑克场景
const { HandEvaluator } = require('./game');

// 创建测试卡片
function createCard(value, suit) {
  return { value, suit, toString: () => `${value === 14 ? 'A' : value === 13 ? 'K' : value === 12 ? 'Q' : value === 11 ? 'J' : value}${suit}` };
}

console.log('=== 测试具体的德州扑克场景 ===\n');
console.log('公共牌: 黑桃9 (9♠), 方片5 (5♦), 梅花6 (6♣), 方片7 (7♦), 黑桃7 (7♠)');
console.log('玩家A手牌: 黑桃K (K♠), 方片9 (9♦)');
console.log('玩家B手牌: 梅花5 (5♣), 红桃8 (8♥)');
console.log('实际结果: 玩家B赢（因为顺子 > 两对）\n');

// 创建公共牌
const communityCards = [
  createCard(9, '♠'), // 黑桃9
  createCard(5, '♦'), // 方片5
  createCard(6, '♣'), // 梅花6
  createCard(7, '♦'), // 方片7
  createCard(7, '♠')  // 黑桃7
];

// 创建玩家A的手牌
const playerACards = [
  createCard(13, '♠'), // 黑桃K
  createCard(9, '♦'),  // 方片9
  ...communityCards
];

// 创建玩家B的手牌
const playerBCards = [
  createCard(5, '♣'),  // 梅花5
  createCard(8, '♥'),  // 红桃8
  ...communityCards
];

// 评估两位玩家的最佳牌型
const playerAResult = HandEvaluator.evaluate(playerACards);
const playerBResult = HandEvaluator.evaluate(playerBCards);

// 打印评估结果
console.log('玩家A的最佳牌型:');
console.log(`   牌型: ${HandEvaluator.getHandName(playerAResult.rank)}`);
console.log(`   组成: ${playerAResult.cards.map(c => c.toString()).join(', ')}`);
console.log(`   牌型等级: ${playerAResult.rank}`);
console.log(`   Kickers: ${playerAResult.kickers}`);

console.log('\n玩家B的最佳牌型:');
console.log(`   牌型: ${HandEvaluator.getHandName(playerBResult.rank)}`);
console.log(`   组成: ${playerBResult.cards.map(c => c.toString()).join(', ')}`);
console.log(`   牌型等级: ${playerBResult.rank}`);
console.log(`   Kickers: ${playerBResult.kickers}`);

// 比较两位玩家的牌型
const comparison = HandEvaluator.compareResults(playerAResult, playerBResult);
console.log('\n比较结果:');
if (comparison > 0) {
  console.log('   玩家A赢了！');
} else if (comparison < 0) {
  console.log('   玩家B赢了！');
} else {
  console.log('   平局！');
}

// 验证是否符合预期（修正后的预期）
if (comparison < 0) {
  console.log('\n✅ 结果正确: 玩家B赢了');
} else {
  console.log('\n❌ 结果错误: 应该是玩家B赢了');
}

console.log('\n=== 分析两位玩家的牌型 ===');
console.log('玩家A的所有7张牌:', playerACards.map(c => c.toString()).join(', '));
console.log('玩家B的所有7张牌:', playerBCards.map(c => c.toString()).join(', '));

// 正确分析两位玩家的牌型
console.log('\n正确分析:');
console.log('玩家A可以组成的最佳牌型: 两对 (9和7) + K作为kicker');
console.log('   牌型等级: 2');
console.log('玩家B可以组成的最佳牌型: 顺子 (5-6-7-8-9)');
console.log('   牌型等级: 4');
console.log('牌型等级比较: 顺子 (4) > 两对 (2)，所以玩家B赢');
console.log('\n修正：之前的预期结果是错误的，玩家B确实应该赢，因为他可以组成顺子！');
