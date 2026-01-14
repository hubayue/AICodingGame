/**
 * Player 类单元测试
 * 测试玩家初始化、移动和边界限制
 */

import { Player } from './Player.js';
import { GameConfig } from '../config.js';

/**
 * 简单的测试框架
 */
class TestRunner {
  constructor() {
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
  }
  
  test(name, fn) {
    this.tests.push({ name, fn });
  }
  
  async run() {
    console.log('=== 开始运行 Player 单元测试 ===\n');
    
    for (const test of this.tests) {
      try {
        await test.fn();
        this.passed++;
        console.log(`✓ ${test.name}`);
      } catch (error) {
        this.failed++;
        console.error(`✗ ${test.name}`);
        console.error(`  错误: ${error.message}`);
      }
    }
    
    console.log(`\n=== 测试完成 ===`);
    console.log(`通过: ${this.passed}, 失败: ${this.failed}`);
    
    return this.failed === 0;
  }
}

/**
 * 断言函数
 */
function assert(condition, message) {
  if (!condition) {
    throw new Error(message || '断言失败');
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(message || `期望 ${expected}，实际 ${actual}`);
  }
}

function assertInRange(value, min, max, message) {
  if (value < min || value > max) {
    throw new Error(message || `期望值在 ${min} 到 ${max} 之间，实际 ${value}`);
  }
}

/**
 * 创建模拟的 Phaser 场景
 */
function createMockScene() {
  const mockSprite = {
    x: 0,
    y: 0,
    body: {
      velocity: { x: 0, y: 0 },
      setVelocity(vx, vy) {
        this.velocity.x = vx;
        this.velocity.y = vy;
      },
      setCollideWorldBounds(value) {
        this.collideWorldBounds = value;
      },
      setCircle(radius) {
        this.circleRadius = radius;
      },
      collideWorldBounds: false,
      circleRadius: 0
    },
    destroy() {
      this.destroyed = true;
    },
    destroyed: false
  };
  
  const mockIndicator = {
    x: 0,
    y: 0,
    rotation: 0,
    setRotation(angle) {
      this.rotation = angle;
      return this;
    },
    setPosition(x, y) {
      this.x = x;
      this.y = y;
      return this;
    },
    destroy() {
      this.destroyed = true;
    },
    destroyed: false
  };
  
  return {
    add: {
      circle(x, y, radius, color) {
        mockSprite.x = x;
        mockSprite.y = y;
        return mockSprite;
      },
      triangle(x, y, x1, y1, x2, y2, x3, y3, color) {
        mockIndicator.x = x;
        mockIndicator.y = y;
        return mockIndicator;
      }
    },
    physics: {
      add: {
        existing(sprite) {
          return sprite;
        }
      }
    }
  };
}

/**
 * 创建模拟的输入对象
 */
function createMockInput(up = false, down = false, left = false, right = false) {
  return {
    up: { isDown: up },
    down: { isDown: down },
    left: { isDown: left },
    right: { isDown: right }
  };
}

function createMockPointer(x, y) {
  return {
    worldX: x,
    worldY: y
  };
}

/**
 * 运行测试
 */
export async function runPlayerTests() {
  const runner = new TestRunner();
  
  // 测试 1: 玩家初始化状态
  runner.test('玩家应该正确初始化', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    
    assertEqual(player.health, GameConfig.PLAYER.MAX_HEALTH, '初始生命值应该等于最大生命值');
    assertEqual(player.maxHealth, GameConfig.PLAYER.MAX_HEALTH, '最大生命值应该正确设置');
    assertEqual(player.isInvincible, false, '初始状态不应该无敌');
    assertEqual(player.lastFireTime, 0, '上次发射时间应该为 0');
    assert(player.sprite, '应该创建精灵对象');
    assert(player.directionIndicator, '应该创建方向指示器');
  });
  
  // 测试 2: 玩家边界限制设置
  runner.test('玩家应该设置边界限制', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    
    assertEqual(player.sprite.body.collideWorldBounds, true, '应该启用世界边界碰撞');
    assertEqual(player.sprite.body.circleRadius, GameConfig.PLAYER.RADIUS, '应该设置圆形碰撞体');
  });
  
  // 测试 3: 向右移动
  runner.test('玩家应该能向右移动', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    const cursors = createMockInput(false, false, false, true);
    const wasd = createMockInput(false, false, false, false);
    const pointer = createMockPointer(500, 300);
    
    player.update(0, cursors, wasd, pointer);
    
    assertEqual(player.sprite.body.velocity.x, GameConfig.PLAYER.SPEED, '向右移动速度应该正确');
    assertEqual(player.sprite.body.velocity.y, 0, 'Y 方向速度应该为 0');
  });
  
  // 测试 4: 向上移动
  runner.test('玩家应该能向上移动', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    const cursors = createMockInput(true, false, false, false);
    const wasd = createMockInput(false, false, false, false);
    const pointer = createMockPointer(400, 200);
    
    player.update(0, cursors, wasd, pointer);
    
    assertEqual(player.sprite.body.velocity.x, 0, 'X 方向速度应该为 0');
    assertEqual(player.sprite.body.velocity.y, -GameConfig.PLAYER.SPEED, '向上移动速度应该正确');
  });
  
  // 测试 5: WASD 键移动
  runner.test('玩家应该能使用 WASD 键移动', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    const cursors = createMockInput(false, false, false, false);
    const wasd = createMockInput(false, false, true, false); // A 键（左）
    const pointer = createMockPointer(300, 300);
    
    player.update(0, cursors, wasd, pointer);
    
    assertEqual(player.sprite.body.velocity.x, -GameConfig.PLAYER.SPEED, '使用 A 键应该向左移动');
    assertEqual(player.sprite.body.velocity.y, 0, 'Y 方向速度应该为 0');
  });
  
  // 测试 6: 对角线移动（向量归一化）
  runner.test('玩家对角线移动应该归一化速度', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    const cursors = createMockInput(true, false, false, true); // 右上
    const wasd = createMockInput(false, false, false, false);
    const pointer = createMockPointer(500, 200);
    
    player.update(0, cursors, wasd, pointer);
    
    // 对角线移动时，速度应该被归一化
    const expectedSpeed = GameConfig.PLAYER.SPEED / Math.sqrt(2);
    const actualSpeed = Math.sqrt(
      player.sprite.body.velocity.x ** 2 + 
      player.sprite.body.velocity.y ** 2
    );
    
    // 允许小的浮点误差
    assertInRange(actualSpeed, expectedSpeed - 1, expectedSpeed + 1, '对角线移动速度应该归一化');
  });
  
  // 测试 7: 静止状态
  runner.test('玩家没有输入时应该静止', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    const cursors = createMockInput(false, false, false, false);
    const wasd = createMockInput(false, false, false, false);
    const pointer = createMockPointer(400, 300);
    
    player.update(0, cursors, wasd, pointer);
    
    assertEqual(player.sprite.body.velocity.x, 0, 'X 方向速度应该为 0');
    assertEqual(player.sprite.body.velocity.y, 0, 'Y 方向速度应该为 0');
  });
  
  // 测试 8: 朝向鼠标
  runner.test('玩家方向指示器应该朝向鼠标', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    const cursors = createMockInput(false, false, false, false);
    const wasd = createMockInput(false, false, false, false);
    const pointer = createMockPointer(500, 300); // 鼠标在右侧
    
    player.update(0, cursors, wasd, pointer);
    
    // 方向指示器应该旋转
    assert(player.directionIndicator.rotation !== 0, '方向指示器应该旋转');
    assertEqual(player.directionIndicator.x, 400, '方向指示器 X 位置应该跟随玩家');
    assertEqual(player.directionIndicator.y, 300, '方向指示器 Y 位置应该跟随玩家');
  });
  
  // 测试 9: 死亡判定
  runner.test('玩家生命值为 0 时应该判定为死亡', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    
    player.health = 0;
    assert(player.isDead(), '生命值为 0 时应该死亡');
    
    player.health = -10;
    assert(player.isDead(), '生命值为负时应该死亡');
    
    player.health = 1;
    assert(!player.isDead(), '生命值大于 0 时不应该死亡');
  });
  
  // 测试 10: 销毁
  runner.test('玩家销毁时应该清理所有对象', () => {
    const scene = createMockScene();
    const player = new Player(scene, 400, 300);
    
    player.destroy();
    
    assert(player.sprite.destroyed, '精灵应该被销毁');
    assert(player.directionIndicator.destroyed, '方向指示器应该被销毁');
  });
  
  return await runner.run();
}

// 如果直接运行此文件，执行测试
if (typeof window !== 'undefined') {
  window.runPlayerTests = runPlayerTests;
}

