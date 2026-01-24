/**
 * 玩家类
 * 管理玩家角色的状态、移动、攻击和受伤逻辑
 * 使用 Spine 骨骼动画
 */

import { GameConfig } from '../config.js';
import { realmManager } from '../managers/RealmManager.js';

export class Player {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   */
  constructor(scene, x, y) {
    this.scene = scene;
    
    // ========== 从境界系统读取属性 ==========
    const currentRealm = realmManager.getCurrentRealm();
    const realmStats = currentRealm.stats;
    
    // 凡心 (生命值) - 使用境界数据，如果没有则使用默认配置
    this.maxHealth = realmStats.health || GameConfig.PLAYER.MAX_HEALTH;
    this.health = this.maxHealth;
    
    // 喵法 (基础伤害) - 存储用于后续计算
    this.baseDamage = realmStats.damage || 10;
    
    // 灵动 (移动速度) - 存储用于移动计算
    this.baseSpeed = realmStats.speed || GameConfig.PLAYER.SPEED;
    
    // 境界倍率 (用于最终伤害计算)
    this.realmMultiplier = currentRealm.multiplier || 1.0;
    
    console.log(`[Player] 境界属性初始化: 凡心=${this.maxHealth}, 喵法=${this.baseDamage}, 灵动=${this.baseSpeed}, 倍率=${this.realmMultiplier}`);
    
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
    
    // ========== Spine 角色创建 ==========
    // 创建 Spine 对象 (Phaser 3.55.2 SpinePlugin 语法)
    this.spineScale = 0.4; // 保存缩放值以便翻转时使用
    this.spineObject = scene.add.spine(x, y, 'hero_spine', 'stand', true);
    this.spineObject.setScale(this.spineScale); // 缩放到合适大小，与怪物匹配
    
    // 设置动画混合时间（使动画切换更平滑）
    this.spineObject.setMix('stand', 'run', 0.2);
    this.spineObject.setMix('run', 'stand', 0.2);
    this.spineObject.setMix('stand', 'attack', 0.1);
    this.spineObject.setMix('attack', 'stand', 0.2);
    this.spineObject.setMix('run', 'attack', 0.1);
    this.spineObject.setMix('attack', 'run', 0.2);
    this.spineObject.setMix('stand', 'dead', 0.1);
    this.spineObject.setMix('run', 'dead', 0.1);
    this.spineObject.setMix('attack', 'dead', 0.1);
    // 受击动画混合
    this.spineObject.setMix('stand', 'hurt', 0.05);
    this.spineObject.setMix('run', 'hurt', 0.05);
    this.spineObject.setMix('attack', 'hurt', 0.05);
    this.spineObject.setMix('hurt', 'stand', 0.15);
    this.spineObject.setMix('hurt', 'run', 0.15);
    this.spineObject.setMix('hurt', 'dead', 0.1);
    // 技能动画混合
    this.spineObject.setMix('stand', 'skill', 0.1);
    this.spineObject.setMix('run', 'skill', 0.1);
    this.spineObject.setMix('skill', 'stand', 0.2);
    this.spineObject.setMix('skill', 'run', 0.2);
    this.spineObject.setMix('skill', 'dead', 0.1);
    this.spineObject.setMix('skill', 'hurt', 0.05);
    
    // 创建不可见的物理容器（用于碰撞检测）
    // Spine 对象本身没有物理 Body，需要借助一个容器
    this.physicsContainer = scene.add.circle(x, y, GameConfig.PLAYER.RADIUS, 0x000000, 0);
    scene.physics.add.existing(this.physicsContainer);
    this.physicsContainer.body.setCircle(GameConfig.PLAYER.RADIUS);
    
    // 为了兼容现有代码，创建一个 sprite 代理对象
    // 让 this.sprite 指向物理容器的 body，方便其他模块访问位置
    this.sprite = this.physicsContainer;
    this.sprite.texture = { key: 'hero_spine' }; // 兼容残影创建
    
    // 初始动画状态
    this.currentAnimation = 'stand';
    this.isAttacking = false;
    this.isHurt = false;       // 受击状态标记
    this.isUsingSkill = false; // 技能释放状态标记
    this.isDead = false;
    this.facingRight = true;   // 默认朝右
    
    // 初始属性 (使用境界数据)
    this.moveSpeed = this.baseSpeed;
    this.hp = this.maxHealth;
    this.maxHp = this.maxHealth;
    
    // 技能系统状态
    this.unlockedSkills = {
        melee: true, // 初始只有普攻
        fireball: false, // 需升级解锁
        orbit: false // 需升级解锁
    };
    
    // 攻击冷却
    this.lastAttackTime = 0;
    this.attackCooldown = 500; // ms
    
    // 普攻计数器（用于触发重箭）
    this.basicAttackCount = 0;
    
    // 添加视觉指示器（一个小三角形指向鼠标方向）
    this.directionIndicator = scene.add.triangle(
      x, y,
      0, -8,    // 顶点
      -4, 4,    // 左下
      4, 4,     // 右下
      0xffffff  // 白色
    );
    
    // 监听动画完成事件 (Phaser 3.55.2 SpinePlugin 语法)
    this.spineObject.on('complete', (entry) => {
        const animName = entry.animation.name;
        
        // 攻击动画完成
        if (animName === 'attack') {
            this.isAttacking = false;
            // 恢复之前的动画
            if (this.isMoving) {
                this.playSpineAnimation('run', true);
            } else {
                this.playSpineAnimation('stand', true);
            }
        }
        
        // 受击动画完成
        if (animName === 'hurt') {
            this.isHurt = false;
            // 恢复之前的动画（如果没有死亡）
            if (!this.isDead) {
                if (this.isMoving) {
                    this.playSpineAnimation('run', true);
                } else {
                    this.playSpineAnimation('stand', true);
                }
            }
        }
        
        // 技能动画完成
        if (animName === 'skill') {
            this.isUsingSkill = false;
            // 恢复之前的动画（如果没有死亡）
            if (!this.isDead) {
                if (this.isMoving) {
                    this.playSpineAnimation('run', true);
                } else {
                    this.playSpineAnimation('stand', true);
                }
            }
        }
    });
    
    // 移动状态标记
    this.isMoving = false;
  }
  
  /**
   * 播放 Spine 动画
   * @param {string} animName - 动画名称 (stand, run, attack, hurt, dead)
   * @param {boolean} loop - 是否循环播放
   */
  playSpineAnimation(animName, loop = true) {
      // 避免重复设置相同动画（attack 和 hurt 允许重复触发）
      if (this.currentAnimation === animName && animName !== 'attack' && animName !== 'hurt') {
          return;
      }
      
      this.currentAnimation = animName;
      // Phaser 3.55.2 SpinePlugin 使用 play() 方法
      this.spineObject.play(animName, loop);
  }
  
  /**
   * 播放受击动画
   * 优先级：dead > hurt > attack > run > stand
   */
  playHurtAnimation() {
      // 死亡状态不播放受击动画
      if (this.isDead) return;
      
      this.isHurt = true;
      this.isAttacking = false; // 受击打断攻击
      
      // 播放受击动画（不循环）
      this.playSpineAnimation('hurt', false);
      
      // 安全保护：如果动画完成事件没有触发，300ms后自动重置isHurt
      // 这可以防止玩家被永久锁定在无法攻击的状态
      if (this.hurtSafetyTimer) {
          this.hurtSafetyTimer.remove();
      }
      this.hurtSafetyTimer = this.scene.time.delayedCall(300, () => {
          if (this.isHurt && !this.isDead) {
              this.isHurt = false;
              // 恢复动画
              if (this.isMoving) {
                  this.playSpineAnimation('run', true);
              } else {
                  this.playSpineAnimation('stand', true);
              }
          }
      });
  }
  
  /**
   * 播放技能动画
   * 在技能释放期间阻止普攻
   */
  playSkillAnimation() {
      // 死亡状态不播放技能动画
      if (this.isDead) return;
      
      this.isUsingSkill = true;
      this.isAttacking = false; // 技能打断普攻
      
      // 播放技能动画（不循环）
      this.playSpineAnimation('skill', false);
      
      // 安全保护：如果动画完成事件没有触发，800ms后自动重置isUsingSkill
      if (this.skillSafetyTimer) {
          this.skillSafetyTimer.remove();
      }
      this.skillSafetyTimer = this.scene.time.delayedCall(800, () => {
          if (this.isUsingSkill && !this.isDead) {
              this.isUsingSkill = false;
              // 恢复动画
              if (this.isMoving) {
                  this.playSpineAnimation('run', true);
              } else {
                  this.playSpineAnimation('stand', true);
              }
          }
      });
  }
  /**
   * 获取子弹发射位置（从角色胸口位置）
   * @returns {{x: number, y: number}} 发射位置的世界坐标
   */
  getProjectileSpawnPosition() {
      // 使用角色中心位置，根据朝向偏移
      // 向上偏移（胸口高度），向前偏移（手臂位置）
      const offsetY = -35; // 向上偏移35像素（约胸口位置）
      const offsetX = this.facingRight ? 15 : -15; // 根据朝向左右偏移
      
      return {
          x: this.physicsContainer.x + offsetX,
          y: this.physicsContainer.y + offsetY
      };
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
        // 同步 Spine 对象位置
        this.syncSpinePosition();
        return; // 冲刺期间不能控制移动和射击
    }
    
    // 如果正在攻击，限制移动（或减速）
    if (this.isAttacking) {
        // 普攻时定身
        this.physicsContainer.body.setVelocity(0, 0);
    } else {
        // 处理移动输入（技能释放期间也可以移动）
        this.handleMovement(cursors, wasd);
    }
    
    // 处理攻击 (左键普攻)
    if (pointer.isDown) {
        this.attemptAttack(time, pointer);
    }
    
    // 处理朝向鼠标
    this.handleRotation(pointer);
    
    // 处理自动攻击 (技能)
    if (projectileManager && this.unlockedSkills.fireball) {
      this.handleAutoAttack(time, pointer, projectileManager);
    }

    // 同步 Spine 对象位置到物理容器
    this.syncSpinePosition();

    // Y-Sorting: 深度随 Y 坐标变化
    this.spineObject.setDepth(this.physicsContainer.y);
    if (this.directionIndicator) {
        // 指示器放在角色脚下，深度比角色低一点，避免遮挡
        this.directionIndicator.setDepth(this.physicsContainer.y - 1);
    }
  }

  /**
   * 同步 Spine 对象位置到物理容器
   */
  syncSpinePosition() {
      this.spineObject.setPosition(this.physicsContainer.x, this.physicsContainer.y);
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
          this.physicsContainer.body.setVelocity(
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
          this.physicsContainer.body.setVelocity(0, 0);
          
          return;
      }
      
      // 强制维持冲刺速度（防止被物理碰撞或其他因素改变）
      this.physicsContainer.body.setVelocity(
          this.dashDirection.x * GameConfig.PLAYER.DASH_SPEED,
          this.dashDirection.y * GameConfig.PLAYER.DASH_SPEED
      );

      // 生成残影 (使用 Spine 快照)
      if (time - this.lastGhostTime >= GameConfig.PLAYER.DASH_GHOST_INTERVAL) {
          this.createDashGhost();
          this.lastGhostTime = time;
      }
  }

  createDashGhost() {
      // 使用 Spine 残影效果（与精英怪一致）
      const x = this.physicsContainer.x;
      const y = this.physicsContainer.y;
      
      // 创建残影 Spine 对象
      const afterimage = this.scene.add.spine(x, y, 'hero_spine', this.currentAnimation, false);
      afterimage.setScale(this.facingRight ? this.spineScale : -this.spineScale, this.spineScale);
      afterimage.setAlpha(0.5);
      afterimage.setDepth(y - 10);
      
      // 创建蓝色光晕覆盖
      const glow = this.scene.add.graphics();
      glow.fillStyle(0x3498db, 0.3);
      glow.fillCircle(x, y, 25);
      glow.setDepth(y - 11);
      
      // 淡出动画
      this.scene.tweens.add({
          targets: [afterimage, glow],
          alpha: 0,
          duration: 250,
          ease: 'Power2',
          onComplete: () => {
              afterimage.destroy();
              glow.destroy();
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
        this.physicsContainer.x,
        this.physicsContainer.y,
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
      this.physicsContainer.x,
      this.physicsContainer.y,
      pointer.worldX,
      pointer.worldY
    );
    
    // 旋转方向指示器
    this.directionIndicator.setRotation(angle + Math.PI / 2); // +90度因为三角形默认朝上
    
    // 更新指示器位置（放在角色脚下）
    this.directionIndicator.setPosition(this.physicsContainer.x, this.physicsContainer.y + 25);

    // Spine 对象翻转：使用 setScale 的负值来翻转，保持原有缩放比例
    // 默认朝右，鼠标在左边时翻转
    const shouldFaceLeft = pointer.worldX < this.physicsContainer.x;
    if (shouldFaceLeft && this.facingRight) {
        this.spineObject.setScale(-this.spineScale, this.spineScale);
        this.facingRight = false;
    } else if (!shouldFaceLeft && !this.facingRight) {
        this.spineObject.setScale(this.spineScale, this.spineScale);
        this.facingRight = true;
    }
  }
  
  /**
   * 尝试发起攻击
   * @param {number} time - 当前时间
   * @param {Phaser.Input.Pointer} pointer - 鼠标指针（可选）
   */
  attemptAttack(time, pointer = null) {
      if (time - this.lastAttackTime < this.attackCooldown) return;
      if (this.isAttacking || this.isHurt || this.isUsingSkill) return;
      
      this.isAttacking = true;
      this.lastAttackTime = time;
      
      // 播放攻击动画 (不循环)
      this.playSpineAnimation('attack', false);
      
      // 延迟发射远程子弹（等待拉弓动画约20帧 ≈ 333ms）
      if (pointer) {
          const targetX = pointer.worldX;
          const targetY = pointer.worldY;
          this.scene.time.delayedCall(333, () => {
              // 确保角色还活着且没有被打断
              if (!this.isDead && this.isAttacking) {
                  this.fireBasicAttack(targetX, targetY);
              }
          });
      }
  }

  /**
   * 发射普攻子弹
   * @param {number} targetX - 目标X坐标
   * @param {number} targetY - 目标Y坐标
   */
  fireBasicAttack(targetX, targetY) {
      // 检查是否有 ProjectileManager
      if (!this.scene.projectileManager) {
          console.warn('Player.fireBasicAttack: ProjectileManager 不存在');
          return;
      }
      
      // 获取发射位置（从手臂骨骼）
      const spawnPos = this.getProjectileSpawnPosition();
      
      // 普攻计数器累加
      this.basicAttackCount++;
      
      // 判断是否触发重箭
      const heavyArrowInterval = GameConfig.BASIC_ATTACK.HEAVY_ARROW_INTERVAL || 3;
      const isHeavyArrow = this.basicAttackCount >= heavyArrowInterval;
      
      if (isHeavyArrow) {
          // 重置计数器
          this.basicAttackCount = 0;
          // 发射重箭
          this.fireHeavyArrow(spawnPos.x, spawnPos.y, targetX, targetY);
      } else {
          // 发射普通箭
          this.fireNormalArrow(spawnPos.x, spawnPos.y, targetX, targetY);
      }
  }
  
  /**
   * 发射普通箭矢
   */
  fireNormalArrow(startX, startY, targetX, targetY) {
      const basicAttackConfig = GameConfig.BASIC_ATTACK;
      
      // 计算最终伤害: 基础喵法 * 境界倍率
      const finalDamage = Math.floor(this.baseDamage * this.realmMultiplier);
      
      // 创建普通 Spine 子弹
      this.scene.projectileManager.createSpineProjectile(
          startX,
          startY,
          targetX,
          targetY,
          {
              damage: finalDamage,
              speed: basicAttackConfig.SPEED,
              spineAsset: basicAttackConfig.SPINE_ASSET,
              animName: basicAttackConfig.ANIM_NAME,
              scale: basicAttackConfig.SCALE,
              radius: basicAttackConfig.RADIUS,
              rotationOffset: basicAttackConfig.ROTATION_OFFSET,
              pierce: false,
              pierceCount: 1
          }
      );
  }
  
  /**
   * 发射重箭（每3次普攻触发）
   * 使用 fly_61 特效，更大尺寸，更高伤害，AOE 范围
   */
  fireHeavyArrow(startX, startY, targetX, targetY) {
      const heavyArrowConfig = GameConfig.HEAVY_ARROW;
      if (!heavyArrowConfig) {
          // Fallback: 如果没有重箭配置，使用普通箭放大版
          this.fireNormalArrow(startX, startY, targetX, targetY);
          return;
      }
      
      // 计算重箭伤害: 基础喵法 * 境界倍率 * 重箭伤害倍率
      const baseDamage = Math.floor(this.baseDamage * this.realmMultiplier);
      const finalDamage = Math.floor(baseDamage * (heavyArrowConfig.DAMAGE_MULTIPLIER || 2.5));
      
      console.log(`[Player] 发射重箭! 伤害: ${finalDamage}`);
      
      // 创建重箭 Spine 子弹
      this.scene.projectileManager.createSpineProjectile(
          startX,
          startY,
          targetX,
          targetY,
          {
              damage: finalDamage,
              speed: heavyArrowConfig.SPEED || 400,
              spineAsset: heavyArrowConfig.SPINE_ASSET || 'effect_one',
              animName: heavyArrowConfig.ANIM_NAME || 'fly_61',
              scale: heavyArrowConfig.SCALE || 0.85,
              radius: heavyArrowConfig.RADIUS || 25,
              rotationOffset: heavyArrowConfig.ROTATION_OFFSET || 0,
              pierce: false,
              pierceCount: 1,
              isHeavyArrow: true,           // 标记为重箭
              aoeRadius: heavyArrowConfig.AOE_RADIUS || 50,  // AOE 范围
              screenShake: heavyArrowConfig.SCREEN_SHAKE || true  // 屏幕震动
          }
      );
      
      // 触发屏幕震动效果
      if (heavyArrowConfig.SCREEN_SHAKE && this.scene.cameras && this.scene.cameras.main) {
          this.scene.cameras.main.shake(100, 0.005);
      }
  }

  /**
   * @deprecated 已改为远程攻击，保留此方法用于兼容
   */
  performMeleeAttack() {
      console.warn('performMeleeAttack is deprecated, use fireBasicAttack instead');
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
    const wasMoving = this.isMoving;
    this.isMoving = (velocityX !== 0 || velocityY !== 0);
    
    // 只有在没有攻击和没有使用技能时才切换移动动画
    if (this.isMoving && !this.isAttacking && !this.isUsingSkill) {
        // 移动中播放 Run
        this.playSpineAnimation('run', true);
    } else if (!this.isMoving && !this.isAttacking && !this.isUsingSkill && wasMoving) {
        // 停止移动时切换到站立
        this.playSpineAnimation('stand', true);
    }
    
    // 应用速度 (使用境界的灵动属性)
    this.physicsContainer.body.setVelocity(
      velocityX * this.baseSpeed,
      velocityY * this.baseSpeed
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
        
        // 播放受击动画
        this.playHurtAnimation();
        
        // 实现闪烁效果
        this.startBlinkEffect(time);
    }
  }

  die() {
      if (this.isDead) return;
      this.isDead = true;
      
      // 停止移动
      this.physicsContainer.body.setVelocity(0, 0);
      
      // 播放死亡动画 (不循环)
      this.playSpineAnimation('dead', false);
      
      // 禁用碰撞
      this.physicsContainer.body.enable = false;
      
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
      targets: [this.spineObject, this.directionIndicator],
      alpha: 0.3,
      duration: GameConfig.PLAYER.BLINK_INTERVAL,
      yoyo: true,
      repeat: Math.floor(GameConfig.PLAYER.INVINCIBILITY_DURATION / (GameConfig.PLAYER.BLINK_INTERVAL * 2)) - 1,
      onComplete: () => {
        // 恢复完全不透明
        this.spineObject.alpha = 1;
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
   * 设置玩家可见性（同时控制 Spine 对象和物理容器）
   * @param {boolean} visible - 是否可见
   */
  setVisible(visible) {
    if (this.spineObject) {
      this.spineObject.setVisible(visible);
    }
    if (this.physicsContainer) {
      this.physicsContainer.setVisible(visible);
    }
  }
  
  /**
   * 销毁玩家对象
   */
  destroy() {
    if (this.spineObject) {
      this.spineObject.destroy();
    }
    if (this.physicsContainer) {
      this.physicsContainer.destroy();
    }
    if (this.directionIndicator) {
      this.directionIndicator.destroy();
    }
  }
}
