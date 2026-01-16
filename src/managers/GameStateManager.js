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

    // 升级系统
    this.level = 1;
    this.exp = 0;
    this.nextLevelExp = 100;
  }
  
  /**
   * 增加击杀数
   */
  addKill() {
    this.kills++;
  }
  
  addExp(amount) {
      this.exp += amount;
      // Check level up
      if (this.exp >= this.nextLevelExp) {
          this.levelUp();
      }
      // console.log(`Exp: ${this.exp}/${this.nextLevelExp}, Level: ${this.level}`);
  }

  levelUp() {
      this.level++;
      this.exp -= this.nextLevelExp;
      this.nextLevelExp = Math.floor(this.nextLevelExp * 1.5); // Simple curve
      
      // Trigger Level Up Event (Pause Game, Show UI)
      // For now, just log and maybe heal
      console.log("Level Up! Level:", this.level);
      
      // Notify Scene to show Level Up UI
      if (this.scene.handleLevelUp) {
          this.scene.handleLevelUp(this.level);
      }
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
      if (this.isGameOver) return;
      this.isGameOver = true;
      console.log('Game Over triggered.');
  }

  handleGameOver() {
    // This method seems redundant or UI related, keeping it for now but delegating trigger logic.
    this.triggerGameOver();
    
    // 显示游戏结束文本
    const { width, height } = this.scene.scale;
    this.scene.add.text(width / 2, height / 2, 'GAME OVER', {
      fontSize: '64px',
      fill: '#ff0000'
    }).setOrigin(0.5).setDepth(1000);

    this.scene.add.text(width / 2, height / 2 + 60, 'Click to Return', {
        fontSize: '32px',
        fill: '#ffffff'
    }).setOrigin(0.5).setDepth(1000);
    
    // 点击返回主菜单
    this.scene.input.once('pointerdown', () => {
        this.scene.scene.start('MainMenuScene');
    });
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
