/**
 * Summon - 灵猫分身实体类
 * 
 * 召唤出的友方NPC，拥有独立的等级系统，通过击杀敌人获得经验升级
 * 
 * 等级机制：
 * - Lv1: 基础能力
 * - Lv2: +20%攻击力, +15%移速, 自动召唤第2只灵猫
 * - Lv3: +40%攻击力, +30%移速, 攻击附带减速, 自动召唤第3只灵猫
 * - Lv4: +60%攻击力, 其中1只获得"九命"被动（死后复活）
 * 
 * AI行为优先级：
 * 1. 索敌攻击 - 范围内有敌人时追击并攻击
 * 2. 追击目标 - 向目标敌人移动
 * 3. 跟随玩家 - 返回玩家身边（环绕站位）
 * 4. 待机 - 播放待机动画
 */

import { GameConfig } from '../config.js';

export class Summon {
    /**
     * @param {Phaser.Scene} scene - 场景实例
     * @param {number} x - 初始X坐标
     * @param {number} y - 初始Y坐标
     * @param {number} index - 召唤物索引(用于环绕站位计算)
     * @param {boolean} hasNineLives - 是否拥有九命被动
     */
    constructor(scene, x, y, index = 0, hasNineLives = false) {
        this.scene = scene;
        this.index = index;
        this.hasNineLives = hasNineLives;
        this.nineLivesUsed = false; // 九命是否已触发过
        
        const config = GameConfig.SUMMON;
        const catConfig = config.CAT;
        
        // 基础属性
        this.maxHealth = catConfig.HEALTH;
        this.health = this.maxHealth;
        this.baseDamage = catConfig.DAMAGE;
        this.baseSpeed = catConfig.SPEED;
        this.attackRange = catConfig.ATTACK_RANGE;
        this.attackCooldown = catConfig.ATTACK_COOLDOWN;
        this.detectionRange = catConfig.DETECTION_RANGE;
        this.followDistance = catConfig.FOLLOW_DISTANCE;
        this.returnDistance = catConfig.RETURN_DISTANCE;
        this.radius = catConfig.RADIUS;
        
        // 等级经验系统 (共享于所有灵猫)
        // 注意：经验由 SummonManager 统一管理
        
        // 当前等级加成 (由外部设置)
        this.level = 1;
        this.damageMultiplier = 1.0;
        this.speedMultiplier = 1.0;
        this.slowEffect = 0;
        
        // 状态
        this.isAlive = true;
        this.isAttacking = false;
        this.isDying = false;
        this.isReviving = false;
        this.isInvincible = false;
        this.lastAttackTime = 0;
        this.currentTarget = null;
        this.currentAnimation = '';
        
        // AI状态
        this.aiState = 'idle'; // idle, follow, chase, attack
        
        // 创建物理精灵 (用于碰撞检测)
        this.sprite = scene.physics.add.sprite(x, y, null);
        this.sprite.setVisible(false);
        this.sprite.body.setCircle(this.radius);
        this.sprite.body.setOffset(-this.radius, -this.radius);
        this.sprite.setDepth(y);
        
        // 创建 Spine 动画对象
        this.spineObject = null;
        this.createSpineObject(x, y, config);
        
        // 九命被动标识
        if (this.hasNineLives) {
            this.createNineLivesIndicator();
        }
        
        // 播放召唤特效
        this.playSpawnEffect(x, y);
    }
    
    /**
     * 创建 Spine 动画对象
     */
    createSpineObject(x, y, config) {
        try {
            // 保存缩放值以便翻转时使用
            this.spineScale = config.SCALE;
            
            this.spineObject = this.scene.add.spine(
                x, y,
                config.SPINE_ASSET,
                config.ANIMATIONS.STAND,
                true
            );
            this.spineObject.setScale(this.spineScale);
            this.spineObject.setDepth(y);
            this.currentAnimation = config.ANIMATIONS.STAND;
            
            console.log(`[Summon] Spine创建成功, 缩放: ${this.spineScale}`);
        } catch (error) {
            console.warn('[Summon] Spine动画创建失败，使用后备圆形:', error);
            this.spineScale = 1;
            // 后备：使用简单圆形
            this.fallbackGraphics = this.scene.add.graphics();
            this.fallbackGraphics.fillStyle(0x7B68EE, 1);
            this.fallbackGraphics.fillCircle(0, 0, this.radius);
            this.fallbackGraphics.setPosition(x, y);
            this.fallbackGraphics.setDepth(y);
        }
    }
    
    /**
     * 创建九命被动标识 (金色光圈)
     */
    createNineLivesIndicator() {
        this.nineLivesIndicator = this.scene.add.graphics();
        this.nineLivesIndicator.lineStyle(2, 0xFFD700, 0.8);
        this.nineLivesIndicator.strokeCircle(0, 0, this.radius + 8);
        this.nineLivesIndicator.setDepth(this.sprite.y - 1);
        
        // 添加呼吸动画
        this.scene.tweens.add({
            targets: this.nineLivesIndicator,
            alpha: 0.4,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    /**
     * 播放召唤出场特效
     */
    playSpawnEffect(x, y) {
        const particleConfig = GameConfig.SUMMON.PARTICLES.SPAWN;
        
        // 使用Phaser Graphics创建简单粒子效果
        for (let i = 0; i < particleConfig.COUNT; i++) {
            const particle = this.scene.add.circle(
                x + Phaser.Math.Between(-30, 30),
                y + Phaser.Math.Between(20, 50),
                Phaser.Math.Between(2, 5),
                particleConfig.COLOR,
                0.8
            );
            particle.setDepth(y + 100);
            
            // 粒子上升并消失
            this.scene.tweens.add({
                targets: particle,
                y: y - Phaser.Math.Between(30, 60),
                alpha: 0,
                scale: 0.3,
                duration: particleConfig.LIFESPAN,
                ease: 'Quad.easeOut',
                delay: i * 20,
                onComplete: () => particle.destroy()
            });
        }
        
        // Spine对象淡入效果
        if (this.spineObject) {
            this.spineObject.setAlpha(0);
            this.scene.tweens.add({
                targets: this.spineObject,
                alpha: 1,
                duration: 400,
                ease: 'Quad.easeIn'
            });
        }
    }
    
    /**
     * 设置等级加成
     * @param {number} level - 当前等级
     */
    setLevelBonuses(level) {
        this.level = level;
        const bonuses = GameConfig.SUMMON.CAT.LEVEL_BONUSES[level] || GameConfig.SUMMON.CAT.LEVEL_BONUSES[1];
        
        this.damageMultiplier = bonuses.damageMultiplier;
        this.speedMultiplier = bonuses.speedMultiplier;
        this.slowEffect = bonuses.slowEffect;
        
        // Lv4 检查九命被动
        if (bonuses.nineLives && this.hasNineLives && !this.nineLivesIndicator) {
            this.createNineLivesIndicator();
        }
    }
    
    /**
     * 获取当前伤害值
     */
    getCurrentDamage() {
        return this.baseDamage * this.damageMultiplier;
    }
    
    /**
     * 获取当前移速
     */
    getCurrentSpeed() {
        return this.baseSpeed * this.speedMultiplier;
    }
    
    /**
     * 播放 Spine 动画
     * @param {string} animName - 动画名称
     * @param {boolean} loop - 是否循环
     */
    playSpineAnimation(animName, loop = true) {
        if (!this.spineObject || this.currentAnimation === animName) return;
        
        try {
            this.spineObject.play(animName, loop);
            this.currentAnimation = animName;
        } catch (error) {
            console.warn(`[Summon] 播放动画失败: ${animName}`, error);
        }
    }
    
    /**
     * 同步 Spine 对象位置
     */
    syncSpinePosition() {
        if (this.spineObject) {
            this.spineObject.setPosition(this.sprite.x, this.sprite.y);
            this.spineObject.setDepth(this.sprite.y);
        }
        if (this.fallbackGraphics) {
            this.fallbackGraphics.setPosition(this.sprite.x, this.sprite.y);
            this.fallbackGraphics.setDepth(this.sprite.y);
        }
        if (this.nineLivesIndicator) {
            this.nineLivesIndicator.setPosition(this.sprite.x, this.sprite.y);
            this.nineLivesIndicator.setDepth(this.sprite.y - 1);
        }
    }
    
    /**
     * 更新方法 (每帧调用)
     * @param {number} time - 当前游戏时间
     * @param {Player} player - 玩家实例
     * @param {Array} enemies - 敌人数组
     */
    update(time, player, enemies) {
        if (!this.isAlive || this.isDying || this.isReviving) return;
        
        // 更新AI行为
        this.updateAI(time, player, enemies);
        
        // 同步位置
        this.syncSpinePosition();
        
        // 更新朝向
        this.updateFacing();
    }
    
    /**
     * 更新AI行为
     */
    updateAI(time, player, enemies) {
        // 寻找最近的敌人
        const nearestEnemy = this.findNearestEnemy(enemies);
        
        // 迟滞逻辑：避免在边界频繁切换目标
        // 如果当前有目标且目标仍在检测范围+20%内，继续攻击当前目标
        if (this.currentTarget && this.currentTarget.active && !this.currentTarget.isDead) {
            const distToCurrentTarget = Phaser.Math.Distance.Between(
                this.sprite.x, this.sprite.y,
                this.currentTarget.sprite.x, this.currentTarget.sprite.y
            );
            // 迟滞范围 = 检测范围 * 1.2
            if (distToCurrentTarget < this.detectionRange * 1.2) {
                // 继续攻击当前目标
            } else {
                // 目标跑远了，切换目标
                this.currentTarget = nearestEnemy;
            }
        } else {
            // 无当前目标或目标已死，切换新目标
            this.currentTarget = nearestEnemy;
        }
        
        if (this.currentTarget) {
            const distToTarget = Phaser.Math.Distance.Between(
                this.sprite.x, this.sprite.y,
                this.currentTarget.sprite.x, this.currentTarget.sprite.y
            );
            
            // 攻击范围迟滞：进入攻击用attackRange，退出攻击用attackRange*1.3
            const inAttackRange = this.isAttacking 
                ? distToTarget <= this.attackRange * 1.3
                : distToTarget <= this.attackRange;
            
            if (inAttackRange) {
                // 在攻击范围内 - 攻击
                this.attackTarget(time);
            } else {
                // 追击目标
                this.chaseTarget();
            }
        } else {
            // 没有敌人 - 跟随玩家
            this.followPlayer(player);
        }
    }
    
    /**
     * 寻找最近的敌人
     */
    findNearestEnemy(enemies) {
        if (!enemies || enemies.length === 0) return null;
        
        let nearestEnemy = null;
        let nearestDist = this.detectionRange;
        
        for (const enemy of enemies) {
            if (!enemy.active || enemy.isDead) continue;
            
            const dist = Phaser.Math.Distance.Between(
                this.sprite.x, this.sprite.y,
                enemy.sprite.x, enemy.sprite.y
            );
            
            if (dist < nearestDist) {
                nearestDist = dist;
                nearestEnemy = enemy;
            }
        }
        
        return nearestEnemy;
    }
    
    /**
     * 攻击目标
     */
    attackTarget(time) {
        this.aiState = 'attack';
        
        // 停止移动
        this.sprite.body.setVelocity(0, 0);
        
        // 检查攻击冷却
        if (time - this.lastAttackTime < this.attackCooldown) {
            // 冷却中 - 播放待机动画
            if (!this.isAttacking) {
                this.playSpineAnimation(GameConfig.SUMMON.ANIMATIONS.STAND);
            }
            return;
        }
        
        // 执行攻击
        this.isAttacking = true;
        this.lastAttackTime = time;
        this.playSpineAnimation(GameConfig.SUMMON.ANIMATIONS.ATTACK, false);
        
        // 攻击动画结束后的处理
        if (this.spineObject) {
            // 延迟造成伤害 (动画中途)
            this.scene.time.delayedCall(300, () => {
                if (this.currentTarget && this.currentTarget.active && !this.currentTarget.isDead) {
                    this.dealDamage(this.currentTarget);
                }
            });
            
            // 动画结束后重置状态
            this.scene.time.delayedCall(600, () => {
                this.isAttacking = false;
            });
        }
    }
    
    /**
     * 对目标造成伤害
     */
    dealDamage(target) {
        const damage = this.getCurrentDamage();
        // 传递 this 作为攻击者，用于仇恨系统
        const killed = target.takeDamage(damage, this);
        
        // 播放命中特效
        this.playHitEffect(target.sprite.x, target.sprite.y);
        
        // 应用减速效果 (Lv3+)
        if (this.slowEffect > 0 && !killed) {
            this.applySlowEffect(target);
        }
        
        // 如果击杀了敌人
        if (killed) {
            // 通知SummonManager
            if (this.scene.summonManager) {
                this.scene.summonManager.onSummonKill();
            }
            
            // 通知WaveManager计入击杀数 (重要!)
            if (this.scene.waveManager) {
                this.scene.waveManager.onEnemyKilled();
            }
            
            // 从敌人管理器移除
            if (this.scene.enemyManager) {
                this.scene.enemyManager.removeEnemy(target);
            }
        }
    }
    
    /**
     * 播放命中特效
     */
    playHitEffect(x, y) {
        const particleConfig = GameConfig.SUMMON.PARTICLES.ATTACK_HIT;
        
        for (let i = 0; i < particleConfig.COUNT; i++) {
            const angle = (i / particleConfig.COUNT) * Math.PI * 2;
            const particle = this.scene.add.circle(
                x, y,
                Phaser.Math.Between(2, 4),
                particleConfig.COLOR,
                0.9
            );
            particle.setDepth(y + 100);
            
            this.scene.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * particleConfig.SPEED,
                y: y + Math.sin(angle) * particleConfig.SPEED,
                alpha: 0,
                scale: 0.2,
                duration: particleConfig.LIFESPAN,
                ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }
    
    /**
     * 应用减速效果
     */
    applySlowEffect(target) {
        if (!target.originalSpeed) {
            target.originalSpeed = target.speed || GameConfig.ENEMY.SPEED;
        }
        
        target.speed = target.originalSpeed * (1 - this.slowEffect);
        
        // 2秒后恢复
        this.scene.time.delayedCall(2000, () => {
            if (target && target.active) {
                target.speed = target.originalSpeed;
            }
        });
    }
    
    /**
     * 追击目标
     */
    chaseTarget() {
        if (!this.currentTarget) return;
        
        this.aiState = 'chase';
        this.isAttacking = false;
        this.playSpineAnimation(GameConfig.SUMMON.ANIMATIONS.RUN);
        
        const angle = Phaser.Math.Angle.Between(
            this.sprite.x, this.sprite.y,
            this.currentTarget.sprite.x, this.currentTarget.sprite.y
        );
        
        const speed = this.getCurrentSpeed();
        this.sprite.body.setVelocity(
            Math.cos(angle) * speed,
            Math.sin(angle) * speed
        );
    }
    
    /**
     * 跟随玩家
     */
    followPlayer(player) {
        if (!player || !player.sprite) return;
        
        // 计算环绕站位位置
        const orbitAngle = (this.index * 120 + 240) * (Math.PI / 180); // 240°, 0°, 120°
        const targetX = player.sprite.x + Math.cos(orbitAngle) * this.followDistance;
        const targetY = player.sprite.y + Math.sin(orbitAngle) * this.followDistance;
        
        const distToTarget = Phaser.Math.Distance.Between(
            this.sprite.x, this.sprite.y,
            targetX, targetY
        );
        
        const distToPlayer = Phaser.Math.Distance.Between(
            this.sprite.x, this.sprite.y,
            player.sprite.x, player.sprite.y
        );
        
        if (distToTarget < 20) {
            // 已到达目标位置 - 待机
            this.aiState = 'idle';
            this.sprite.body.setVelocity(0, 0);
            this.playSpineAnimation(GameConfig.SUMMON.ANIMATIONS.STAND);
        } else {
            // 移动到目标位置
            this.aiState = 'follow';
            this.playSpineAnimation(GameConfig.SUMMON.ANIMATIONS.RUN);
            
            const angle = Phaser.Math.Angle.Between(
                this.sprite.x, this.sprite.y,
                targetX, targetY
            );
            
            // 如果离玩家太远，加速追赶
            let speed = this.getCurrentSpeed();
            if (distToPlayer > this.returnDistance) {
                speed *= 1.5;
            }
            
            this.sprite.body.setVelocity(
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            );
        }
    }
    
    /**
     * 更新朝向 (根据移动方向翻转)
     */
    updateFacing() {
        const vx = this.sprite.body.velocity.x;
        
        if (this.spineObject && this.spineScale) {
            // 使用较高的阈值避免频繁翻转造成摇摆
            if (vx > 30) {
                this.spineObject.setScale(this.spineScale, this.spineScale);
            } else if (vx < -30) {
                this.spineObject.setScale(-this.spineScale, this.spineScale);
            }
        }
    }
    
    /**
     * 受到伤害
     * @param {number} amount - 伤害值
     * @returns {boolean} 是否死亡
     */
    takeDamage(amount) {
        if (!this.isAlive || this.isInvincible || this.isDying) return false;
        
        this.health -= amount;
        
        if (this.health <= 0) {
            this.health = 0;
            
            // 检查九命被动
            if (this.hasNineLives && !this.nineLivesUsed) {
                this.triggerNineLives();
                return false;
            }
            
            this.die();
            return true;
        }
        
        return false;
    }
    
    /**
     * 触发九命被动
     */
    triggerNineLives() {
        this.nineLivesUsed = true;
        this.isReviving = true;
        
        // 播放死亡动画
        this.playSpineAnimation(GameConfig.SUMMON.ANIMATIONS.DEAD, false);
        this.sprite.body.setVelocity(0, 0);
        
        // 播放九命特效
        this.playNineLivesEffect();
        
        // 延迟复活
        const reviveDelay = GameConfig.SUMMON.CAT.NINE_LIVES.REVIVE_DELAY;
        this.scene.time.delayedCall(reviveDelay, () => {
            this.revive();
        });
    }
    
    /**
     * 播放九命复活特效
     */
    playNineLivesEffect() {
        const particleConfig = GameConfig.SUMMON.PARTICLES.NINE_LIVES_REVIVE;
        const reviveDelay = GameConfig.SUMMON.CAT.NINE_LIVES.REVIVE_DELAY;
        const x = this.sprite.x;
        const y = this.sprite.y;
        
        // 金色光柱效果
        const lightBeam = this.scene.add.rectangle(x, y - 100, 30, 200, 0xFFD700, 0.6);
        lightBeam.setDepth(y + 100);
        
        this.scene.tweens.add({
            targets: lightBeam,
            alpha: 0,
            scaleX: 2,
            duration: reviveDelay,
            ease: 'Quad.easeOut',
            onComplete: () => lightBeam.destroy()
        });
        
        // 金色粒子
        for (let i = 0; i < particleConfig.COUNT; i++) {
            const angle = (i / particleConfig.COUNT) * Math.PI * 2;
            const particle = this.scene.add.circle(
                x, y,
                Phaser.Math.Between(3, 6),
                particleConfig.COLOR,
                0.9
            );
            particle.setDepth(y + 100);
            
            this.scene.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * particleConfig.SPEED,
                y: y + Math.sin(angle) * particleConfig.SPEED - 30,
                alpha: 0,
                duration: particleConfig.LIFESPAN,
                delay: i * 15,
                ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }
    
    /**
     * 复活
     */
    revive() {
        const nineLivesConfig = GameConfig.SUMMON.CAT.NINE_LIVES;
        
        this.health = this.maxHealth * nineLivesConfig.REVIVE_HEALTH_PERCENT;
        this.isReviving = false;
        this.isInvincible = true;
        
        // 播放待机动画
        this.playSpineAnimation(GameConfig.SUMMON.ANIMATIONS.STAND);
        
        // 闪烁效果表示无敌
        this.startInvincibilityBlink();
        
        // 无敌时间结束
        this.scene.time.delayedCall(nineLivesConfig.INVINCIBILITY_DURATION, () => {
            this.isInvincible = false;
            this.stopInvincibilityBlink();
        });
        
        // 移除九命标识
        if (this.nineLivesIndicator) {
            this.nineLivesIndicator.destroy();
            this.nineLivesIndicator = null;
        }
    }
    
    /**
     * 开始无敌闪烁效果
     */
    startInvincibilityBlink() {
        this.blinkTween = this.scene.tweens.add({
            targets: this.spineObject || this.fallbackGraphics,
            alpha: 0.3,
            duration: 100,
            yoyo: true,
            repeat: -1
        });
    }
    
    /**
     * 停止无敌闪烁效果
     */
    stopInvincibilityBlink() {
        if (this.blinkTween) {
            this.blinkTween.stop();
            this.blinkTween = null;
        }
        if (this.spineObject) {
            this.spineObject.setAlpha(1);
        }
        if (this.fallbackGraphics) {
            this.fallbackGraphics.setAlpha(1);
        }
    }
    
    /**
     * 死亡
     */
    die() {
        if (this.isDying) return;
        
        this.isDying = true;
        this.isAlive = false;
        this.sprite.body.setVelocity(0, 0);
        
        // 播放死亡动画
        this.playSpineAnimation(GameConfig.SUMMON.ANIMATIONS.DEAD, false);
        
        // 播放死亡粒子效果
        this.playDeathEffect();
        
        // 延迟销毁
        this.scene.time.delayedCall(800, () => {
            this.destroy();
        });
    }
    
    /**
     * 播放死亡特效
     */
    playDeathEffect() {
        const particleConfig = GameConfig.SUMMON.PARTICLES.DEATH;
        const x = this.sprite.x;
        const y = this.sprite.y;
        
        for (let i = 0; i < particleConfig.COUNT; i++) {
            const particle = this.scene.add.circle(
                x + Phaser.Math.Between(-20, 20),
                y + Phaser.Math.Between(-20, 20),
                Phaser.Math.Between(2, 5),
                particleConfig.COLOR,
                0.8
            );
            particle.setDepth(y + 100);
            
            this.scene.tweens.add({
                targets: particle,
                y: y - Phaser.Math.Between(40, 80),
                alpha: 0,
                scale: 0.3,
                duration: particleConfig.LIFESPAN,
                delay: i * 30,
                ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
        
        // 淡出效果
        if (this.spineObject) {
            this.scene.tweens.add({
                targets: this.spineObject,
                alpha: 0,
                duration: 600,
                ease: 'Quad.easeOut'
            });
        }
    }
    
    /**
     * 播放升级特效
     */
    playLevelUpEffect() {
        const particleConfig = GameConfig.SUMMON.PARTICLES.LEVELUP;
        const x = this.sprite.x;
        const y = this.sprite.y;
        
        // 缩放动画
        if (this.spineObject) {
            const originalScale = Math.abs(this.spineObject.scaleX);
            this.scene.tweens.add({
                targets: this.spineObject,
                scaleX: originalScale * 1.3,
                scaleY: originalScale * 1.3,
                duration: 200,
                yoyo: true,
                ease: 'Quad.easeOut'
            });
        }
        
        // 金色粒子环绕
        for (let i = 0; i < particleConfig.COUNT; i++) {
            const angle = (i / particleConfig.COUNT) * Math.PI * 2;
            const startRadius = 40;
            
            const particle = this.scene.add.circle(
                x + Math.cos(angle) * startRadius,
                y + Math.sin(angle) * startRadius,
                Phaser.Math.Between(2, 4),
                particleConfig.COLOR,
                0.9
            );
            particle.setDepth(y + 100);
            
            this.scene.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * (startRadius + particleConfig.SPEED),
                y: y + Math.sin(angle) * (startRadius + particleConfig.SPEED) - 20,
                alpha: 0,
                scale: 0.3,
                duration: particleConfig.LIFESPAN,
                delay: i * 20,
                ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }
    
    /**
     * 销毁
     */
    destroy() {
        if (this.spineObject) {
            this.spineObject.destroy();
            this.spineObject = null;
        }
        if (this.fallbackGraphics) {
            this.fallbackGraphics.destroy();
            this.fallbackGraphics = null;
        }
        if (this.nineLivesIndicator) {
            this.nineLivesIndicator.destroy();
            this.nineLivesIndicator = null;
        }
        if (this.blinkTween) {
            this.blinkTween.stop();
            this.blinkTween = null;
        }
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
    }
    
    /**
     * 获取是否存活
     */
    get active() {
        return this.isAlive && !this.isDying && this.sprite && this.sprite.active;
    }
}
