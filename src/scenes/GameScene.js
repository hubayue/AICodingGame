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
    
    // 加载出生特效 (假设 10x3 grid, 2000x1713 -> 200x571)
    this.load.spritesheet('spawn_effect', 'assets/images/spawn_effect.png', {
        frameWidth: 200,
        frameHeight: 571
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

    // 创建出生特效动画
    this.anims.create({
        key: 'spawn_anim',
        frames: this.anims.generateFrameNumbers('spawn_effect', { start: 0, end: 29 }), // 10x3 = 30 frames
        frameRate: 20,
        repeat: 0, // 播放一次
        hideOnComplete: true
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

    // 播放出生动画
    this.playSpawnSequence();
  }
  
  /**
   * 更新方法（每帧调用）
   * @param {number} time - 游戏运行时间（毫秒）
   * @param {number} delta - 距离上一帧的时间差（毫秒）
   */
  /**
   * 播放出生动画序列
   */
  playSpawnSequence() {
      // 1. 隐藏玩家
      this.player.sprite.setVisible(false);
      if (this.player.directionIndicator) {
          this.player.directionIndicator.setVisible(false);
      }
      
      // 暂停玩家控制 (简单起见，这里假设 update 中会检查 paused，但我们只希望玩家不能动，游戏逻辑可能还要跑? 
      // 或者我们可以暂时 disable player update)
      // 实际上我们可以简单地设一个 flag
      this.isSpawning = true;

      // 2. 创建特效 Sprite
      // 特效稍微向上偏移一点，因为光柱通常底部在脚下
      // 假设 frameHeight 571, 锚点 0.5, 0.9 (底部中心)
      // 玩家脚底坐标: this.player.sprite.y + (playerHeight/2)
      // 我们的 Player Sprite 大约 48px 高。
      
      const spawnSprite = this.add.sprite(
          this.player.sprite.x, 
          this.player.sprite.y + 20, // 稍微向下一点，让光柱笼罩全身
          'spawn_effect'
      );
      spawnSprite.setOrigin(0.5, 0.9); // 锚点设在底部附近
      spawnSprite.setDepth(this.player.sprite.y + 100); // 确保在最上层
      spawnSprite.play('spawn_anim');

      // 3. 监听动画帧更新，在中间帧显示玩家
      spawnSprite.on('animationupdate', (anim, frame) => {
          // 30帧动画，在第15帧时显示玩家
          if (frame.index === 15) {
              this.player.sprite.setVisible(true);
              if (this.player.directionIndicator) {
                  this.player.directionIndicator.setVisible(true);
              }
              // 此时玩家已出现，但仍不能控制，直到动画完全结束
          }
      });

      // 4. 监听动画结束
      spawnSprite.on('animationcomplete', () => {
          // 确保玩家一定显示 (防止帧更新跳过)
          this.player.sprite.setVisible(true);
          if (this.player.directionIndicator) {
              this.player.directionIndicator.setVisible(true);
          }
          
          this.isSpawning = false;
          spawnSprite.destroy();
      });
  }

  update(time, delta) {
    // 如果游戏结束，停止更新
    if (this.gameState.isGameOver) {
        // 游戏结束逻辑 (TODO: 应该在 GameOverUI 中处理)
        // 简单起见，按 R 重启
        // if (this.input.keyboard.checkDown(this.input.keyboard.addKey('R'), 1000)) {
        //     this.scene.restart();
        // }
        
        // 3秒后返回主菜单
        // if (!this.returnTimer) {
        //     this.returnTimer = this.time.delayedCall(3000, () => {
        //         this.scene.start('MainMenuScene');
        //     });
        // }
        return;
    }
    
    if (this.isPaused) {
      return;
    }
    
    // 出生动画期间，不更新玩家逻辑，但可以更新背景和 idle 动画?
    // 简单起见，spawn 期间也暂停大部分逻辑，或者允许背景动
    if (this.isSpawning) {
         // 只更新背景和特效? 
         // 暂时允许背景更新，但不允许 input
         this.backgroundSystem.update();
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
