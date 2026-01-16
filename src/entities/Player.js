/**
 * 玩家类
 * 管理玩家角色的状态、移动、攻击和受伤逻辑
 */

import { GameConfig } from '../config.js';

export class Player {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   */
  constructor(scene, x, y) {
    this.scene = scene;
    
    // 生命值属性
    this.health = GameConfig.PLAYER.MAX_HEALTH;
    this.maxHealth = GameConfig.PLAYER.MAX_HEALTH;
    
    // 无敌状态
    this.isInvincible = false;
    this.invincibilityTimer = 0;
    
    // 攻击计时
    this.lastFireTime = 0;

    // 冲刺状态
    this.isDashing = false;
    this.lastDashTime = 0;
    this.dashEndTime = 0;
    this.dashDirection = new Phaser.Math.Vector2(0, 0);
    this.lastGhostTime = 0;
    
    // 创建精灵
    // this.sprite = scene.add.circle(x, y, GameConfig.PLAYER.RADIUS, GameConfig.PLAYER.COLOR);
    this.sprite = scene.physics.add.sprite(x, y, 'player_anim');
    
    // 调整大小 (保持宽高比)
    // 原始帧 80x64. 之前缩小到 48px 高度，现在恢复原始大小以解决角色过小的问题
    const scale = 1.0;
    this.sprite.setScale(scale);
    
    // 播放动画
    this.sprite.play('player_run');
    
    // 添加视觉指示器（一个小三角形指向鼠标方向）
    this.directionIndicator = scene.add.triangle(
      x, y,
      0, -8,    // 顶点
      -4, 4,    // 左下
      4, 4,     // 右下
      0xffffff  // 白色
    );
    
    // 启用物理引擎 (Already added via physics.add.sprite)
    // scene.physics.add.existing(this.sprite);
    
    // 设置碰撞边界
    // 无限地图不需要世界边界限制
    // this.sprite.body.setCollideWorldBounds(true);
    
    // 设置圆形碰撞体
    // 碰撞半径 16. Offset 需要调整以居中
    this.sprite.body.setCircle(GameConfig.PLAYER.RADIUS);
    
    // 手动调整 Offset 以便 Hitbox 在脚底或中心
    // Sprite 原始 80x64. Scale 0.75 -> 60x48.
    // Body Circle 16 (32 dia).
    // setCircle 会自动计算 offset? 不一定完美。
    // 通常 setCircle(radius, offsetX, offsetY)
    // 这里我们先简单设置，如果偏了再调
    this.sprite.body.setOffset(
        (this.sprite.width - GameConfig.PLAYER.RADIUS * 2) / 2,
        (this.sprite.height - GameConfig.PLAYER.RADIUS * 2) / 2
    );
  }
  
  /**
   * 更新方法（每帧调用）
   * @param {number} time - 游戏运行时间（毫秒）
   * @param {object} cursors - 方向键输入对象
   * @param {object} wasd - WASD 键输入对象
   * @param {Phaser.Input.Pointer} pointer - 鼠标指针对象
   * @param {ProjectileManager} projectileManager - 弹幕管理器（可选）
   * @param {Phaser.Input.Keyboard.Key} dashKey - 冲刺按键（可选）
   */
  update(time, cursors, wasd, pointer, projectileManager = null, dashKey = null) {
    // 更新无敌状态
    this.updateInvincibility(time);
    
    // 处理冲刺
    if (dashKey) {
        this.handleDash(time, dashKey, cursors, wasd);
    }

    // 如果正在冲刺，只处理冲刺效果
    if (this.isDashing) {
        this.updateDash(time);
        return; // 冲刺期间不能控制移动和射击
    }
    
    // 处理移动输入
    this.handleMovement(cursors, wasd);
    
    // 处理朝向鼠标
    this.handleRotation(pointer);
    
    // 处理自动攻击
    // if (projectileManager) {
    //   this.handleAutoAttack(time, pointer, projectileManager);
    // }

    // Y-Sorting: 深度随 Y 坐标变化
    this.sprite.setDepth(this.sprite.y);
    if (this.directionIndicator) {
        // 指示器放在角色脚下，深度比角色低一点，避免遮挡
        this.directionIndicator.setDepth(this.sprite.y - 1);
    }
  }

  /**
   * 处理冲刺输入和启动
   */
  handleDash(time, dashKey, cursors, wasd) {
      // 检查冷却
      if (time - this.lastDashTime < GameConfig.PLAYER.DASH_COOLDOWN) {
          return;
      }

      // 检查按键
      if (Phaser.Input.Keyboard.JustDown(dashKey)) {
          // 确定冲刺方向
          let velocityX = 0;
          let velocityY = 0;

          if (cursors.left.isDown || wasd.left.isDown) velocityX = -1;
          else if (cursors.right.isDown || wasd.right.isDown) velocityX = 1;

          if (cursors.up.isDown || wasd.up.isDown) velocityY = -1;
          else if (cursors.down.isDown || wasd.down.isDown) velocityY = 1;

          // 如果没有移动输入，默认不冲刺或者向鼠标方向？通常是移动方向。
          // 如果静止，则不冲刺
          if (velocityX === 0 && velocityY === 0) {
              return;
          }

          // 归一化
          const length = Math.sqrt(velocityX * velocityX + velocityY * velocityY);
          this.dashDirection.x = velocityX / length;
          this.dashDirection.y = velocityY / length;

          // 开始冲刺
          this.isDashing = true;
          this.lastDashTime = time;
          this.dashEndTime = time + GameConfig.PLAYER.DASH_DURATION;
          
          // 设置冲刺速度
          this.sprite.body.setVelocity(
              this.dashDirection.x * GameConfig.PLAYER.DASH_SPEED,
              this.dashDirection.y * GameConfig.PLAYER.DASH_SPEED
          );

          // 开启无敌
          this.isInvincible = true;
          this.invincibilityTimer = this.dashEndTime; // 冲刺结束时取消无敌（或者保持一小段时间）
      }
  }

  /**
   * 更新冲刺状态（残影等）
   */
  updateDash(time) {
      // 检查冲刺结束
      if (time >= this.dashEndTime) {
          this.isDashing = false;
          // 冲刺结束，重置速度为0，防止惯性滑行太远，下一帧 handleMovement 会接管
          this.sprite.body.setVelocity(0, 0);
          
          return;
      }
      
      // 强制维持冲刺速度（防止被物理碰撞或其他因素改变）
      this.sprite.body.setVelocity(
          this.dashDirection.x * GameConfig.PLAYER.DASH_SPEED,
          this.dashDirection.y * GameConfig.PLAYER.DASH_SPEED
      );

      // 生成残影
      if (time - this.lastGhostTime >= GameConfig.PLAYER.DASH_GHOST_INTERVAL) {
          this.createDashGhost();
          this.lastGhostTime = time;
      }
  }

  createDashGhost() {
      // const ghost = this.scene.add.circle(
      //     this.sprite.x, 
      //     this.sprite.y, 
      //     GameConfig.PLAYER.RADIUS, 
      //     GameConfig.PLAYER.COLOR
      // );
      const ghost = this.scene.add.sprite(this.sprite.x, this.sprite.y, 'player');
      ghost.setDisplaySize(this.sprite.displayWidth, this.sprite.displayHeight);
      ghost.setAlpha(0.5);
      ghost.setTint(0x3498db); // Blue tint for dash
      
      this.scene.tweens.add({
          targets: ghost,
          alpha: 0,
          duration: 300,
          onComplete: () => {
              ghost.destroy();
          }
      });
  }
  
  /**
   * 处理自动攻击
   * @param {number} time - 游戏运行时间（毫秒）
   * @param {Phaser.Input.Pointer} pointer - 鼠标指针对象
   * @param {ProjectileManager} projectileManager - 弹幕管理器
   */
  handleAutoAttack(time, pointer, projectileManager) {
    // 检查是否到达发射间隔
    if (time - this.lastFireTime >= GameConfig.PROJECTILE.FIRE_RATE) {
      // 发射灵气弹
      projectileManager.createProjectile(
        this.sprite.x,
        this.sprite.y,
        pointer.worldX,
        pointer.worldY
      );
      
      // 更新上次发射时间
      this.lastFireTime = time;
    }
  }
  
  /**
   * 处理玩家朝向
   * @param {Phaser.Input.Pointer} pointer - 鼠标指针对象
   */
  handleRotation(pointer) {
    // 计算玩家到鼠标的角度
    const angle = Phaser.Math.Angle.Between(
      this.sprite.x,
      this.sprite.y,
      pointer.worldX,
      pointer.worldY
    );
    
    // 旋转方向指示器
    this.directionIndicator.setRotation(angle + Math.PI / 2); // +90度因为三角形默认朝上
    
    // 更新指示器位置（放在角色脚下）
    // 角色高度约 64，中心在 (x,y)，脚下大约是 y + 25
    this.directionIndicator.setPosition(this.sprite.x, this.sprite.y + 25);

    // 翻转精灵 (假定精灵默认朝右)
    if (pointer.worldX < this.sprite.x) {
        this.sprite.setFlipX(true);
    } else {
        this.sprite.setFlipX(false);
    }
  }
  
  /**
   * 处理玩家移动
   * @param {object} cursors - 方向键输入对象
   * @param {object} wasd - WASD 键输入对象
   */
  handleMovement(cursors, wasd) {
    // 获取输入方向
    let velocityX = 0;
    let velocityY = 0;
    
    // 检查左右移动（方向键或 A/D）
    if (cursors.left.isDown || wasd.left.isDown) {
      velocityX = -1;
    } else if (cursors.right.isDown || wasd.right.isDown) {
      velocityX = 1;
    }
    
    // 检查上下移动（方向键或 W/S）
    if (cursors.up.isDown || wasd.up.isDown) {
      velocityY = -1;
    } else if (cursors.down.isDown || wasd.down.isDown) {
      velocityY = 1;
    }
    
    // 对角线移动时进行向量归一化
    if (velocityX !== 0 && velocityY !== 0) {
      // 使用勾股定理归一化向量，保持恒定速度
      const length = Math.sqrt(velocityX * velocityX + velocityY * velocityY);
      velocityX /= length;
      velocityY /= length;
    }

    // 动画控制
    if (velocityX !== 0 || velocityY !== 0) {
        if (!this.sprite.anims.isPlaying) {
            this.sprite.play('player_run');
        }
    } else {
        // 静止时也继续播放动画 (原地踏步)
        if (!this.sprite.anims.isPlaying) {
             this.sprite.play('player_run');
        }
        // this.sprite.stop();
        // this.sprite.setFrame(0); // 停在第一帧
    }
    
    // 应用速度
    this.sprite.body.setVelocity(
      velocityX * GameConfig.PLAYER.SPEED,
      velocityY * GameConfig.PLAYER.SPEED
    );
  }
  
  /**
   * 受到伤害
   * @param {number} amount - 伤害值
   * @param {number} time - 当前游戏时间
   */
  takeDamage(amount, time) {
    // 如果处于无敌状态，不受伤害
    if (this.isInvincible) {
      return;
    }
    
    // 扣除生命值
    this.health -= amount;
    
    // 确保生命值不低于 0
    if (this.health < 0) {
      this.health = 0;
    }
    
    // 触发无敌时间
    this.isInvincible = true;
    this.invincibilityTimer = time + GameConfig.PLAYER.INVINCIBILITY_DURATION;
    
    // 实现闪烁效果
    this.startBlinkEffect(time);
  }
  
  /**
   * 开始闪烁效果
   * @param {number} time - 当前游戏时间
   */
  startBlinkEffect(time) {
    // 使用 Phaser Tween 实现闪烁效果
    this.scene.tweens.add({
      targets: [this.sprite, this.directionIndicator],
      alpha: 0.3,
      duration: GameConfig.PLAYER.BLINK_INTERVAL,
      yoyo: true,
      repeat: Math.floor(GameConfig.PLAYER.INVINCIBILITY_DURATION / (GameConfig.PLAYER.BLINK_INTERVAL * 2)) - 1,
      onComplete: () => {
        // 恢复完全不透明
        this.sprite.alpha = 1;
        this.directionIndicator.alpha = 1;
      }
    });
  }
  
  /**
   * 更新无敌状态（在 update 方法中调用）
   * @param {number} time - 当前游戏时间
   */
  updateInvincibility(time) {
    if (this.isInvincible && time >= this.invincibilityTimer) {
      this.isInvincible = false;
    }
  }
  
  /**
   * 检查玩家是否死亡
   * @returns {boolean} 是否死亡
   */
  isDead() {
    return this.health <= 0;
  }
  
  /**
   * 销毁玩家对象
   */
  destroy() {
    if (this.sprite) {
      this.sprite.destroy();
    }
    if (this.directionIndicator) {
      this.directionIndicator.destroy();
    }
  }
}

