// 测试玩家all in功能
const { TexasHoldem, Player } = require('./game');

console.log('=== 测试玩家all in功能 ===\n');

// 测试2人对局中一个玩家all in后另一个玩家的行动
console.log('1. 测试2人对局中一个玩家all in后另一个玩家的行动');

const game1 = new TexasHoldem();
const playerA = new Player('p1', '玩家A', 100);
const playerB = new Player('p2', '玩家B', 1000);

console.log('   添加玩家A(100筹码)和玩家B(1000筹码)');
game1.addPlayer(playerA);
game1.addPlayer(playerB);

// 开始游戏
console.log('   开始游戏');
game1.startGame();

// 玩家A全下
console.log('   玩家A全下100筹码');
const result1 = game1.playerAction('allin');
console.log('   玩家A全下结果:', result1);
console.log('   玩家A筹码:', playerA.chips);
console.log('   玩家A allin:', playerA.allIn);
console.log('   玩家A currentBet:', playerA.currentBet);
console.log('   玩家B currentBet:', playerB.currentBet);
console.log('   当前底池:', game1.pot);
console.log('   当前最大下注:', game1.currentBet);
console.log('   当前阶段:', game1.phase);

// 玩家B跟注
console.log('   玩家B跟注100筹码');
const result2 = game1.playerAction('call');
console.log('   玩家B跟注结果:', result2);
console.log('   玩家B筹码:', playerB.chips);
console.log('   玩家B currentBet:', playerB.currentBet);
console.log('   当前底池:', game1.pot);
console.log('   当前最大下注:', game1.currentBet);
console.log('   当前阶段:', game1.phase);

// 测试3人对局中一个玩家all in后其他玩家的行动
console.log('\n2. 测试3人对局中一个玩家all in后其他玩家的行动');

const game2 = new TexasHoldem();
const playerX = new Player('px', '玩家X', 50);
const playerY = new Player('py', '玩家Y', 100);
const playerZ = new Player('pz', '玩家Z', 200);

console.log('   添加玩家X(50筹码)、玩家Y(100筹码)和玩家Z(200筹码)');
game2.addPlayer(playerX);
game2.addPlayer(playerY);
game2.addPlayer(playerZ);

// 开始游戏
console.log('   开始游戏');
game2.startGame();

// 玩家X全下
console.log('   玩家X全下50筹码');
const result3 = game2.playerAction('allin');
console.log('   玩家X全下结果:', result3);
console.log('   玩家X筹码:', playerX.chips);
console.log('   玩家X allin:', playerX.allIn);
console.log('   玩家X currentBet:', playerX.currentBet);
console.log('   当前底池:', game2.pot);
console.log('   当前最大下注:', game2.currentBet);
console.log('   当前阶段:', game2.phase);

// 玩家Y跟注
console.log('   玩家Y跟注50筹码');
const result4 = game2.playerAction('call');
console.log('   玩家Y跟注结果:', result4);
console.log('   玩家Y筹码:', playerY.chips);
console.log('   玩家Y currentBet:', playerY.currentBet);
console.log('   当前底池:', game2.pot);
console.log('   当前最大下注:', game2.currentBet);
console.log('   当前阶段:', game2.phase);

// 玩家Z跟注
console.log('   玩家Z跟注50筹码');
const result5 = game2.playerAction('call');
console.log('   玩家Z跟注结果:', result5);
console.log('   玩家Z筹码:', playerZ.chips);
console.log('   玩家Z currentBet:', playerZ.currentBet);
console.log('   当前底池:', game2.pot);
console.log('   当前最大下注:', game2.currentBet);
console.log('   当前阶段:', game2.phase);

console.log('\n=== 所有测试完成 ===');
