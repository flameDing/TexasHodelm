// 测试从7张牌中选择最佳5张
const { HandEvaluator } = require('./game');

// 创建测试卡片
function createCard(value, suit) {
  return { value, suit, toString: () => `${value === 14 ? 'A' : value}${suit}` };
}

console.log('=== 测试从7张牌中选择最佳5张 ===\n');

// 测试1: 从7张牌中选择最佳牌型 - 顺子 vs 一对
console.log('1. 测试从7张牌中选择最佳牌型 - 顺子 vs 一对');
const cards1 = [
  createCard(10, '♠'), createCard(9, '♦'), createCard(8, '♥'), createCard(7, '♣'), createCard(6, '♠'), // 顺子
  createCard(9, '♠'), createCard(2, '♦') // 一对9
];

const result1 = HandEvaluator.evaluate(cards1);
console.log(`   所有卡片: ${cards1.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result1.rank)} - ${result1.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result1.kickers}`);

// 测试2: 从7张牌中选择最佳牌型 - 同花 vs 三条
console.log('\n2. 测试从7张牌中选择最佳牌型 - 同花 vs 三条');
const cards2 = [
  createCard(14, '♠'), createCard(12, '♠'), createCard(8, '♠'), createCard(6, '♠'), createCard(3, '♠'), // 同花
  createCard(9, '♦'), createCard(9, '♥'), createCard(9, '♣') // 三条9
];

const result2 = HandEvaluator.evaluate(cards2);
console.log(`   所有卡片: ${cards2.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result2.rank)} - ${result2.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result2.kickers}`);

// 测试3: 从7张牌中选择最佳牌型 - 四条 vs 葫芦
console.log('\n3. 测试从7张牌中选择最佳牌型 - 四条 vs 葫芦');
const cards3 = [
  createCard(7, '♠'), createCard(7, '♦'), createCard(7, '♥'), createCard(7, '♣'), // 四条7
  createCard(9, '♠'), createCard(9, '♦'), createCard(14, '♣') // 葫芦（三条7 + 一对9）
];

const result3 = HandEvaluator.evaluate(cards3);
console.log(`   所有卡片: ${cards3.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result3.rank)} - ${result3.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result3.kickers}`);

// 测试4: 从7张牌中选择最佳牌型 - 同花顺 vs 其他
console.log('\n4. 测试从7张牌中选择最佳牌型 - 同花顺 vs 其他');
const cards4 = [
  createCard(10, '♠'), createCard(9, '♠'), createCard(8, '♠'), createCard(7, '♠'), createCard(6, '♠'), // 同花顺
  createCard(14, '♦'), createCard(13, '♣') // 高牌
];

const result4 = HandEvaluator.evaluate(cards4);
console.log(`   所有卡片: ${cards4.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result4.rank)} - ${result4.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result4.kickers}`);

// 测试5: 从7张牌中选择最佳牌型 - 两对 vs 一对
console.log('\n5. 测试从7张牌中选择最佳牌型 - 两对 vs 一对');
const cards5 = [
  createCard(14, '♠'), createCard(14, '♦'), createCard(9, '♥'), createCard(9, '♣'), // 两对
  createCard(8, '♠'), createCard(6, '♦'), createCard(3, '♣') // 高牌
];

const result5 = HandEvaluator.evaluate(cards5);
console.log(`   所有卡片: ${cards5.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result5.rank)} - ${result5.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result5.kickers}`);

// 测试6: 从7张牌中选择最佳牌型 - A-2-3-4-5顺子
console.log('\n6. 测试从7张牌中选择最佳牌型 - A-2-3-4-5顺子');
const cards6 = [
  createCard(14, '♠'), createCard(2, '♦'), createCard(3, '♥'), createCard(4, '♣'), createCard(5, '♠'), // A-2-3-4-5顺子
  createCard(9, '♦'), createCard(8, '♣') // 高牌
];

const result6 = HandEvaluator.evaluate(cards6);
console.log(`   所有卡片: ${cards6.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result6.rank)} - ${result6.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result6.kickers}`);

// 测试7: 从7张牌中选择最佳牌型 - 皇家同花顺
console.log('\n7. 测试从7张牌中选择最佳牌型 - 皇家同花顺');
const cards7 = [
  createCard(14, '♠'), createCard(13, '♠'), createCard(12, '♠'), createCard(11, '♠'), createCard(10, '♠'), // 皇家同花顺
  createCard(9, '♦'), createCard(8, '♣') // 高牌
];

const result7 = HandEvaluator.evaluate(cards7);
console.log(`   所有卡片: ${cards7.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result7.rank)} - ${result7.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result7.kickers}`);

// 测试8: 从7张牌中选择最佳牌型 - 多个潜在牌型
console.log('\n8. 测试从7张牌中选择最佳牌型 - 多个潜在牌型');
const cards8 = [
  createCard(14, '♠'), createCard(14, '♦'), // 一对A
  createCard(9, '♠'), createCard(9, '♦'), // 一对9
  createCard(8, '♠'), createCard(8, '♦'), // 一对8
  createCard(10, '♠') // 高牌
];

const result8 = HandEvaluator.evaluate(cards8);
console.log(`   所有卡片: ${cards8.map(c => c.toString()).join(', ')}`);
console.log(`   最佳牌型: ${HandEvaluator.getHandName(result8.rank)} - ${result8.cards.map(c => c.toString()).join(', ')}`);
console.log(`   Kickers: ${result8.kickers}`);

console.log('\n=== 所有测试完成 ===');
