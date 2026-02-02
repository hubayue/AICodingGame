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
import { WaveManager } from '../managers/WaveManager.js';
import { SummonManager } from '../managers/SummonManager.js';
import { BossManager } from '../managers/BossManager.js';
import { LevelUpPanel } from '../ui/panels/LevelUpPanel.js';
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
   * 注意：大部分资源已在 LoadingScene 中预加载，这里仅作为后备
   */
  preload() {
    // 检查资源是否已经加载（来自 LoadingScene）
    // 如果资源已存在，跳过加载
    
    // 玩家动画
    if (!this.textures.exists('player_attack')) {
      this.load.spritesheet('player_attack', 'assets/images/player_attack.png', { frameWidth: 128, frameHeight: 83 });
    }
    if (!this.textures.exists('player_dead')) {
      this.load.spritesheet('player_dead', 'assets/images/player_dead.png', { frameWidth: 128, frameHeight: 99 });
    }
    if (!this.textures.exists('player_run')) {
      this.load.spritesheet('player_run', 'assets/images/player_run.png', { frameWidth: 128, frameHeight: 104 });
    }
    if (!this.textures.exists('player_walk')) {
      this.load.spritesheet('player_walk', 'assets/images/player_walk.png', { frameWidth: 128, frameHeight: 134 });
    }
    
    // 出生特效
    if (!this.textures.exists('spawn_effect')) {
      this.load.spritesheet('spawn_effect', 'assets/images/spawn_effect.png', {
        frameWidth: 200,
        frameHeight: 571
      });
    }

    // 弹幕图片
    if (!this.textures.exists('proj_metal')) {
      this.load.image('proj_metal', 'assets/images/proj_metal.png');
    }
    if (!this.textures.exists('proj_fire')) {
      this.load.image('proj_fire', 'assets/images/proj_fire.png');
    }

    // 敌人动画
    if (!this.textures.exists('enemy_run')) {
      this.load.spritesheet('enemy_run', 'assets/images/run.png', { frameWidth: 800, frameHeight: 516 });
    }
    if (!this.textures.exists('enemy_die')) {
      this.load.spritesheet('enemy_die', 'assets/images/die.png', { frameWidth: 800, frameHeight: 470 });
    }

    // 背景
    if (!this.textures.exists('background')) {
      this.load.image('background', 'assets/images/bg_new.png');
    }

    // 技能素材
    if (!this.textures.exists('flying_sword')) {
      this.load.spritesheet('flying_sword', 'assets/images/flying_sword.png', { frameWidth: 148, frameHeight: 440 });
    }
    if (!this.textures.exists('poison_dart')) {
      this.load.spritesheet('poison_dart', 'assets/images/Du.png', { frameWidth: 512, frameHeight: 214 });
    }
    if (!this.textures.exists('fireball')) {
      this.load.spritesheet('fireball', 'assets/images/huoqiu.png', { frameWidth: 512, frameHeight: 358 });
    }
  }

  /**
   * 创建场景
   * 初始化所有管理器和实体
   */
  create() {
    // 创建技能动画
    if (!this.anims.exists('anim_flying_sword')) {
        this.anims.create({
            key: 'anim_flying_sword',
            frames: this.anims.generateFrameNumbers('flying_sword', { start: 0, end: 9 }), // 5x2=10
            frameRate: 15,
            repeat: -1
        });
    }

    if (!this.anims.exists('anim_poison_dart')) {
        this.anims.create({
            key: 'anim_poison_dart',
            frames: this.anims.generateFrameNumbers('poison_dart', { start: 0, end: 14 }), // 3x5=15
            frameRate: 15,
            repeat: -1
        });
    }

    if (!this.anims.exists('anim_fireball')) {
        this.anims.create({
            key: 'anim_fireball',
            frames: this.anims.generateFrameNumbers('fireball', { start: 0, end: 11 }), // 4x3=12
            frameRate: 15,
            repeat: -1
        });
    }

    // 创建玩家动画
    if (!this.anims.exists('player_run')) {
        this.anims.create({
            key: 'player_run',
            frames: this.anims.generateFrameNumbers('player_run', { start: 0, end: 14 }), // 5x3=15
            frameRate: 15,
            repeat: -1
        });
    }
    
    if (!this.anims.exists('player_walk')) {
        this.anims.create({
            key: 'player_walk',
            frames: this.anims.generateFrameNumbers('player_walk', { start: 0, end: 23 }), // 6x4=24
            frameRate: 15,
            repeat: -1
        });
    }
    
    if (!this.anims.exists('player_attack')) {
        this.anims.create({
            key: 'player_attack',
            frames: this.anims.generateFrameNumbers('player_attack', { start: 0, end: 19 }), // 5x4=20
            frameRate: 20,
            repeat: 0
        });
    }
    
    if (!this.anims.exists('player_dead')) {
        this.anims.create({
            key: 'player_dead',
            frames: this.anims.generateFrameNumbers('player_dead', { start: 0, end: 34 }), // 7x5=35
            frameRate: 15,
            repeat: 0
        });
    }

    // 创建出生特效动画
    this.anims.create({
        key: 'spawn_anim',
        frames: this.anims.generateFrameNumbers('spawn_effect', { start: 0, end: 29 }), // 10x3 = 30 frames
        frameRate: 20,
        repeat: 0, // 播放一次
        hideOnComplete: true
    });

    // 创建敌人动画
    if (!this.anims.exists('enemy_run')) {
        this.anims.create({
            key: 'enemy_run',
            frames: this.anims.generateFrameNumbers('enemy_run', { start: 0, end: 11 }), // 4x3=12 frames
            frameRate: 15,
            repeat: -1
        });
    }

    if (!this.anims.exists('enemy_die')) {
        this.anims.create({
            key: 'enemy_die',
            frames: this.anims.generateFrameNumbers('enemy_die', { start: 0, end: 24 }), // 5x5=25 frames
            frameRate: 15,
            repeat: 0
        });
    }

    // 初始化游戏状态
    this.gameState = new GameStateManager(this);
    
    // 初始化背景系统
    this.backgroundSystem = new BackgroundSystem(this);
    
    // 淡入效果 - 从黑屏平滑过渡到游戏画面
    this.cameras.main.fadeIn(500, 0, 0, 0);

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
    
    // 初始化波次管理器
    this.waveManager = new WaveManager(this, this.enemyManager);
    this.useWaveMode = true; // 启用波次模式
    
    // 初始不学习任何技能，需要通过升级三选一解锁
    // this.skillManager.unlockSkill(GameConfig.SKILLS.METAL.ID);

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
    this.levelUpPanel = new LevelUpPanel(this);
    
    // 初始化召唤管理器
    this.summonManager = new SummonManager(this, this.player, this.enemyManager);
    
    // 初始化 Boss 管理器
    this.bossManager = new BossManager(this, this.player, this.projectileManager);
    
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
    
    // 设置技能键 (Q/E/R)
    this.skillKeys = {
        Q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        R: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
        T: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.T) // 召唤技能
    };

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
      this.player.setVisible(false);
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
          this.player.sprite.y-70, // 调整Y偏移，让光柱中心与角色对齐
          'spawn_effect'
      );
      spawnSprite.setOrigin(0.5, 0.8); // 调整锚点，让光柱底部与角色脚底对齐
      spawnSprite.setDepth(this.player.sprite.y + 100); // 确保在最上层
      spawnSprite.play('spawn_anim');

      // 3. 监听动画帧更新，在中间帧显示玩家
      spawnSprite.on('animationupdate', (anim, frame) => {
          // 30帧动画，在第15帧时显示玩家
          if (frame.index === 15) {
              this.player.setVisible(true);
              if (this.player.directionIndicator) {
                  this.player.directionIndicator.setVisible(true);
              }
              // 此时玩家已出现，但仍不能控制，直到动画完全结束
          }
      });

      // 4. 监听动画结束
      spawnSprite.on('animationcomplete', () => {
          // 确保玩家一定显示 (防止帧更新跳过)
          this.player.setVisible(true);
          if (this.player.directionIndicator) {
              this.player.directionIndicator.setVisible(true);
          }
          
          this.isSpawning = false;
          spawnSprite.destroy();
          
          // 波次模式：开始第一波
          if (this.useWaveMode && this.waveManager) {
              this.time.delayedCall(500, () => {
                  this.waveManager.startWave();
              });
          }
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
    
    // 检查玩家是否死亡 (移除此处立即调用，改为 Player.js 延时调用，以播放死亡动画)
    // if (this.player.isDead) {
    //   this.handleGameOver();
    //   return;
    // }
    
    // 更新敌人
    if (this.useWaveMode) {
        // 波次模式：只更新敌人行为，不自动生成（由WaveManager控制）
        this.enemyManager.updateEnemyBehavior(
            time,
            this.player.sprite.x,
            this.player.sprite.y
        );
    } else {
        // 传统模式：自动生成敌人
        this.enemyManager.update(
            time,
            this.player.sprite.x,
            this.player.sprite.y
        );
    }
    
    // 更新弹幕
    this.projectileManager.update(time);

    // 更新掉落物
    this.dropManager.update(this.player.sprite.x, this.player.sprite.y);
    
    // 处理技能键输入 (Q/E/R)
    this.handleSkillInput(time);
    
    // 更新技能 (CD UI)
    this.skillManager.update(time);
    
    // 更新召唤物
    if (this.summonManager) {
        this.summonManager.update(time);
    }
    
    // 更新 Boss
    if (this.bossManager) {
        this.bossManager.update(time);
    }

    // 更新碰撞检测
    this.collisionManager.update(time);
    
    // P键 - 调试：跳过关卡到Boss战
    if (this.input.keyboard.checkDown(this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P), 2000)) {
        if (this.waveManager) {
            this.waveManager.debugSkipToBoss();
        }
    }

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
   * 处理升级事件 / 波次完成天赋选择
   * @param {number} newLevel 
   * @param {boolean} isWaveComplete - 是否是波次完成触发的（而非经验升级）
   */
  handleLevelUp(newLevel, isWaveComplete = false) {
    // 暂停游戏
    this.isPaused = true;

    // 获取随机技能选项
    const options = this.skillManager.getRandomSkillOptions(3);

    // 显示升级面板
    this.levelUpPanel.showWithOptions(options, (skillId) => {
        // 选中技能的回调 - 使用 unlockSkill 而不是 addSkill
        this.skillManager.unlockSkill(skillId);
        
        // 技能槽UI由SkillManager内部更新
        
        // 恢复游戏
        this.isPaused = false;
        
        // 只有波次完成触发的三选一才会开始下一波
        // 经验升级触发的三选一不应影响当前波次进度
        if (isWaveComplete && this.useWaveMode && this.waveManager) {
            this.waveManager.onTalentSelected();
        }
    });
  }
  
  /**
   * 处理技能键输入
   * @param {number} time 
   */
  handleSkillInput(time) {
    if (this.player.isDead || this.player.isHurt) return;
    
    const pointer = this.input.activePointer;
    const targetX = pointer.worldX;
    const targetY = pointer.worldY;
    
    // Q键 - 飞剑术
    if (Phaser.Input.Keyboard.JustDown(this.skillKeys.Q)) {
        this.skillManager.castSkill('Q', time, targetX, targetY);
    }
    
    // E键 - 火球术
    if (Phaser.Input.Keyboard.JustDown(this.skillKeys.E)) {
        this.skillManager.castSkill('E', time, targetX, targetY);
    }
    
    // R键 - 毒镖术
    if (Phaser.Input.Keyboard.JustDown(this.skillKeys.R)) {
        this.skillManager.castSkill('R', time, targetX, targetY);
    }
    
    // T键 - 灵猫分身 (召唤技能)
    if (Phaser.Input.Keyboard.JustDown(this.skillKeys.T)) {
        if (this.summonManager && this.summonManager.isUnlocked) {
            this.summonManager.castSummon(time);
        }
    }
  }
  
  /**
   * 更新技能槽 UI 显示
   */
  updateSkillSlotsUI() {
    if (!this.uiManager || !this.skillManager) return;
    
    // 获取所有激活的技能
    const activeSkills = Array.from(this.skillManager.activeSkills.entries());
    
    // 技能颜色映射
    const skillColors = {
        'metal': 0xC0C0C0, // 银色
        'fire': 0xFF4500,  // 红色
        'wood': 0x32CD32,  // 绿色
        'water': 0x00BFFF, // 蓝色
        'earth': 0x8B4513  // 棕色
    };
    
    // 技能图标 key 映射
    const skillIcons = {
        'metal': 'skill_metal',  // 飞剑术
        'wood': 'skill_wood',    // 毒镖
        'fire': 'skill_fire'     // 火球术
    };
    
    // 更新技能槽显示
    activeSkills.forEach((entry, index) => {
        if (index >= 4) return; // 最多显示4个技能
        
        const [skillId, skillData] = entry;
        const config = skillData.config;
        
        this.uiManager.setSkillSlot(index, {
            skillId: skillId,
            iconKey: skillIcons[skillData.type],  // 使用技能图标
            level: skillData.level,
            color: skillColors[skillData.type] || 0x00FFFF,
            name: config.NAME
        });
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
