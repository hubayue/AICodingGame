/**
 * GameScene 类
 * 主游戏场景，整合所有游戏系统和实体
 */

import { Player } from '../entities/Player.js';
import { EnemyManager } from '../managers/EnemyManager.js';
import { ProjectileManager } from '../managers/ProjectileManager.js';
import { CollisionManager } from '../managers/CollisionManager.js';
import { UIManager } from '../managers/UIManager.js';
import { GameStateManager } from '../managers/GameStateManager.js';
import { SkillManager } from '../managers/SkillManager.js';
import { DropManager } from '../managers/DropManager.js';
import { FloatingTextManager } from '../managers/FloatingTextManager.js';
import { LevelUpUI } from '../ui/LevelUpUI.js';
import { BackgroundSystem } from '../systems/BackgroundSystem.js';
import { GameConfig } from '../config.js';

export class GameScene extends Phaser.Scene {
  /**
   * 构造函数
   */
  constructor() {
    super({ key: 'GameScene' });
  }
  
  /**
   * 预加载资源
   */
  preload() {
    // 加载图片素材
    // this.load.image('player', 'assets/images/player.png');
    this.load.spritesheet('player_anim', 'assets/images/player_anim.png', {
        frameWidth: 80,
        frameHeight: 64
    });

    this.load.image('enemy', 'assets/images/enemy.png');
    this.load.image('background', 'assets/images/background.png');
    this.load.image('proj_metal', 'assets/images/proj_metal.png');
    this.load.image('proj_fire', 'assets/images/proj_fire.png');
  }

  /**
   * 创建场景
   * 初始化所有管理器和实体
   */
  create() {
    // 创建动画
    this.anims.create({
        key: 'player_run',
        frames: this.anims.generateFrameNumbers('player_anim', { start: 0, end: 5 }),
        frameRate: 12,
        repeat: -1
    });

    // 初始化游戏状态
    this.gameState = new GameStateManager(this);
    
    // 初始化背景系统
    this.backgroundSystem = new BackgroundSystem(this);

    // 初始化玩家（屏幕中央）
    this.player = new Player(
      this,
      GameConfig.CANVAS_WIDTH / 2,
      GameConfig.CANVAS_HEIGHT / 2
    );
    
    // 设置摄像机跟随
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);
    
    // 初始化管理器
    this.enemyManager = new EnemyManager(this);
    this.projectileManager = new ProjectileManager(this);
    this.dropManager = new DropManager(this);
    this.skillManager = new SkillManager(this, this.player, this.projectileManager);
    this.floatingTextManager = new FloatingTextManager(this);
    
    // 默认学习 飞剑 和 火球 (测试用)
    this.skillManager.addSkill(GameConfig.SKILLS.METAL.ID);
    this.skillManager.addSkill(GameConfig.SKILLS.FIRE.ID);

    this.collisionManager = new CollisionManager(
      this,
      this.player,
      this.enemyManager,
      this.projectileManager,
      this.gameState,
      this.dropManager,
      this.floatingTextManager
    );
    this.uiManager = new UIManager(this);
    this.levelUpUI = new LevelUpUI(this);
    
    // 设置键盘输入
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });
    
    // 设置冲刺键
    this.dashKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }
  
  /**
   * 更新方法（每帧调用）
   * @param {number} time - 游戏运行时间（毫秒）
   * @param {number} delta - 距离上一帧的时间差（毫秒）
   */
  update(time, delta) {
    // 如果游戏结束，停止更新
    if (this.gameState.isGameOver || this.isPaused) {
      return;
    }
    
    // 更新背景（无限滚动）
    this.backgroundSystem.update();

    // 更新玩家
    this.player.update(
      time,
      this.cursors,
      this.wasd,
      this.input.activePointer,
      this.projectileManager,
      this.dashKey
    );
    
    // 检查玩家是否死亡
    if (this.player.isDead()) {
      this.handleGameOver();
      return;
    }
    
    // 更新敌人
    this.enemyManager.update(
      time,
      this.player.sprite.x,
      this.player.sprite.y
    );
    
    // 更新弹幕
    this.projectileManager.update(time);

    // 更新掉落物
    this.dropManager.update(this.player.sprite.x, this.player.sprite.y);
    
    // 更新技能
    this.skillManager.update(time, this.input.activePointer);

    // 更新碰撞检测
    this.collisionManager.update(time);
    
    // 更新 UI
    this.uiManager.update(
      this.player.health,
      this.gameState.kills,
      this.gameState.getElapsedTime(),
      this.gameState.level,
      this.gameState.exp,
      this.gameState.nextLevelExp
    );
  }
  
  /**
   * 处理游戏结束
   */
  handleGameOver() {
    // 触发游戏结束状态
    this.gameState.triggerGameOver();
    
    // 显示游戏结束界面
    this.uiManager.showGameOver(
      this.gameState.getElapsedTime(),
      this.gameState.kills,
      () => this.restart()
    );
  }
  
  /**
   * 处理升级事件
   * @param {number} newLevel 
   */
  handleLevelUp(newLevel) {
    // 暂停游戏
    this.isPaused = true;
    this.physics.pause();

    // 获取随机技能选项
    const options = this.skillManager.getRandomSkillOptions(3);

    // 显示 UI
    this.levelUpUI.show(options, (skillId) => {
        // 选中技能的回调
        this.skillManager.addSkill(skillId);
        
        // 恢复游戏
        this.levelUpUI.hide();
        this.isPaused = false;
        this.physics.resume();
    });
  }

  /**
   * 重启游戏
   */
  restart() {
    this.isPaused = false;
    // 使用 Phaser 的场景重启功能
    this.scene.restart();
  }
}
