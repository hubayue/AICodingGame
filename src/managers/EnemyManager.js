/**
 * EnemyManager 类
 * 管理所有敌人的生成、更新和销毁
 */

import { Enemy } from '../entities/Enemy.js';
import { GameConfig } from '../config.js';

export class EnemyManager {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   */
  constructor(scene) {
    this.scene = scene;
    this.enemies = [];
    this.lastSpawnTime = 0;
    this.currentSpawnInterval = GameConfig.SPAWN.INITIAL_INTERVAL;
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
    
    // 生成新敌人
    if (time - this.lastSpawnTime > this.currentSpawnInterval) {
      if (this.enemies.length < GameConfig.ENEMY.MAX_COUNT) {
        this.spawnEnemy();
        this.lastSpawnTime = time;
      }
    }
    
    // 更新所有敌人
    this.enemies.forEach(enemy => enemy.update(playerX, playerY, time));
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
  }
  
  /**
   * 获取随机生成位置（屏幕边缘外）
   * @returns {{x: number, y: number}} 生成位置坐标
   */
  getRandomSpawnPosition() {
    const spawnDistance = GameConfig.ENEMY.SPAWN_DISTANCE;
    const width = GameConfig.CANVAS_WIDTH;
    const height = GameConfig.CANVAS_HEIGHT;
    
    // 随机选择屏幕的一条边：0=上, 1=右, 2=下, 3=左
    const side = Phaser.Math.Between(0, 3);
    
    let x, y;
    
    switch (side) {
      case 0: // 上边
        x = Phaser.Math.Between(0, width);
        y = -spawnDistance;
        break;
      case 1: // 右边
        x = width + spawnDistance;
        y = Phaser.Math.Between(0, height);
        break;
      case 2: // 下边
        x = Phaser.Math.Between(0, width);
        y = height + spawnDistance;
        break;
      case 3: // 左边
        x = -spawnDistance;
        y = Phaser.Math.Between(0, height);
        break;
    }
    
    return { x, y };
  }
  
  /**
   * 移除敌人
   * @param {Enemy} enemy - 要移除的敌人实例
   */
  removeEnemy(enemy) {
    const index = this.enemies.indexOf(enemy);
    if (index > -1) {
      this.enemies.splice(index, 1);
    }
  }
  
  /**
   * 获取所有敌人
   * @returns {Enemy[]} 敌人数组
   */
  getEnemies() {
    return this.enemies;
  }
}
