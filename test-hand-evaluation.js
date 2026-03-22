// 测试德州扑克牌型大小比较
const { HandEvaluator } = require('./game');

// 创建测试卡片
function createCard(value, suit) {
  return { value, suit, toString: () => `${value === 14 ? 'A' : value}${suit}` };
}

console.log('=== 测试德州扑克牌型大小比较 ===\n');

// 测试1: 皇家同花顺 vs 同花顺
console.log('1. 皇家同花顺 vs 同花顺');
const royalFlush = [
  createCard(14, '♠'), createCard(13, '♠'), createCard(12, '♠'), createCard(11, '♠'), createCard(10, '♠')
];
const straightFlush = [
  createCard(9, '♠'), createCard(8, '♠'), createCard(7, '♠'), createCard(6, '♠'), createCard(5, '♠')
];

const royalFlushResult = HandEvaluator.evaluateFiveCards(royalFlush);
const straightFlushResult = HandEvaluator.evaluateFiveCards(straightFlush);
console.log(`   皇家同花顺: ${HandEvaluator.getHandName(royalFlushResult.rank)} - ${royalFlushResult.kickers}`);
console.log(`   同花顺: ${HandEvaluator.getHandName(straightFlushResult.rank)} - ${straightFlushResult.kickers}`);
console.log(`   比较结果: ${HandEvaluator.compareResults(royalFlushResult, straightFlushResult) > 0 ? '皇家同花顺 > 同花顺' : '同花顺 > 皇家同花顺'}`);

// 测试2: 普通顺子 vs A-2-3-4-5顺子
console.log('\n2. 普通顺子 vs A-2-3-4-5顺子');
const normalStraight = [
  createCard(10, '♠'), createCard(9, '♦'), createCard(8, '♥'), createCard(7, '♣'), createCard(6, '♠')
];
const aceLowStraight = [
  createCard(5, '♠'), createCard(4, '♦'), createCard(3, '♥'), createCard(2, '♣'), createCard(14, '♠') // A视为1
];

const normalStraightResult = HandEvaluator.evaluateFiveCards(normalStraight);
const aceLowStraightResult = HandEvaluator.evaluateFiveCards(aceLowStraight);
console.log(`   普通顺子 (10-9-8-7-6): ${HandEvaluator.getHandName(normalStraightResult.rank)} - ${normalStraightResult.kickers}`);
console.log(`   A-2-3-4-5顺子: ${HandEvaluator.getHandName(aceLowStraightResult.rank)} - ${aceLowStraightResult.kickers}`);
console.log(`   比较结果: ${HandEvaluator.compareResults(normalStraightResult, aceLowStraightResult) > 0 ? '普通顺子 > A-2-3-4-5顺子' : 'A-2-3-4-5顺子 > 普通顺子'}`);

// 测试3: 四条 vs 葫芦
console.log('\n3. 四条 vs 葫芦');
const fourOfAKind = [
  createCard(9, '♠'), createCard(9, '♦'), createCard(9, '♥'), createCard(9, '♣'), createCard(14, '♠')
];
const fullHouse = [
  createCard(8, '♠'), createCard(8, '♦'), createCard(8, '♥'), createCard(14, '♣'), createCard(14, '♠')
];

const fourOfAKindResult = HandEvaluator.evaluateFiveCards(fourOfAKind);
const fullHouseResult = HandEvaluator.evaluateFiveCards(fullHouse);
console.log(`   四条: ${HandEvaluator.getHandName(fourOfAKindResult.rank)} - ${fourOfAKindResult.kickers}`);
console.log(`   葫芦: ${HandEvaluator.getHandName(fullHouseResult.rank)} - ${fullHouseResult.kickers}`);
console.log(`   比较结果: ${HandEvaluator.compareResults(fourOfAKindResult, fullHouseResult) > 0 ? '四条 > 葫芦' : '葫芦 > 四条'}`);

// 测试4: 同花 vs 顺子
console.log('\n4. 同花 vs 顺子');
const flush = [
  createCard(14, '♠'), createCard(12, '♠'), createCard(8, '♠'), createCard(6, '♠'), createCard(3, '♠')
];
const straight = [
  createCard(10, '♠'), createCard(9, '♦'), createCard(8, '♥'), createCard(7, '♣'), createCard(6, '♠')
];

const flushResult = HandEvaluator.evaluateFiveCards(flush);
const straightResult = HandEvaluator.evaluateFiveCards(straight);
console.log(`   同花: ${HandEvaluator.getHandName(flushResult.rank)} - ${flushResult.kickers}`);
console.log(`   顺子: ${HandEvaluator.getHandName(straightResult.rank)} - ${straightResult.kickers}`);
console.log(`   比较结果: ${HandEvaluator.compareResults(flushResult, straightResult) > 0 ? '同花 > 顺子' : '顺子 > 同花'}`);

// 测试5: 三条 vs 两对
console.log('\n5. 三条 vs 两对');
const threeOfAKind = [
  createCard(9, '♠'), createCard(9, '♦'), createCard(9, '♥'), createCard(14, '♣'), createCard(8, '♠')
];
const twoPairs = [
  createCard(8, '♠'), createCard(8, '♦'), createCard(14, '♥'), createCard(14, '♣'), createCard(3, '♠')
];

const threeOfAKindResult = HandEvaluator.evaluateFiveCards(threeOfAKind);
const twoPairsResult = HandEvaluator.evaluateFiveCards(twoPairs);
console.log(`   三条: ${HandEvaluator.getHandName(threeOfAKindResult.rank)} - ${threeOfAKindResult.kickers}`);
console.log(`   两对: ${HandEvaluator.getHandName(twoPairsResult.rank)} - ${twoPairsResult.kickers}`);
console.log(`   比较结果: ${HandEvaluator.compareResults(threeOfAKindResult, twoPairsResult) > 0 ? '三条 > 两对' : '两对 > 三条'}`);

// 测试6: 一对 vs 高牌
console.log('\n6. 一对 vs 高牌');
const onePair = [
  createCard(9, '♠'), createCard(9, '♦'), createCard(14, '♥'), createCard(8, '♣'), createCard(3, '♠')
];
const highCard = [
  createCard(14, '♠'), createCard(12, '♦'), createCard(10, '♥'), createCard(8, '♣'), createCard(3, '♠')
];

const onePairResult = HandEvaluator.evaluateFiveCards(onePair);
const highCardResult = HandEvaluator.evaluateFiveCards(highCard);
console.log(`   一对: ${HandEvaluator.getHandName(onePairResult.rank)} - ${onePairResult.kickers}`);
console.log(`   高牌: ${HandEvaluator.getHandName(highCardResult.rank)} - ${highCardResult.kickers}`);
console.log(`   比较结果: ${HandEvaluator.compareResults(onePairResult, highCardResult) > 0 ? '一对 > 高牌' : '高牌 > 一对'}`);

// 测试7: 同牌型比较
console.log('\n7. 同牌型比较');
const highStraight = [
  createCard(14, '♠'), createCard(13, '♦'), createCard(12, '♥'), createCard(11, '♣'), createCard(10, '♠') // 最大顺子
];
const mediumStraight = [
  createCard(10, '♠'), createCard(9, '♦'), createCard(8, '♥'), createCard(7, '♣'), createCard(6, '♠')
];

const highStraightResult = HandEvaluator.evaluateFiveCards(highStraight);
const mediumStraightResult = HandEvaluator.evaluateFiveCards(mediumStraight);
console.log(`   最大顺子 (A-K-Q-J-10): ${HandEvaluator.getHandName(highStraightResult.rank)} - ${highStraightResult.kickers}`);
console.log(`   中等顺子 (10-9-8-7-6): ${HandEvaluator.getHandName(mediumStraightResult.rank)} - ${mediumStraightResult.kickers}`);
console.log(`   比较结果: ${HandEvaluator.compareResults(highStraightResult, mediumStraightResult) > 0 ? '最大顺子 > 中等顺子' : '中等顺子 > 最大顺子'}`);

// 测试8: 同花顺特殊情况比较
console.log('\n8. 同花顺特殊情况比较');
const highStraightFlush = [
  createCard(14, '♠'), createCard(13, '♠'), createCard(12, '♠'), createCard(11, '♠'), createCard(10, '♠') // 皇家同花顺
];
const lowStraightFlush = [
  createCard(5, '♠'), createCard(4, '♠'), createCard(3, '♠'), createCard(2, '♠'), createCard(14, '♠') // A-2-3-4-5同花顺
];

const highStraightFlushResult = HandEvaluator.evaluateFiveCards(highStraightFlush);
const lowStraightFlushResult = HandEvaluator.evaluateFiveCards(lowStraightFlush);
console.log(`   皇家同花顺: ${HandEvaluator.getHandName(highStraightFlushResult.rank)} - ${highStraightFlushResult.kickers}`);
console.log(`   A-2-3-4-5同花顺: ${HandEvaluator.getHandName(lowStraightFlushResult.rank)} - ${lowStraightFlushResult.kickers}`);
console.log(`   比较结果: ${HandEvaluator.compareResults(highStraightFlushResult, lowStraightFlushResult) > 0 ? '皇家同花顺 > A-2-3-4-5同花顺' : 'A-2-3-4-5同花顺 > 皇家同花顺'}`);

console.log('\n=== 所有测试完成 ===');
