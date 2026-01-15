/**
 * UIManager 类
 * 管理游戏中所有的 UI 元素显示和更新
 */

import { GameConfig } from '../config.js';

export class UIManager {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   */
  constructor(scene) {
    this.scene = scene;
    this.gameOverContainer = null;
    this.isGameOverShown = false;
    
    // 创建 UI 元素
    this.createUI();
  }
  
  /**
   * 创建 UI 元素
   */
  createUI() {
    // 创建生命值文本（左上角）
    this.healthText = this.scene.add.text(16, 16, '生命: 100', {
      fontSize: '20px',
      fill: '#fff',
      fontFamily: 'Arial',
      stroke: '#000',
      strokeThickness: 3
    }).setScrollFactor(0);
    this.healthText.setDepth(1000); // 确保在最上层
    
    // 创建击杀数文本（右上角）
    this.killText = this.scene.add.text(
      GameConfig.CANVAS_WIDTH - 16, 
      16, 
      '击杀: 0', 
      {
        fontSize: '20px',
        fill: '#fff',
        fontFamily: 'Arial',
        stroke: '#000',
        strokeThickness: 3
      }
    ).setOrigin(1, 0).setScrollFactor(0);
    this.killText.setDepth(1000);
    
    // 创建时间文本（顶部中央）
    this.timeText = this.scene.add.text(
      GameConfig.CANVAS_WIDTH / 2, 
      16, 
      '时间: 0秒', 
      {
        fontSize: '20px',
        fill: '#fff',
        fontFamily: 'Arial',
        stroke: '#000',
      strokeThickness: 3
    }).setOrigin(0.5, 0).setScrollFactor(0);
    this.timeText.setDepth(1000);

    // 等级文本 (左下角)
    this.levelText = this.scene.add.text(
        16, 
        GameConfig.CANVAS_HEIGHT - 30, 
        '等级: 1', 
        {
          fontSize: '20px',
          fill: '#fff',
          fontFamily: 'Arial',
          stroke: '#000',
          strokeThickness: 3
        }
      ).setOrigin(0, 1).setScrollFactor(0);
      this.levelText.setDepth(1000);
  }
  
  /**
   * 更新 UI 显示
   * @param {number} health - 当前生命值
   * @param {number} kills - 击杀数量
   * @param {number} time - 游戏时间（毫秒）
   * @param {number} level - 当前等级
   * @param {number} exp - 当前经验
   * @param {number} nextLevelExp - 升级所需经验
   */
  update(health, kills, time, level = 1, exp = 0, nextLevelExp = 100) {
    // 更新生命值显示
    this.healthText.setText(`生命: ${Math.max(0, Math.floor(health))}`);
    
    // 更新击杀数显示
    this.killText.setText(`击杀: ${kills}`);
    
    // 更新时间显示（转换为秒）
    const seconds = Math.floor(time / 1000);
    this.timeText.setText(`时间: ${seconds}秒`);

    // 更新等级显示
    if (this.levelText) {
        this.levelText.setText(`等级: ${level} (EXP: ${exp}/${nextLevelExp})`);
    }
  }
  
  /**
   * 显示游戏结束界面
   * @param {number} survivalTime - 生存时间（毫秒）
   * @param {number} kills - 击杀数量
   * @param {Function} restartCallback - 重启游戏的回调函数
   */
  showGameOver(survivalTime, kills, restartCallback) {
    if (this.isGameOverShown) {
      return;
    }
    
    this.isGameOverShown = true;
    
    // 创建半透明背景遮罩
    const overlay = this.scene.add.rectangle(
      GameConfig.CANVAS_WIDTH / 2,
      GameConfig.CANVAS_HEIGHT / 2,
      GameConfig.CANVAS_WIDTH,
      GameConfig.CANVAS_HEIGHT,
      0x000000,
      0.7
    ).setScrollFactor(0);
    overlay.setDepth(2000);
    
    // 创建游戏结束标题
    const gameOverTitle = this.scene.add.text(
      GameConfig.CANVAS_WIDTH / 2,
      GameConfig.CANVAS_HEIGHT / 2 - 80,
      '游戏结束',
      {
        fontSize: '48px',
        fill: '#ff0000',
        fontFamily: 'Arial',
        stroke: '#000',
        strokeThickness: 6
      }
    ).setOrigin(0.5).setScrollFactor(0);
    gameOverTitle.setDepth(2001);
    
    // 显示生存时间
    const survivalSeconds = Math.floor(survivalTime / 1000);
    const timeText = this.scene.add.text(
      GameConfig.CANVAS_WIDTH / 2,
      GameConfig.CANVAS_HEIGHT / 2 - 20,
      `生存时间: ${survivalSeconds}秒`,
      {
        fontSize: '24px',
        fill: '#fff',
        fontFamily: 'Arial',
        stroke: '#000',
        strokeThickness: 4
      }
    ).setOrigin(0.5).setScrollFactor(0);
    timeText.setDepth(2001);
    
    // 显示击杀数量
    const killsText = this.scene.add.text(
      GameConfig.CANVAS_WIDTH / 2,
      GameConfig.CANVAS_HEIGHT / 2 + 20,
      `击杀数量: ${kills}`,
      {
        fontSize: '24px',
        fill: '#fff',
        fontFamily: 'Arial',
        stroke: '#000',
        strokeThickness: 4
      }
    ).setOrigin(0.5).setScrollFactor(0);
    killsText.setDepth(2001);
    
    // 创建重新开始按钮背景
    const buttonBg = this.scene.add.rectangle(
      GameConfig.CANVAS_WIDTH / 2,
      GameConfig.CANVAS_HEIGHT / 2 + 80,
      200,
      50,
      0x4CAF50
    ).setScrollFactor(0);
    buttonBg.setDepth(2001);
    buttonBg.setInteractive({ useHandCursor: true });
    
    // 创建按钮文本
    const buttonText = this.scene.add.text(
      GameConfig.CANVAS_WIDTH / 2,
      GameConfig.CANVAS_HEIGHT / 2 + 80,
      '重新开始',
      {
        fontSize: '24px',
        fill: '#fff',
        fontFamily: 'Arial',
        stroke: '#000',
        strokeThickness: 3
      }
    ).setOrigin(0.5).setScrollFactor(0);
    buttonText.setDepth(2002);
    
    // 按钮悬停效果
    buttonBg.on('pointerover', () => {
      buttonBg.setFillStyle(0x66BB6A);
    });
    
    buttonBg.on('pointerout', () => {
      buttonBg.setFillStyle(0x4CAF50);
    });
    
    // 按钮点击事件
    buttonBg.on('pointerdown', () => {
      if (restartCallback) {
        restartCallback();
      }
    });
    
    // 保存游戏结束界面的所有元素，以便后续清理
    this.gameOverContainer = {
      overlay,
      gameOverTitle,
      timeText,
      killsText,
      buttonBg,
      buttonText
    };
  }
  
  /**
   * 隐藏游戏结束界面
   */
  hideGameOver() {
    if (this.gameOverContainer) {
      Object.values(this.gameOverContainer).forEach(element => {
        if (element && element.destroy) {
          element.destroy();
        }
      });
      this.gameOverContainer = null;
    }
    this.isGameOverShown = false;
  }
  
  /**
   * 销毁 UI 管理器
   */
  destroy() {
    this.hideGameOver();
    
    if (this.healthText) {
      this.healthText.destroy();
    }
    if (this.killText) {
      this.killText.destroy();
    }
    if (this.timeText) {
      this.timeText.destroy();
    }
  }
}
