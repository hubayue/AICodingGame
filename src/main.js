/**
 * 游戏主入口文件
 * 初始化 Phaser 游戏实例和基础配置
 */

import { GameConfig } from './config.js';
import { GameScene } from './scenes/GameScene.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { MentalSeaScene } from './scenes/MentalSeaScene.js';
import { LoadingScene } from './scenes/LoadingScene.js';

// Phaser 游戏配置
const config = {
  type: Phaser.AUTO,
  width: GameConfig.CANVAS_WIDTH,
  height: GameConfig.CANVAS_HEIGHT,
  backgroundColor: GameConfig.VISUAL.BACKGROUND_COLOR,
  parent: 'game-container',
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
      gravity: { y: 0 }  // 顶视角游戏，无重力
    }
  },
  // Spine 插件配置 (使用 Phaser 3.55.2 SpinePlugin)
  plugins: {
    scene: [
      { key: 'SpinePlugin', plugin: window.SpinePlugin, mapping: 'spine' }
    ]
  },
  // 场景列表
  scene: [MainMenuScene, MentalSeaScene, LoadingScene, GameScene]
};

// 创建 Phaser 游戏实例
const game = new Phaser.Game(config);

// 导出游戏实例供其他模块使用（如果需要）
export default game;
