// 测试玩家淘汰功能
const { TexasHoldem, Player } = require('./game');

console.log('=== 测试玩家淘汰功能 ===\n');

// 测试功能1: 筹码为0的玩家本局结束后不能参与下一局
console.log('1. 测试筹码为0的玩家本局结束后不能参与下一局');

const game1 = new TexasHoldem();
const playerA = new Player('p1', '玩家A', 100);
const playerB = new Player('p2', '玩家B', 100);

console.log('   添加玩家A(100筹码)和玩家B(100筹码)');
game1.addPlayer(playerA);
game1.addPlayer(playerB);

// 开始第一局游戏
console.log('   开始第一局游戏');
game1.startGame();

// 模拟玩家A全下
console.log('   玩家A全下100筹码');
game1.playerAction('bet', 100);

// 模拟玩家B跟注
console.log('   玩家B跟注100筹码');
game1.playerAction('call');

// 模拟游戏进入摊牌阶段
console.log('   进入摊牌阶段');
game1.phase = 'showdown';
const result1 = game1.showdown();

// 检查玩家B是否被淘汰
console.log('   玩家A筹码:', playerA.chips);
console.log('   玩家B筹码:', playerB.chips);
console.log('   玩家B是否被淘汰:', playerB.outOfGame);

// 尝试开始下一局游戏
console.log('   尝试开始下一局游戏');
const startResult = game1.startGame();
console.log('   游戏开始结果:', startResult);

// 测试功能2: 只剩一个玩家时该玩家获得整场胜利
console.log('\n2. 测试只剩一个玩家时该玩家获得整场胜利');

const game2 = new TexasHoldem();
const playerX = new Player('px', '玩家X', 100);
const playerY = new Player('py', '玩家Y', 100);

console.log('   添加玩家X(100筹码)和玩家Y(100筹码)');
game2.addPlayer(playerX);
game2.addPlayer(playerY);

// 标记玩家Y为outOfGame
console.log('   标记玩家Y为已淘汰');
playerY.outOfGame = true;

// 开始游戏
console.log('   开始游戏');
const result2 = game2.startGame();
console.log('   游戏开始结果:', result2);
console.log('   是否为最终获胜者:', result2.isFinalWinner);
console.log('   获胜玩家:', result2.winner.name);

console.log('\n=== 所有测试完成 ===');
