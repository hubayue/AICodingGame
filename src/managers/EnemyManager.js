/**
 * EnemyManager 类
 * 管理所有敌人的生成、更新和销毁
 * 包括普通怪和精英怪
 */

import { Enemy } from '../entities/Enemy.js';
import { EliteEnemy } from '../entities/EliteEnemy.js';
import { GameConfig } from '../config.js';

export class EnemyManager {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   */
  constructor(scene) {
    this.scene = scene;
    this.enemies = [];
    this.eliteEnemies = []; // 精英怪单独管理
    this.lastSpawnTime = 0;
    this.lastEliteSpawnTime = 0;
    this.currentSpawnInterval = GameConfig.SPAWN.INITIAL_INTERVAL;
    
    // 精英怪生成配置
    this.eliteSpawnInterval = 20000; // 30秒生成一只精英怪
    this.maxEliteCount = 3; // 最多同时存在3只精英怪
  }
  
  /**
   * 更新所有敌人
   * @param {number} time - 当前游戏时间
   * @param {number} playerX - 玩家 X 坐标
   * @param {number} playerY - 玩家 Y 坐标
   */
  update(time, playerX, playerY) {
    // 更新生成间隔（基于游戏时间）
    this.updateSpawnInterval(time);
    
    // 生成普通敌人
    if (time - this.lastSpawnTime > this.currentSpawnInterval) {
      if (this.enemies.length < GameConfig.ENEMY.MAX_COUNT) {
        this.spawnEnemy();
        this.lastSpawnTime = time;
      }
    }
    
    // 生成精英怪（每30秒检查一次）
    if (time - this.lastEliteSpawnTime > this.eliteSpawnInterval) {
      if (this.eliteEnemies.length < this.maxEliteCount) {
        this.spawnEliteEnemy();
        this.lastEliteSpawnTime = time;
      }
    }
    
    // 更新所有普通敌人
    this.enemies.forEach(enemy => enemy.update(playerX, playerY, time));
    
    // 更新所有精英怪
    this.eliteEnemies.forEach(elite => elite.update(playerX, playerY, time));
  }
  
  /**
   * 只更新敌人行为（不生成新敌人，用于波次模式）
   * @param {number} time - 当前游戏时间
   * @param {number} playerX - 玩家 X 坐标
   * @param {number} playerY - 玩家 Y 坐标
   */
  updateEnemyBehavior(time, playerX, playerY) {
    // 只更新敌人行为，不生成新敌人
    this.enemies.forEach(enemy => enemy.update(playerX, playerY, time));
    this.eliteEnemies.forEach(elite => elite.update(playerX, playerY, time));
  }
  
  /**
   * 更新生成间隔
   * @param {number} time - 当前游戏时间
   */
  updateSpawnInterval(time) {
    if (time > GameConfig.SPAWN.TIER_2_TIME) {
      this.currentSpawnInterval = GameConfig.SPAWN.INTERVAL_TIER_2;
    } else if (time > GameConfig.SPAWN.TIER_1_TIME) {
      this.currentSpawnInterval = GameConfig.SPAWN.INTERVAL_TIER_1;
    }
  }
  
  /**
   * 生成新敌人
   */
  spawnEnemy() {
    const position = this.getRandomSpawnPosition();
    const enemy = new Enemy(this.scene, position.x, position.y);
    this.enemies.push(enemy);
    return enemy;
  }
  
  /**
   * 生成普通敌人（WaveManager调用的别名）
   */
  spawnNormalEnemy() {
    return this.spawnEnemy();
  }
  
  /**
   * 生成精英怪
   */
  spawnEliteEnemy() {
    const position = this.getRandomSpawnPosition(true); // 使用精英怪的生成距离
    const elite = new EliteEnemy(this.scene, position.x, position.y);
    this.eliteEnemies.push(elite);
    
    // 播放精英怪出现提示
    this.showEliteSpawnWarning(position.x, position.y);
  }
  
  /**
   * 显示精英怪出现警告
   * @param {number} x - X 坐标
   * @param {number} y - Y 坐标
   */
  showEliteSpawnWarning(x, y) {
    // 创建警告文字
    const warningText = this.scene.add.text(x, y - 80, '⚠ 精英怪出现！', {
      fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ff00ff',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    warningText.setDepth(10000);
    
    // 闪烁并淡出
    this.scene.tweens.add({
      targets: warningText,
      alpha: 0,
      y: y - 120,
      duration: 2000,
      ease: 'Power2',
      onComplete: () => warningText.destroy()
    });
    
    // 创建局部紫色光环特效（替代全屏闪烁）
    const spawnRing = this.scene.add.circle(x, y, 20, 0x9b59b6, 0.6);
    spawnRing.setDepth(y - 1);
    
    this.scene.tweens.add({
      targets: spawnRing,
      scale: 5,
      alpha: 0,
      duration: 500,
      ease: 'Power2',
      onComplete: () => spawnRing.destroy()
    });
    
    // 轻微屏幕震动提示（替代全屏闪烁）
    this.scene.cameras.main.shake(200, 0.003);
  }
  
  /**
   * 获取随机生成位置（屏幕边缘外）
   * @returns {{x: number, y: number}} 生成位置坐标
   */
  getRandomSpawnPosition(isElite = false) {
    const spawnDistance = isElite 
      ? GameConfig.ELITE_ENEMY.SPAWN_DISTANCE 
      : GameConfig.ENEMY.SPAWN_DISTANCE;
    const width = GameConfig.CANVAS_WIDTH;
    const height = GameConfig.CANVAS_HEIGHT;
    
    // 获取摄像机当前位置（用于相对位置计算）
    const camera = this.scene.cameras.main;
    const cameraX = camera.scrollX;
    const cameraY = camera.scrollY;
    
    // 随机选择屏幕的一条边：0=上, 1=右, 2=下, 3=左
    const side = Phaser.Math.Between(0, 3);
    
    let x, y;
    
    switch (side) {
      case 0: // 上边
        x = cameraX + Phaser.Math.Between(0, width);
        y = cameraY - spawnDistance;
        break;
      case 1: // 右边
        x = cameraX + width + spawnDistance;
        y = cameraY + Phaser.Math.Between(0, height);
        break;
      case 2: // 下边
        x = cameraX + Phaser.Math.Between(0, width);
        y = cameraY + height + spawnDistance;
        break;
      case 3: // 左边
        x = cameraX - spawnDistance;
        y = cameraY + Phaser.Math.Between(0, height);
        break;
    }
    
    return { x, y };
  }
  
  /**
   * 移除敌人
   * @param {Enemy} enemy - 要移除的敌人实例
   */
  removeEnemy(enemy) {
    // 检查是否是精英怪
    if (enemy.isElite) {
      const eliteIndex = this.eliteEnemies.indexOf(enemy);
      if (eliteIndex > -1) {
        this.eliteEnemies.splice(eliteIndex, 1);
      }
      return;
    }
    
    // 普通怪
    const index = this.enemies.indexOf(enemy);
    if (index > -1) {
      this.enemies.splice(index, 1);
    }
  }
  
  /**
   * 获取所有敌人（包括精英怪）
   * @returns {(Enemy|EliteEnemy)[]} 敌人数组
   */
  getEnemies() {
    return [...this.enemies, ...this.eliteEnemies];
  }
  
  /**
   * 获取所有精英怪
   * @returns {EliteEnemy[]} 精英怪数组
   */
  getEliteEnemies() {
    return this.eliteEnemies;
  }
}
