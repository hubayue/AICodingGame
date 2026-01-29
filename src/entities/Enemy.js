/**
 * Enemy 类
 * 表示追击玩家的敌对妖兽单位
 * 使用 Spine 骨骼动画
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
      }
    }
  };
};

export class Enemy {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} x - 初始 X 坐标
   * @param {number} y - 初始 Y 坐标
   */
  constructor(scene, x, y) {
    this.scene = scene;
    this.health = GameConfig.ENEMY.HEALTH;
    this.isBeingKnockedBack = false;
    this.knockbackEndTime = 0;
    
    // ========== Spine 角色创建 ==========
    this.spineScale = 1; // Spine 缩放比例
    this.spineObject = scene.add.spine(x, y, 'monster_spine', 'run', true);
    this.spineObject.setScale(this.spineScale);
    
    // 设置动画混合时间（使动画切换更平滑）
    this.spineObject.setMix('run', 'attack1', 0.1);
    this.spineObject.setMix('attack1', 'run', 0.2);
    this.spineObject.setMix('run', 'hit2', 0.1);
    this.spineObject.setMix('hit2', 'run', 0.2);
    this.spineObject.setMix('run', 'die', 0.1);
    this.spineObject.setMix('attack1', 'die', 0.1);
    this.spineObject.setMix('hit2', 'die', 0.1);
    
    // 创建不可见的物理容器（用于碰撞检测）
    this.physicsContainer = scene.add.circle(x, y, GameConfig.ENEMY.RADIUS, 0x000000, 0);
    scene.physics.add.existing(this.physicsContainer);
    this.physicsContainer.body.setCircle(GameConfig.ENEMY.RADIUS);
    
    // 为了兼容现有代码，创建一个 sprite 代理对象
    this.sprite = this.physicsContainer;
    
    // 动画状态
    this.currentAnimation = 'run';
    this.isAttacking = false;
    this.isDead = false;
    this.isHit = false; // 受击动画播放中
    this.facingRight = true; // 默认朝右
    
    // 翻转冷却（防止疯狂翻转）
    this.lastFlipTime = 0;
    this.flipCooldown = 200; // 翻转冷却时间（毫秒）
    
    // 攻击距离控制
    this.minAttackDistance = 50; // 最小保持距离（视觉上不会重叠）
    this.attackRange = 60; // 攻击判定范围（大于 minAttackDistance）
    
    // 攻击冷却控制
    this.lastAttackTime = 0;
    this.attackCooldown = 1000; // 攻击冷却时间（毫秒）
    this.hasDealtDamageThisAttack = false; // 本次攻击是否已造成伤害
    
    // 监听动画完成事件
    this.spineObject.on('complete', (entry) => {
      if (entry.animation.name === 'attack1') {
        this.isAttacking = false;
        // 恢复跑步动画
        if (!this.isDead) {
          this.currentAnimation = ''; // 强制重置，确保下次能播放
          this.playSpineAnimation('run', true);
        }
      } else if (entry.animation.name === 'hit2') {
        this.isHit = false;
        // 恢复跑步动画
        if (!this.isDead && !this.isAttacking) {
          this.currentAnimation = ''; // 强制重置，确保下次能播放
          this.playSpineAnimation('run', true);
        }
      } else if (entry.animation.name === 'die') {
        // 死亡动画完成后销毁
        this.destroy();
      }
    });
    
    // 动画安全计时器：防止动画状态卡住
    this.animationSafetyTimer = null;
    
    // ========== 仇恨系统 ==========
    this.threatTarget = null;        // 当前仇恨目标 (召唤物)
    this.threatExpireTime = 0;       // 仇恨过期时间
    this.threatDuration = 3000;      // 仇恨持续时间 (3秒)
  }
  
  /**
   * 播放 Spine 动画
   * @param {string} animName - 动画名称 (run, attack1, hit2, die)
   * @param {boolean} loop - 是否循环播放
   */
  playSpineAnimation(animName, loop = true) {
    // 检查 spineObject 是否有效
    if (!this.spineObject || !this.spineObject.active) {
      return;
    }
    
    if (this.currentAnimation === animName && animName !== 'attack1' && animName !== 'hit2') {
      return; // 避免重复设置相同动画
    }
    
    this.currentAnimation = animName;
    try {
      this.spineObject.play(animName, loop);
    } catch (e) {
      console.warn('Enemy animation play failed:', animName, e);
    }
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

    // 如果正在被击退，检查击退是否结束
    if (this.isBeingKnockedBack) {
      if (time >= this.knockbackEndTime) {
        this.isBeingKnockedBack = false;
      } else {
        // 击退期间不追击
        return;
      }
    }
    
    // 如果正在播放受击动画，不追击
    if (this.isHit) {
      this.physicsContainer.body.setVelocity(0, 0);
      return;
    }
    
    const PhaserLib = getPhaser();
    
    // ========== 仇恨系统：获取当前攻击目标 ==========
    const targetInfo = this.getCurrentTarget(playerX, playerY, time);
    const targetX = targetInfo.x;
    const targetY = targetInfo.y;
    
    // 计算与目标的距离
    const distanceToTarget = PhaserLib.Math.Distance.Between(
      this.physicsContainer.x, this.physicsContainer.y,
      targetX, targetY
    );
    
    // 计算追击目标的角度
    const angle = PhaserLib.Math.Angle.Between(
      this.physicsContainer.x, this.physicsContainer.y,
      targetX, targetY
    );
    
    // 攻击和移动逻辑
    if (distanceToTarget <= this.attackRange) {
      // 在攻击范围内
      
      // 如果太近了，尝试后退保持最小距离
      if (distanceToTarget < this.minAttackDistance) {
        // 向远离目标的方向移动
        const retreatAngle = angle + Math.PI; // 反方向
        const retreatSpeed = GameConfig.ENEMY.SPEED * 0.5; // 后退速度较慢
        this.physicsContainer.body.setVelocity(
          Math.cos(retreatAngle) * retreatSpeed,
          Math.sin(retreatAngle) * retreatSpeed
        );
      } else {
        // 在理想攻击距离，停止移动
        this.physicsContainer.body.setVelocity(0, 0);
      }
      
      // 检查攻击冷却，发起攻击
      if (!this.isAttacking && (time - this.lastAttackTime >= this.attackCooldown)) {
        this.playAttackAnimation();
        this.lastAttackTime = time;
        this.hasDealtDamageThisAttack = false;
        
        // 存储当前攻击的目标 (用于碰撞检测)
        this.currentAttackTarget = targetInfo.target;
      }
    } else {
      // 在攻击范围外，追击目标
      this.physicsContainer.body.setVelocity(
        Math.cos(angle) * GameConfig.ENEMY.SPEED,
        Math.sin(angle) * GameConfig.ENEMY.SPEED
      );
    }
    
    // 面向处理：基于目标位置，并添加翻转冷却防止疯狂翻转
    const shouldFaceRight = targetX > this.physicsContainer.x;
    if (shouldFaceRight !== this.facingRight && time - this.lastFlipTime >= this.flipCooldown) {
      if (shouldFaceRight) {
        // 目标在右边，不翻转（默认朝右）
        this.spineObject.setScale(this.spineScale, this.spineScale);
        this.facingRight = true;
      } else {
        // 目标在左边，翻转
        this.spineObject.setScale(-this.spineScale, this.spineScale);
        this.facingRight = false;
      }
      this.lastFlipTime = time;
    }

    // Y-Sorting
    this.spineObject.setDepth(this.physicsContainer.y);

    // 确保跑步动画循环播放 (防止被其他状态打断后未恢复)
    if (!this.isBeingKnockedBack && !this.isAttacking && !this.isHit && !this.isDead) {
      if (this.currentAnimation !== 'run') {
        this.playSpineAnimation('run', true);
      }
    }
  }
  
  /**
   * 播放攻击动画
   */
  playAttackAnimation() {
    if (this.isDead || this.isAttacking) return;
    
    this.isAttacking = true;
    this.currentAnimation = ''; // 强制重置，确保动画能播放
    this.playSpineAnimation('attack1', false);
    
    // 添加安全计时器，防止动画事件丢失导致卡住
    if (this.animationSafetyTimer) {
      this.scene.time.removeEvent(this.animationSafetyTimer);
    }
    this.animationSafetyTimer = this.scene.time.delayedCall(1500, () => {
      // 如果1.5秒后仍然处于攻击状态，强制重置
      if (this.isAttacking && !this.isDead) {
        console.warn('Enemy attack animation timeout, forcing reset');
        this.isAttacking = false;
        this.currentAnimation = '';
        this.playSpineAnimation('run', true);
      }
    });
  }
  
  /**
   * 受到伤害
   * @param {number} amount - 伤害值
   * @param {object} attacker - 攻击者 (可选，用于仇恨系统)
   * @returns {boolean} 是否被击杀
   */
  takeDamage(amount, attacker = null) {
    // 如果已经死亡，不再受到伤害
    if (this.isDead) return false;

    this.health -= amount;
    
    // 如果攻击者是召唤物，设置仇恨
    if (attacker && attacker.constructor && attacker.constructor.name === 'Summon') {
      this.setThreatTarget(attacker);
    }
    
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
   * 设置仇恨目标
   * @param {object} target - 仇恨目标 (召唤物)
   */
  setThreatTarget(target) {
    if (!target || !target.isAlive) return;
    
    this.threatTarget = target;
    this.threatExpireTime = this.scene.time.now + this.threatDuration;
    // console.log(`[Enemy] 仇恨转移至召唤物`);
  }
  
  /**
   * 清除仇恨目标
   */
  clearThreatTarget() {
    this.threatTarget = null;
    this.threatExpireTime = 0;
  }
  
  /**
   * 获取当前有效的攻击目标坐标
   * @param {number} playerX - 玩家X坐标
   * @param {number} playerY - 玩家Y坐标
   * @param {number} time - 当前时间
   * @returns {{ x: number, y: number, target: object }}
   */
  getCurrentTarget(playerX, playerY, time) {
    // 检查仇恨目标是否有效
    if (this.threatTarget) {
      // 检查仇恨是否过期
      if (time > this.threatExpireTime) {
        this.clearThreatTarget();
      }
      // 检查目标是否还活着
      else if (!this.threatTarget.isAlive || !this.threatTarget.sprite || !this.threatTarget.sprite.active) {
        this.clearThreatTarget();
      }
      else {
        // 返回仇恨目标
        return {
          x: this.threatTarget.sprite.x,
          y: this.threatTarget.sprite.y,
          target: this.threatTarget
        };
      }
    }
    
    // 默认返回玩家
    return { x: playerX, y: playerY, target: null };
  }
  
  /**
   * 播放受击动画
   */
  playHitAnimation() {
    if (this.isDead) return;
    
    this.isHit = true;
    this.currentAnimation = ''; // 强制重置，确保动画能播放
    this.playSpineAnimation('hit2', false);
    
    // 添加安全计时器，防止受击动画卡住
    this.scene.time.delayedCall(600, () => {
      // 如果0.6秒后仍然处于受击状态，强制重置
      if (this.isHit && !this.isDead) {
        console.warn('Enemy hit animation timeout, forcing reset');
        this.isHit = false;
        this.currentAnimation = '';
        if (!this.isAttacking) {
          this.playSpineAnimation('run', true);
        }
      }
    });
    
    // 受击闪白效果 - Spine 对象使用 tint
    if (this.spineObject) {
      // Spine 对象的 tint 可能需要不同处理
      // 简单起见，使用 alpha 闪烁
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
    this.playSpineAnimation('die', false);
    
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
    
    // 标记为击退状态
    this.isBeingKnockedBack = true;
    this.knockbackEndTime = time + 200; // 击退持续 200ms
    
    // 应用击退速度
    const knockbackSpeed = GameConfig.ENEMY.KNOCKBACK_DISTANCE / 0.2; // 200ms 内完成击退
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
}
