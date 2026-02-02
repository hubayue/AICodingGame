/**
 * Boss 类
 * 龙形 Boss - 具有远程攻击技能的强大敌人
 * 使用 Spine 骨骼动画 (青龙)
 * 
 * 动画列表:
 * - dj: 待机
 * - gj: 攻击（张嘴喷射）
 * - sj: 受击
 * - yd: 移动
 * - sw: 死亡
 */

import { GameConfig } from '../config.js';

export class Boss {
    /**
     * @param {Phaser.Scene} scene - Phaser 场景实例
     * @param {number} x - 初始 X 坐标
     * @param {number} y - 初始 Y 坐标
     */
    constructor(scene, x, y) {
        this.scene = scene;
        this.config = GameConfig.BOSS.DRAGON;
        
        // 生命值
        this.health = this.config.HEALTH;
        this.maxHealth = this.config.HEALTH;
        
        // 状态
        this.isBeingKnockedBack = false;
        this.knockbackEndTime = 0;
        this.isDead = false;
        this.isRaging = false;
        this.isAttacking = false;
        this.isPlayingHurt = false;
        
        // 攻击冷却
        this.lastAttackTime = 0;
        this.attackCooldown = this.config.ATTACK.COOLDOWN;
        
        // 速度（可能被狂暴模式修改）
        this.speed = this.config.SPEED;
        
        // 当前动画
        this.currentAnimation = '';
        
        // 创建物理容器
        this.container = scene.add.container(x, y);
        scene.physics.world.enable(this.container);
        this.container.body.setCircle(this.config.RADIUS);
        // 调整偏移，让碰撞圆心位于龙的视觉中心（向上偏移一些，而不是在脚下）
        this.container.body.setOffset(-this.config.RADIUS, -this.config.RADIUS - 40);
        
        // 尝试创建 Spine 对象
        this.spine = null;
        this.createSpineObject();
        
        // 添加碰撞体引用
        this.body = this.container.body;
    }
    
    /**
     * 创建 Spine 对象
     */
    createSpineObject() {
        try {
            if (this.scene.spine && this.scene.cache.custom.spine) {
                // 检查资源是否已加载
                const spineData = this.scene.cache.custom.spine.get(this.config.SPINE_ASSET);
                if (spineData) {
                    this.spine = this.scene.add.spine(0, 0, this.config.SPINE_ASSET, this.config.ANIMATIONS.IDLE, true);
                    this.spine.setScale(this.config.SCALE);
                    this.container.add(this.spine);
                    
                    // 播放待机动画
                    this.playSpineAnimation(this.config.ANIMATIONS.IDLE, true);
                    
                    console.log('[Boss] Spine animation loaded successfully');
                    return;
                }
            }
            // Spine 插件不可用或资源未加载，使用后备视觉
            console.warn('[Boss] Spine not available, using fallback visual');
            this.createFallbackVisual();
        } catch (error) {
            console.warn('[Boss] Failed to load Spine animation, using fallback circle:', error);
            this.createFallbackVisual();
        }
    }
    
    /**
     * 创建后备视觉（Spine加载失败时）
     */
    createFallbackVisual() {
        const circle = this.scene.add.circle(0, 0, this.config.RADIUS, 0x8b0000, 0.8);
        this.container.add(circle);
        
        // 添加 Boss 标识
        const text = this.scene.add.text(0, -this.config.RADIUS - 20, 'BOSS', {
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ff0000'
        }).setOrigin(0.5);
        this.container.add(text);
    }
    
    /**
     * 获取嘴巴位置（从 xiaba 骨骼）
     */
    getMouthPosition() {
        if (this.spine) {
            // 获取下巴骨骼
            const bone = this.spine.findBone('xiaba');
            if (bone) {
                // Spine 骨骼坐标是相对于 Spine 对象的，需要转换
                // 在 Phaser 3 Spine 中，bone.worldX/Y 是相对于 Spine 对象的本地坐标（考虑了缩放和旋转）
                // 我们需要将其加上 Container 的世界坐标
                return {
                    x: this.container.x + bone.worldX * this.spine.scaleX,
                    y: this.container.y + bone.worldY * this.spine.scaleY
                };
            }
        }
        
        // 如果没有 Spine 或找不到骨骼，返回中心点并带一个基础偏移
        const mouthOffsetX = (this.spine && this.spine.scaleX < 0) ? -40 : 40;
        return {
            x: this.container.x + mouthOffsetX,
            y: this.container.y - 20
        };
    }

    /**
     * 播放 Spine 动画
     * @param {string} animName - 动画名称
     * @param {boolean} loop - 是否循环播放
     */
    playSpineAnimation(animName, loop = true) {
        if (!this.spine) return;
        if (this.currentAnimation === animName && loop) return;
        
        try {
            this.spine.play(animName, loop);
            this.currentAnimation = animName;
        } catch (error) {
            console.warn(`[Boss] Failed to play animation: ${animName}`, error);
        }
    }
    
    /**
     * 同步 Spine 对象位置到物理容器
     */
    syncSpinePosition() {
        if (this.spine) {
            this.spine.setPosition(0, 0);
        }
    }
    
    /**
     * 获取 Boss 位置（便于碰撞检测）
     */
    get x() { return this.container.x; }
    get y() { return this.container.y; }
    set x(value) { this.container.x = value; }
    set y(value) { this.container.y = value; }
    
    /**
     * 获取碰撞半径
     */
    get radius() { return this.config.RADIUS; }
    
    /**
     * 检查 Boss 是否存活/活跃
     */
    get active() {
        return !this.isDead && this.container && this.container.active;
    }
    
    /**
     * 每帧更新
     * @param {number} playerX - 玩家 X 坐标
     * @param {number} playerY - 玩家 Y 坐标
     * @param {number} time - 当前游戏时间
     */
    update(playerX, playerY, time) {
        if (!this.active || this.isDead) return;
        
        // 处理击退状态
        if (this.isBeingKnockedBack) {
            if (time > this.knockbackEndTime) {
                this.isBeingKnockedBack = false;
                this.container.body.setVelocity(0, 0);
            }
            return;
        }
        
        // 检查狂暴模式触发
        this.checkRageMode();
        
        const distanceToPlayer = Phaser.Math.Distance.Between(
            this.container.x, this.container.y,
            playerX, playerY
        );
        
        // 攻击逻辑
        if (this.shouldAttack(distanceToPlayer, time)) {
            this.performAttack(playerX, playerY, time);
            return;
        }
        
        // 如果正在攻击或受伤动画中，不移动
        if (this.isAttacking || this.isPlayingHurt) {
            this.container.body.setVelocity(0, 0);
            return;
        }
        
        // 移动逻辑
        this.moveTowardsPlayer(playerX, playerY, distanceToPlayer);
    }
    
    /**
     * 检查是否应该攻击
     * @param {number} distance - 与玩家的距离
     * @param {number} time - 当前时间
     */
    shouldAttack(distance, time) {
        // 冷却检查
        const currentCooldown = this.isRaging 
            ? this.attackCooldown * (1 - this.config.RAGE.ATTACK_SPEED_BONUS)
            : this.attackCooldown;
            
        if (time - this.lastAttackTime < currentCooldown) {
            return false;
        }
        
        // 距离检查
        if (distance > this.config.ATTACK.RANGE) {
            return false;
        }
        
        // 已经在攻击中
        if (this.isAttacking) {
            return false;
        }
        
        return true;
    }
    
    /**
     * 执行攻击
     * @param {number} targetX - 目标 X 坐标
     * @param {number} targetY - 目标 Y 坐标
     * @param {number} time - 当前时间
     */
    performAttack(targetX, targetY, time) {
        this.isAttacking = true;
        this.lastAttackTime = time;
        
        // 面向玩家
        this.faceTarget(targetX);
        
        // 停止移动
        this.container.body.setVelocity(0, 0);
        
        // 播放攻击动画
        this.playSpineAnimation(this.config.ANIMATIONS.ATTACK, false);
        
        // 在动画适当时机触发龙息（约0.3秒后）
        this.scene.time.delayedCall(300, () => {
            if (this.active && !this.isDead) {
                // 通知 BossManager 发射龙息
                if (this.scene.bossManager) {
                    this.scene.bossManager.executeBossSkill(this, targetX, targetY, time);
                }
            }
        });
        
        // 使用定时器来控制攻击动画结束（约0.8秒）
        // 避免使用 spine.once('complete') 因为它可能被其他动画触发
        this.scene.time.delayedCall(800, () => {
            if (!this.isDead) {
                this.isAttacking = false;
                if (this.active && !this.isPlayingHurt) {
                    this.playSpineAnimation(this.config.ANIMATIONS.IDLE, true);
                }
            }
        });
    }
    
    /**
     * 面向目标
     * @param {number} targetX - 目标 X 坐标
     */
    faceTarget(targetX) {
        if (this.spine) {
            this.spine.scaleX = targetX < this.container.x 
                ? -Math.abs(this.config.SCALE) 
                : Math.abs(this.config.SCALE);
        }
    }
    
    /**
     * 向玩家移动
     * @param {number} playerX - 玩家 X 坐标
     * @param {number} playerY - 玩家 Y 坐标
     * @param {number} distance - 当前距离
     */
    moveTowardsPlayer(playerX, playerY, distance) {
        // 保持最小攻击距离
        if (distance < this.config.ATTACK.MIN_DISTANCE) {
            this.container.body.setVelocity(0, 0);
            this.playSpineAnimation(this.config.ANIMATIONS.IDLE, true);
            return;
        }
        
        // 计算方向
        const angle = Phaser.Math.Angle.Between(
            this.container.x, this.container.y,
            playerX, playerY
        );
        
        // 应用速度
        const currentSpeed = this.isRaging 
            ? this.speed * (1 + this.config.RAGE.MOVE_SPEED_BONUS)
            : this.speed;
            
        this.container.body.setVelocity(
            Math.cos(angle) * currentSpeed,
            Math.sin(angle) * currentSpeed
        );
        
        // 面向移动方向
        this.faceTarget(playerX);
        
        // 播放移动动画
        this.playSpineAnimation(this.config.ANIMATIONS.MOVE, true);
    }
    
    /**
     * 检查并进入狂暴模式
     */
    checkRageMode() {
        if (this.isRaging) return;
        
        const healthPercent = this.health / this.maxHealth;
        if (healthPercent <= this.config.RAGE.THRESHOLD) {
            this.enterRageMode();
        }
    }
    
    /**
     * 进入狂暴模式
     */
    enterRageMode() {
        if (this.isRaging) return;
        
        this.isRaging = true;
        console.log('[Boss] Entering RAGE mode!');
        
        // 视觉效果 - 红色着色
        if (this.spine) {
            // Spine GameObject 没有 setTint 方法，需要操作 skeleton.color
            if (this.spine.skeleton) {
                const color = Phaser.Display.Color.ValueToColor(this.config.RAGE.TINT);
                this.spine.skeleton.color.set(
                    color.red / 255, 
                    color.green / 255, 
                    color.blue / 255, 
                    color.alpha / 255
                );
            } else if (typeof this.spine.setTint === 'function') {
                // 如果是后备视觉或其他支持 setTint 的对象
                this.spine.setTint(this.config.RAGE.TINT);
            }
        }
        
        // 震屏效果
        if (this.scene.cameras.main) {
            this.scene.cameras.main.shake(500, 0.01);
        }
        
        // 显示狂暴提示
        this.showRageWarning();
    }
    
    /**
     * 显示狂暴模式警告
     */
    showRageWarning() {
        const text = this.scene.add.text(
            this.container.x, 
            this.container.y - 100, 
            '狂暴化！',
            {
                fontSize: '28px',
                fontStyle: 'bold',
                color: '#ff0000',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5);
        
        this.scene.tweens.add({
            targets: text,
            y: text.y - 50,
            alpha: 0,
            duration: 1500,
            ease: 'Power2',
            onComplete: () => text.destroy()
        });
    }
    
    /**
     * 受到伤害
     * @param {number} amount - 伤害值
     * @returns {boolean} 是否被击杀
     */
    takeDamage(amount) {
        if (this.isDead) return false;
        
        this.health -= amount;
        
        // 更新全局 UI 血条
        if (this.scene.uiManager) {
            this.scene.uiManager.updateBossHP(this.health, this.maxHealth, this.config.NAME);
        }
        
        // 显示伤害数字
        if (this.scene.floatingTextManager) {
            this.scene.floatingTextManager.showText(
                this.container.x,
                this.container.y - this.config.RADIUS,
                amount.toString(),
                '#ff0000', // Boss 受到伤害显示为红色
                30         // 较大的字体
            );
        }
        
        if (this.health <= 0) {
            this.health = 0;
            this.die();
            return true;
        }
        
        // 播放受击动画（非致命）
        this.playHitAnimation();
        return false;
    }
    
    /**
     * 播放受击动画
     */
    playHitAnimation() {
        if (this.isDead) return;
        
        this.isPlayingHurt = true;
        this.playSpineAnimation(this.config.ANIMATIONS.HURT, false);
        
        // 使用定时器来控制受击动画结束（约0.3秒）
        this.scene.time.delayedCall(300, () => {
            if (!this.isDead) {
                this.isPlayingHurt = false;
                if (this.active && !this.isAttacking) {
                    this.playSpineAnimation(this.config.ANIMATIONS.IDLE, true);
                }
            }
        });
    }
    
    /**
     * 死亡处理
     */
    die() {
        if (this.isDead) return;
        
        this.isDead = true;
        console.log('[Boss] Boss defeated!');
        
        // 停止移动
        this.container.body.setVelocity(0, 0);
        
        // 播放死亡动画
        this.playDeathAnimation();
    }
    
    /**
     * 播放死亡动画
     */
    playDeathAnimation() {
        this.playSpineAnimation(this.config.ANIMATIONS.DEATH, false);
        
        // 使用定时器来控制死亡动画结束（约1.5秒）
        this.scene.time.delayedCall(1500, () => {
            // 通知 BossManager
            if (this.scene.bossManager) {
                this.scene.bossManager.onBossKilled(this);
            }
            // 延迟销毁，让玩家看到死亡动画
            this.scene.time.delayedCall(500, () => {
                this.destroy();
            });
        });
    }
    
    /**
     * 击退效果（Boss 抗性较高）
     * @param {number} fromX - 击退来源 X 坐标
     * @param {number} fromY - 击退来源 Y 坐标
     * @param {number} time - 当前游戏时间
     */
    knockback(fromX, fromY, time) {
        if (this.isDead || this.isBeingKnockedBack) return;
        
        const knockbackDistance = 30 * (1 - this.config.KNOCKBACK_RESISTANCE);
        const angle = Phaser.Math.Angle.Between(fromX, fromY, this.container.x, this.container.y);
        
        this.isBeingKnockedBack = true;
        this.knockbackEndTime = time + 100;
        
        this.container.body.setVelocity(
            Math.cos(angle) * knockbackDistance * 10,
            Math.sin(angle) * knockbackDistance * 10
        );
    }
    
    /**
     * 销毁 Boss
     */
    destroy() {
        if (this.spine) {
            this.spine.destroy();
            this.spine = null;
        }
        
        if (this.container) {
            this.container.destroy();
            this.container = null;
        }
        
        console.log('[Boss] Boss destroyed');
    }
}
