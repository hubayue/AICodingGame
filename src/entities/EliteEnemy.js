/**
 * EliteEnemy 类
 * 精英怪物 - 具有瞬移技能的强力敌人
 * 使用 Spine 骨骼动画 (白虎)
 * 
 * 动画列表:
 * - yd: 移动/瞬移准备
 * - gj: 攻击
 * - sj: 受击
 * - sw: 死亡
 */

import { GameConfig } from '../config.js';

// Helper to get Phaser (handles both browser and test environments)
const getPhaser = () => {
  if (typeof Phaser !== 'undefined') {
    return Phaser;
  }
  // Fallback for testing environment
  return {
    Math: {
      Angle: {
        Between: (x1, y1, x2, y2) => Math.atan2(y2 - y1, x2 - x1)
      },
      Distance: {
        Between: (x1, y1, x2, y2) => Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
      }
    }
  };
};

export class EliteEnemy {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   */
  constructor(scene, x, y) {
    this.scene = scene;
    this.config = GameConfig.ELITE_ENEMY;
    this.health = this.config.HEALTH;
    this.maxHealth = this.config.HEALTH;
    this.isBeingKnockedBack = false;
    this.knockbackEndTime = 0;
    this.isElite = true; // 标识为精英怪
    
    // ========== 瞬移技能状态 ==========
    this.lastTeleportTime = 0;
    this.isTeleporting = false;
    this.teleportTarget = null;
    
    // ========== Spine 角色创建 ==========
    this.spineScale = 0.15; // 精英怪缩放比例（调小）
    this.spineObject = scene.add.spine(x, y, 'elite_monster_spine', 'yd', true);
    this.spineObject.setScale(this.spineScale); // 默认朝左，不翻转
    
    // 设置动画混合时间（使动画切换更平滑）
    this.spineObject.setMix('yd', 'gj', 0.1);
    this.spineObject.setMix('gj', 'yd', 0.2);
    this.spineObject.setMix('yd', 'sj', 0.1);
    this.spineObject.setMix('sj', 'yd', 0.2);
    this.spineObject.setMix('yd', 'sw', 0.1);
    this.spineObject.setMix('gj', 'sw', 0.1);
    this.spineObject.setMix('sj', 'sw', 0.1);
    
    // 创建不可见的物理容器（用于碰撞检测）
    this.physicsContainer = scene.add.circle(x, y, this.config.RADIUS, 0x000000, 0);
    scene.physics.add.existing(this.physicsContainer);
    this.physicsContainer.body.setCircle(this.config.RADIUS);
    
    // 为了兼容现有代码，创建一个 sprite 代理对象
    this.sprite = this.physicsContainer;
    
    // 动画状态
    this.currentAnimation = 'yd';
    this.isAttacking = false;
    this.isDead = false;
    this.isHit = false; // 受击动画播放中
    this.facingRight = false; // 默认朝左（Spine动画默认朝向）
    
    // 翻转冷却（防止疯狂翻转）
    this.lastFlipTime = 0;
    this.flipCooldown = 200; // 翻转冷却时间（毫秒）
    
    // 攻击距离控制
    this.minAttackDistance = 60; // 最小保持距离（视觉上不会重叠）
    this.attackRange = 80; // 攻击判定范围（精英怪攻击范围更大）
    
    // 攻击冷却控制
    this.lastAttackTime = 0;
    this.attackCooldown = 1200; // 攻击冷却时间（毫秒，精英怪攻击较慢）
    this.hasDealtDamageThisAttack = false; // 本次攻击是否已造成伤害
    
    // 动画速度控制
    this.normalAnimSpeed = 1.5;      // 正常移动动画速度
    this.teleportPrepAnimSpeed = 3.0; // 瞬移准备动画速度
    this.spineObject.timeScale = this.normalAnimSpeed;
    
    // 监听动画完成事件
    this.spineObject.on('complete', (entry) => {
      if (entry.animation.name === 'gj') {
        this.isAttacking = false;
        // 恢复移动动画
        if (!this.isDead) {
          this.playSpineAnimation('yd', true);
        }
      } else if (entry.animation.name === 'sj') {
        this.isHit = false;
        // 恢复移动动画
        if (!this.isDead && !this.isAttacking) {
          this.playSpineAnimation('yd', true);
        }
      } else if (entry.animation.name === 'sw') {
        // 死亡动画完成后销毁
        this.destroy();
      }
    });
  }
  
  /**
   * 播放 Spine 动画
   * @param {string} animName - 动画名称 (yd, gj, sj, sw)
   * @param {boolean} loop - 是否循环播放
   */
  playSpineAnimation(animName, loop = true) {
    if (this.currentAnimation === animName && animName !== 'gj' && animName !== 'sj') {
      return; // 避免重复设置相同动画
    }
    
    this.currentAnimation = animName;
    this.spineObject.play(animName, loop);
  }
  
  /**
   * 同步 Spine 对象位置到物理容器
   */
  syncSpinePosition() {
    if (this.spineObject && this.physicsContainer) {
      this.spineObject.setPosition(this.physicsContainer.x, this.physicsContainer.y);
    }
  }
  
  /**
   * 检查敌人是否存活/活跃
   */
  get active() {
    return this.physicsContainer && this.physicsContainer.active && !this.isDead;
  }
  
  /**
   * 更新敌人状态
   * @param {number} playerX - 玩家 X 坐标
   * @param {number} playerY - 玩家 Y 坐标
   * @param {number} time - 当前游戏时间
   */
  update(playerX, playerY, time) {
    // 如果死亡或未激活，不更新
    if (this.isDead || !this.active) return;

    // 同步 Spine 位置
    this.syncSpinePosition();

    // 如果正在瞬移，不执行其他逻辑
    if (this.isTeleporting) {
      return;
    }

    // 如果正在被击退，检查击退是否结束
    if (this.isBeingKnockedBack) {
      if (time >= this.knockbackEndTime) {
        this.isBeingKnockedBack = false;
      } else {
        // 击退期间不追击玩家
        return;
      }
    }
    
    // 如果正在播放受击动画，不追击
    if (this.isHit) {
      this.physicsContainer.body.setVelocity(0, 0);
      return;
    }
    
    const PhaserLib = getPhaser();
    
    // 计算与玩家的距离
    const distanceToPlayer = PhaserLib.Math.Distance.Between(
      this.physicsContainer.x, this.physicsContainer.y,
      playerX, playerY
    );
    
    // 检查是否可以瞬移
    const teleportConfig = this.config.TELEPORT;
    const canTeleport = time - this.lastTeleportTime >= teleportConfig.COOLDOWN;
    
    if (canTeleport && !this.isAttacking) {
      // 判断是否需要瞬移
      if (distanceToPlayer <= teleportConfig.MAX_DISTANCE && distanceToPlayer >= teleportConfig.MIN_DISTANCE) {
        // 在攻击范围内，瞬移到玩家身边攻击
        this.executeTeleport(playerX, playerY, time, true);
        return;
      } else if (distanceToPlayer > teleportConfig.DETECTION_RANGE) {
        // 玩家太远，追击瞬移（向玩家方向瞬移最大距离）
        this.executeChaseTeleport(playerX, playerY, time);
        return;
      }
    }
    
    // 普通追击玩家（添加分离行为防止堆叠）
    const angle = PhaserLib.Math.Angle.Between(
      this.physicsContainer.x, this.physicsContainer.y,
      playerX, playerY
    );
    
    // 计算分离力（避免与其他精英怪重叠）
    const separationForce = this.calculateSeparationForce();
    
    // 攻击和移动逻辑
    if (distanceToPlayer <= this.attackRange) {
      // 在攻击范围内
      
      // 如果太近了，尝试后退保持最小距离
      if (distanceToPlayer < this.minAttackDistance) {
        // 向远离玩家的方向移动
        const retreatAngle = angle + Math.PI; // 反方向
        const retreatSpeed = this.config.SPEED * 0.5; // 后退速度较慢
        this.physicsContainer.body.setVelocity(
          Math.cos(retreatAngle) * retreatSpeed + separationForce.x,
          Math.sin(retreatAngle) * retreatSpeed + separationForce.y
        );
      } else {
        // 在理想攻击距离，停止移动
        this.physicsContainer.body.setVelocity(separationForce.x, separationForce.y);
      }
      
      // 检查攻击冷却，发起攻击
      if (!this.isAttacking && (time - this.lastAttackTime >= this.attackCooldown)) {
        this.playAttackAnimation();
        this.lastAttackTime = time;
        this.hasDealtDamageThisAttack = false;
      }
    } else if (distanceToPlayer <= this.minAttackDistance + 20) {
      // 太近了，只应用分离力，不追击
      this.physicsContainer.body.setVelocity(
        separationForce.x,
        separationForce.y
      );
    } else {
      // 在攻击范围外，追击玩家
      const baseVelX = Math.cos(angle) * this.config.SPEED;
      const baseVelY = Math.sin(angle) * this.config.SPEED;
      
      this.physicsContainer.body.setVelocity(
        baseVelX + separationForce.x,
        baseVelY + separationForce.y
      );
    }
    
    // 面向处理：基于玩家位置，并添加翻转冷却防止疯狂翻转
    const shouldFaceRight = playerX > this.physicsContainer.x;
    if (shouldFaceRight !== this.facingRight && time - this.lastFlipTime >= this.flipCooldown) {
      if (shouldFaceRight) {
        // 玩家在右边，翻转（因为默认朝左）
        this.spineObject.setScale(-this.spineScale, this.spineScale);
        this.facingRight = true;
      } else {
        // 玩家在左边，不翻转（默认朝左）
        this.spineObject.setScale(this.spineScale, this.spineScale);
        this.facingRight = false;
      }
      this.lastFlipTime = time;
    }

    // Y-Sorting
    this.spineObject.setDepth(this.physicsContainer.y);

    // 确保移动动画循环播放
    if (!this.isBeingKnockedBack && !this.isAttacking && !this.isHit && !this.isDead) {
      if (this.currentAnimation !== 'yd') {
        this.playSpineAnimation('yd', true);
      }
    }
  }
  
  /**
   * 执行瞬移攻击
   * @param {number} targetX - 目标 X 坐标
   * @param {number} targetY - 目标 Y 坐标
   * @param {number} time - 当前时间
   * @param {boolean} willAttack - 瞬移后是否攻击
   */
  executeTeleport(targetX, targetY, time, willAttack = false) {
    this.isTeleporting = true;
    this.lastTeleportTime = time;
    
    const startX = this.physicsContainer.x;
    const startY = this.physicsContainer.y;
    
    // 计算瞬移目标位置（靠近玩家但保持一定距离）
    const PhaserLib = getPhaser();
    const angle = PhaserLib.Math.Angle.Between(startX, startY, targetX, targetY);
    const distance = PhaserLib.Math.Distance.Between(startX, startY, targetX, targetY);
    
    // 瞬移到玩家身边（保持攻击距离）
    const teleportDistance = Math.max(0, distance - this.config.TELEPORT.ATTACK_RANGE);
    const endX = startX + Math.cos(angle) * teleportDistance;
    const endY = startY + Math.sin(angle) * teleportDistance;
    
    // 停止移动
    this.physicsContainer.body.setVelocity(0, 0);
    
    // 播放移动动画（瞬移准备）- 加快动画速度
    this.spineObject.timeScale = this.teleportPrepAnimSpeed;
    this.playSpineAnimation('yd', true);
    
    // 创建瞬移前的粒子效果
    this.createTeleportParticles(startX, startY);
    
    // 创建残影效果
    this.createAfterimages(startX, startY, endX, endY);
    
    // 短暂延迟后执行瞬移
    this.scene.time.delayedCall(100, () => {
      if (this.isDead || !this.physicsContainer) return;
      
      // 瞬间移动到目标位置
      this.physicsContainer.setPosition(endX, endY);
      this.syncSpinePosition();
      
      // 更新朝向（Spine默认朝左）
      if (targetX > endX) {
        // 目标在右边，翻转
        this.spineObject.setScale(-this.spineScale, this.spineScale);
        this.facingRight = true;
      } else {
        // 目标在左边，不翻转
        this.spineObject.setScale(this.spineScale, this.spineScale);
        this.facingRight = false;
      }
      
      // 创建瞬移后的粒子效果
      this.createTeleportParticles(endX, endY);
      
      // 如果需要攻击
      if (willAttack) {
        this.playAttackAnimation();
      }
      
      // 恢复正常动画速度
      this.spineObject.timeScale = this.normalAnimSpeed;
      
      this.isTeleporting = false;
    });
  }
  
  /**
   * 执行追击瞬移（向玩家方向瞬移最大距离）
   * @param {number} playerX - 玩家 X 坐标
   * @param {number} playerY - 玩家 Y 坐标
   * @param {number} time - 当前时间
   */
  executeChaseTeleport(playerX, playerY, time) {
    this.isTeleporting = true;
    this.lastTeleportTime = time;
    
    const startX = this.physicsContainer.x;
    const startY = this.physicsContainer.y;
    
    const PhaserLib = getPhaser();
    const angle = PhaserLib.Math.Angle.Between(startX, startY, playerX, playerY);
    
    // 向玩家方向瞬移最大距离
    const endX = startX + Math.cos(angle) * this.config.TELEPORT.MAX_DISTANCE;
    const endY = startY + Math.sin(angle) * this.config.TELEPORT.MAX_DISTANCE;
    
    // 停止移动
    this.physicsContainer.body.setVelocity(0, 0);
    
    // 播放移动动画 - 加快动画速度
    this.spineObject.timeScale = this.teleportPrepAnimSpeed;
    this.playSpineAnimation('yd', true);
    
    // 创建瞬移前的粒子效果
    this.createTeleportParticles(startX, startY);
    
    // 创建残影效果
    this.createAfterimages(startX, startY, endX, endY);
    
    // 短暂延迟后执行瞬移
    this.scene.time.delayedCall(100, () => {
      if (this.isDead || !this.physicsContainer) return;
      
      // 瞬间移动到目标位置
      this.physicsContainer.setPosition(endX, endY);
      this.syncSpinePosition();
      
      // 更新朝向（Spine默认朝左）
      if (playerX > endX) {
        // 玩家在右边，翻转
        this.spineObject.setScale(-this.spineScale, this.spineScale);
        this.facingRight = true;
      } else {
        // 玩家在左边，不翻转
        this.spineObject.setScale(this.spineScale, this.spineScale);
        this.facingRight = false;
      }
      
      // 创建瞬移后的粒子效果
      this.createTeleportParticles(endX, endY);
      
      // 恢复正常动画速度
      this.spineObject.timeScale = this.normalAnimSpeed;
      
      this.isTeleporting = false;
    });
  }
  
  /**
   * 创建残影效果
   * @param {number} startX - 起始 X 坐标
   * @param {number} startY - 起始 Y 坐标
   * @param {number} endX - 结束 X 坐标
   * @param {number} endY - 结束 Y 坐标
   */
  createAfterimages(startX, startY, endX, endY) {
    const afterimageConfig = this.config.TELEPORT.AFTERIMAGE;
    const count = afterimageConfig.COUNT;
    
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1); // 0 到 1 的插值
      const x = startX + (endX - startX) * t;
      const y = startY + (endY - startY) * t;
      
      // 延迟创建每个残影
      this.scene.time.delayedCall(afterimageConfig.INTERVAL * i, () => {
        this.createSingleAfterimage(x, y, afterimageConfig);
      });
    }
  }
  
  /**
   * 创建单个残影
   * @param {number} x - X 坐标
   * @param {number} y - Y 坐标
   * @param {object} config - 残影配置
   */
  createSingleAfterimage(x, y, config) {
    if (this.isDead) return;
    
    // 创建残影 Spine 对象（Spine默认朝左，所以facingRight时要翻转）
    const afterimage = this.scene.add.spine(x, y, 'elite_monster_spine', 'yd', false);
    afterimage.setScale(this.facingRight ? -this.spineScale : this.spineScale, this.spineScale);
    afterimage.setAlpha(config.ALPHA_START);
    afterimage.setDepth(y - 10);
    
    // 添加紫色调
    // Spine 对象可能不支持 tint，使用透明度和后处理
    
    // 创建紫色光晕覆盖
    const glow = this.scene.add.graphics();
    glow.fillStyle(config.TINT, 0.3);
    glow.fillCircle(x, y, this.config.RADIUS * 1.2);
    glow.setDepth(y - 11);
    
    // 淡出动画
    this.scene.tweens.add({
      targets: [afterimage, glow],
      alpha: 0,
      duration: config.FADE_DURATION,
      ease: 'Power2',
      onComplete: () => {
        afterimage.destroy();
        glow.destroy();
      }
    });
  }
  
  /**
   * 创建瞬移粒子效果
   * @param {number} x - X 坐标
   * @param {number} y - Y 坐标
   */
  createTeleportParticles(x, y) {
    const particleConfig = this.config.TELEPORT.PARTICLE;
    
    // 创建多个粒子
    for (let i = 0; i < particleConfig.COUNT; i++) {
      const angle = (Math.PI * 2 / particleConfig.COUNT) * i;
      const particle = this.scene.add.circle(x, y, 4, particleConfig.COLOR, 0.8);
      particle.setDepth(y + 100);
      
      // 粒子飞散动画
      const targetX = x + Math.cos(angle) * particleConfig.SPEED;
      const targetY = y + Math.sin(angle) * particleConfig.SPEED;
      
      this.scene.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: 0.2,
        duration: particleConfig.LIFESPAN,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      });
    }
    
    // 中心爆炸光环
    const ring = this.scene.add.circle(x, y, 10, particleConfig.COLOR, 0.5);
    ring.setDepth(y + 99);
    
    this.scene.tweens.add({
      targets: ring,
      scale: 4,
      alpha: 0,
      duration: 300,
      ease: 'Power2',
      onComplete: () => ring.destroy()
    });
  }
  
  /**
   * 播放攻击动画
   */
  playAttackAnimation() {
    if (this.isDead || this.isAttacking) return;
    
    this.isAttacking = true;
    this.playSpineAnimation('gj', false);
    
    // 安全超时：如果动画完成事件没有触发，强制重置攻击状态
    this.scene.time.delayedCall(1000, () => {
      if (this.isAttacking && !this.isDead) {
        this.isAttacking = false;
        this.playSpineAnimation('yd', true);
      }
    });
  }
  
  /**
   * 受到伤害
   * @param {number} amount - 伤害值
   * @returns {boolean} 是否被击杀
   */
  takeDamage(amount) {
    // 如果已经死亡，不再受到伤害
    if (this.isDead) return false;

    this.health -= amount;
    
    if (this.health <= 0) {
      // 直接播放死亡动画，不播放受击动画
      this.playDeathAnimation();
      return true; // 返回是否被击杀
    }
    
    // 播放受击动画
    this.playHitAnimation();
    
    return false;
  }
  
  /**
   * 播放受击动画
   */
  playHitAnimation() {
    if (this.isDead) return;
    
    this.isHit = true;
    this.playSpineAnimation('sj', false);
    
    // 受击闪白效果
    if (this.spineObject) {
      this.scene.tweens.add({
        targets: this.spineObject,
        alpha: 0.5,
        duration: 50,
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          if (this.spineObject) {
            this.spineObject.alpha = 1;
          }
        }
      });
    }
    
    // 安全超时：如果动画完成事件没有触发，强制重置受击状态
    this.scene.time.delayedCall(500, () => {
      if (this.isHit && !this.isDead) {
        this.isHit = false;
        if (!this.isAttacking) {
          this.playSpineAnimation('yd', true);
        }
      }
    });
  }
  
  /**
   * 播放死亡动画并销毁
   */
  playDeathAnimation() {
    if (this.isDead) return;
    
    this.isDead = true;
    
    // 停止移动和碰撞
    if (this.physicsContainer && this.physicsContainer.body) {
      this.physicsContainer.body.stop();
      this.physicsContainer.body.checkCollision.none = true;
    }
    
    // 播放死亡动画
    this.playSpineAnimation('sw', false);
    
    // 死亡动画完成后会在 complete 事件中调用 destroy
  }
  
  /**
   * 击退效果
   * @param {number} fromX - 击退来源 X 坐标
   * @param {number} fromY - 击退来源 Y 坐标
   * @param {number} time - 当前游戏时间
   */
  knockback(fromX, fromY, time) {
    const PhaserLib = getPhaser();
    
    // 计算击退方向（远离来源）
    const angle = PhaserLib.Math.Angle.Between(
      fromX, fromY,
      this.physicsContainer.x, this.physicsContainer.y
    );
    
    // 标记为击退状态（精英怪击退时间更短）
    this.isBeingKnockedBack = true;
    this.knockbackEndTime = time + 100; // 击退持续 100ms
    
    // 应用击退速度（精英怪击退距离更小）
    const knockbackSpeed = this.config.KNOCKBACK_DISTANCE / 0.1;
    this.physicsContainer.body.setVelocity(
      Math.cos(angle) * knockbackSpeed,
      Math.sin(angle) * knockbackSpeed
    );
  }
  
  /**
   * 销毁敌人
   */
  destroy() {
    if (this.spineObject) {
      this.spineObject.destroy();
      this.spineObject = null;
    }
    if (this.physicsContainer) {
      this.physicsContainer.destroy();
      this.physicsContainer = null;
    }
    this.sprite = null;
  }
  
  /**
   * 计算分离力（避免与其他精英怪重叠）
   * @returns {{x: number, y: number}} 分离力向量
   */
  calculateSeparationForce() {
    const separationRadius = 100; // 分离半径
    const separationStrength = 80; // 分离力度
    let forceX = 0;
    let forceY = 0;
    
    // 获取所有精英怪
    if (!this.scene.enemyManager) return { x: 0, y: 0 };
    
    const elites = this.scene.enemyManager.getEliteEnemies();
    const PhaserLib = getPhaser();
    
    for (const other of elites) {
      if (other === this || !other.active) continue;
      
      const dist = PhaserLib.Math.Distance.Between(
        this.physicsContainer.x, this.physicsContainer.y,
        other.physicsContainer.x, other.physicsContainer.y
      );
      
      if (dist < separationRadius && dist > 0) {
        // 计算远离方向
        const angle = PhaserLib.Math.Angle.Between(
          other.physicsContainer.x, other.physicsContainer.y,
          this.physicsContainer.x, this.physicsContainer.y
        );
        
        // 距离越近，分离力越大
        const strength = (1 - dist / separationRadius) * separationStrength;
        forceX += Math.cos(angle) * strength;
        forceY += Math.sin(angle) * strength;
      }
    }
    
    return { x: forceX, y: forceY };
  }
}
