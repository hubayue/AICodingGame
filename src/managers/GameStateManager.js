/**
 * GameStateManager 类
 * 管理游戏的全局状态，包括击杀数、游戏时间、游戏结束状态等
 */

export class GameStateManager {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   */
  constructor(scene) {
    this.scene = scene;
    this.reset();
  }
  
  /**
   * 重置游戏状态
   * 用于游戏开始或重启时初始化所有状态
   */
  reset() {
    // 游戏是否结束
    this.isGameOver = false;
    
    // 击杀数量
    this.kills = 0;
    
    // 游戏开始时间（使用 scene.time.now 获取 Phaser 时间）
    this.startTime = this.scene.time.now;
  }
  
  /**
   * 增加击杀数
   */
  addKill() {
    this.kills++;
  }
  
  /**
   * 获取已经过的游戏时间（毫秒）
   * @returns {number} 游戏已进行的时间（毫秒）
   */
  getElapsedTime() {
    return this.scene.time.now - this.startTime;
  }
  
  /**
   * 触发游戏结束
   */
  triggerGameOver() {
    this.isGameOver = true;
  }
  
  /**
   * 检查游戏是否结束
   * @returns {boolean} 游戏是否结束
   */
  isGameEnded() {
    return this.isGameOver;
  }
  
  /**
   * 获取当前击杀数
   * @returns {number} 击杀数量
   */
  getKills() {
    return this.kills;
  }
}
