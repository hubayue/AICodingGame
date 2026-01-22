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
    this.dashEndTime = 0;
    this.dashDirection = new Phaser.Math.Vector2(0, 0);
    this.lastGhostTime = 0;
    
    // 冲刺充能系统
    this.maxDashCharges = 3;
    this.dashCharges = this.maxDashCharges;
    this.dashCooldowns = [0, 0, 0]; // 每个充能的剩余冷却时间
    this.dashCooldownDuration = GameConfig.PLAYER.DASH_COOLDOWN;
    
    // 创建精灵
    // this.sprite = scene.add.circle(x, y, GameConfig.PLAYER.RADIUS, GameConfig.PLAYER.COLOR);
    this.sprite = scene.physics.add.sprite(x, y, 'player_run');
    
    // 调整大小 (保持宽高比)
    // 原始帧 80x64. 之前缩小到 48px 高度，现在恢复原始大小以解决角色过小的问题
    // const scale = 1.0;
    // this.sprite.setScale(scale);
    
    // 动画缩放配置 (用于视觉平衡)
    this.ANIM_SCALES = {
        'player_run': 0.7,
        'player_walk': 0.8,    // Walk 原图较高，缩小一点
        'player_attack': 1.25, // Attack 原图较矮，放大一点
        'player_dead': 1.0
    };
    
    // 初始动画状态
    this.playAnimation('player_run');
    this.isAttacking = false;
    this.isDead = false;
    
    // 初始属性
    this.moveSpeed = 200;
    this.hp = 100;
    this.maxHp = 100;
    
    // 技能系统状态
    this.unlockedSkills = {
        melee: true, // 初始只有普攻
        fireball: false, // 需升级解锁
        orbit: false // 需升级解锁
    };
    
    // 攻击冷却
    this.lastAttackTime = 0;
    this.attackCooldown = 500; // ms
    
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
   * 播放动画并应用对应的缩放
   * @param {string} key - 动画 Key
   * @param {boolean} ignoreIfPlaying - 如果正在播放则忽略
   */
  playAnimation(key, ignoreIfPlaying = false) {
      if (ignoreIfPlaying && this.sprite.anims.currentAnim && this.sprite.anims.currentAnim.key === key && this.sprite.anims.isPlaying) {
          return;
      }
      
      this.sprite.play(key, ignoreIfPlaying);
      
      // 应用缩放
      const scale = this.ANIM_SCALES[key] || 1.0;
      this.sprite.setScale(scale);
      
      // 调整 Offset (因为 Scale 变化可能会导致碰撞体偏移，需要重新居中)
      // Body Size 是固定的 (setCircle(16))
      // setOffset 是相对于 Sprite 左上角的
      // Sprite 尺寸 = Frame Size * Scale
      
      // 简单起见，这里假设中心对齐
      // 如果发现位置跳动，需要动态计算 offset
      const radius = GameConfig.PLAYER.RADIUS;
      const displayWidth = this.sprite.width; // Frame width
      const displayHeight = this.sprite.height; // Frame height
      
      // setOffset 是基于未缩放的 Frame 坐标系的
      this.sprite.body.setOffset(
          (displayWidth - radius * 2) / 2,
          (displayHeight - radius * 2) / 2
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
    if (this.isDead) return; // 死亡后停止所有更新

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
    
    // 如果正在攻击，限制移动（或减速）
    if (this.isAttacking) {
        // 攻击时定身
        this.sprite.body.setVelocity(0, 0);
    } else {
        // 处理移动输入
        this.handleMovement(cursors, wasd);
    }
    
    // 处理攻击 (左键普攻)
    if (pointer.isDown) {
        this.attemptAttack(time);
    }
    
    // 处理朝向鼠标
    this.handleRotation(pointer);
    
    // 处理自动攻击 (技能)
    if (projectileManager && this.unlockedSkills.fireball) {
      this.handleAutoAttack(time, pointer, projectileManager);
    }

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
      // 更新冲刺充能冷却
      this.updateDashCooldowns(time);

      // 检查是否有可用充能
      if (this.dashCharges <= 0) {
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

          // 消耗一个冲刺充能
          this.consumeDashCharge(time);

          // 开始冲刺
          this.isDashing = true;
          this.dashEndTime = time + GameConfig.PLAYER.DASH_DURATION;
          
          // 设置冲刺速度
          this.sprite.body.setVelocity(
              this.dashDirection.x * GameConfig.PLAYER.DASH_SPEED,
              this.dashDirection.y * GameConfig.PLAYER.DASH_SPEED
          );

          // 开启无敌
          this.isInvincible = true;
          this.invincibilityTimer = this.dashEndTime;
      }
  }

  /**
   * 消耗一个冲刺充能
   */
  consumeDashCharge(time) {
      if (this.dashCharges > 0) {
          this.dashCharges--;
          
          // 找到第一个空闲的冷却槽位
          for (let i = 0; i < this.dashCooldowns.length; i++) {
              if (this.dashCooldowns[i] <= 0) {
                  this.dashCooldowns[i] = time + this.dashCooldownDuration;
                  break;
              }
          }
          
          // 通知 UIManager
          if (this.scene.uiManager) {
              this.scene.uiManager.consumeDash();
          }
      }
  }

  /**
   * 更新冲刺充能冷却
   */
  updateDashCooldowns(time) {
      for (let i = 0; i < this.dashCooldowns.length; i++) {
          if (this.dashCooldowns[i] > 0 && time >= this.dashCooldowns[i]) {
              // 冷却完成，恢复充能
              this.dashCooldowns[i] = 0;
              this.dashCharges = Math.min(this.dashCharges + 1, this.maxDashCharges);
              
              // 通知 UIManager
              if (this.scene.uiManager) {
                  this.scene.uiManager.restoreDash();
              }
          }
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
      // 使用当前角色的纹理和帧来创建残影
      const texture = this.sprite.texture.key;
      const frame = this.sprite.frame.name;
      
      const ghost = this.scene.add.sprite(this.sprite.x, this.sprite.y, texture, frame);
      
      // 同步缩放、翻转和显示大小
      ghost.setScale(this.sprite.scaleX, this.sprite.scaleY);
      ghost.setFlipX(this.sprite.flipX);
      ghost.setFlipY(this.sprite.flipY);
      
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
   * 尝试发起攻击
   */
  attemptAttack(time) {
      if (time - this.lastAttackTime < this.attackCooldown) return;
      if (this.isAttacking) return;
      
      this.isAttacking = true;
      this.lastAttackTime = time;
      
      // 播放攻击动画
      // 使用 playAnimation 自动应用 Scale 配置
      this.playAnimation('player_attack');
      
      // 动画结束回调
      this.sprite.once('animationcomplete', () => {
          this.isAttacking = false;
          // 恢复 Run 或 Idle
          this.playAnimation('player_run', true);
      });
      
      // 触发伤害逻辑 (AOE 或 投射物)
      this.performMeleeAttack();
  }

  performMeleeAttack() {
      // 简单的近战判定
      if (!this.scene.enemyManager) return;
      
      const enemies = this.scene.enemyManager.getEnemies();
      const range = 120; // 攻击距离
      const damage = 25; // 基础伤害
      
      // 屏幕震动
      this.scene.cameras.main.shake(50, 0.005);
      
      enemies.forEach(enemy => {
          if (!enemy.active) return;
          const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, enemy.sprite.x, enemy.sprite.y);
          if (dist < range) {
              // 判定方向：必须在角色前方扇形区域? 简单起见，圆形判定
              // 击退
              const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, enemy.sprite.x, enemy.sprite.y);
              enemy.sprite.body.setVelocity(
                  Math.cos(angle) * 400,
                  Math.sin(angle) * 400
              );
              
              const isKilled = enemy.takeDamage(damage);
              
              // 飘字
              if (this.scene.floatingTextManager) {
                  this.scene.floatingTextManager.showText(enemy.sprite.x, enemy.sprite.y - 20, damage.toString(), '#ffffff');
              }
              
              if (isKilled) {
                  this.scene.collisionManager.handleEnemyDeath(enemy);
              }
          }
      });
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
          // 移动中播放 Run
          this.playAnimation('player_run', true);
      } else {
          // 静止时也继续播放动画 (原地踏步)
          this.playAnimation('player_run', true);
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
    if (this.isInvincible || this.isDead) {
      return;
    }
    
    // 扣除生命值
    this.health -= amount;
    
    // 确保生命值不低于 0
    if (this.health <= 0) {
      this.health = 0;
      this.die();
    } else {
        // 触发无敌时间
        this.isInvincible = true;
        this.invincibilityTimer = time + GameConfig.PLAYER.INVINCIBILITY_DURATION;
        
        // 实现闪烁效果
        this.startBlinkEffect(time);
    }
  }

  die() {
      if (this.isDead) return;
      this.isDead = true;
      
      // 停止移动
      this.sprite.body.setVelocity(0, 0);
      
      // 播放死亡动画
      this.playAnimation('player_dead');
      
      // 禁用碰撞
      this.sprite.body.enable = false;
      
      // Game Over 逻辑
      this.scene.time.delayedCall(2000, () => {
          // 修复：调用 Scene 的 handleGameOver，而不是不存在的 gameStateManager
          if (this.scene.handleGameOver) {
              this.scene.handleGameOver();
          }
      });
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

