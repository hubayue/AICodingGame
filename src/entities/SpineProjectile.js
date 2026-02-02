/**
 * SpineProjectile - Spine 特效弹幕类
 * 
 * 使用 Spine 动画作为子弹视觉表现，支持穿透、追踪等高级机制
 */

import { GameConfig } from '../config.js';

export class SpineProjectile {
    /**
     * 构造函数
     * @param {Phaser.Scene} scene - Phaser 场景实例
     * @param {number} x - 初始 X 坐标
     * @param {number} y - 初始 Y 坐标
     * @param {number} targetX - 目标 X 坐标
     * @param {number} targetY - 目标 Y 坐标
     * @param {object} config - 弹幕配置
     */
    constructor(scene, x, y, targetX, targetY, config) {
        this.scene = scene;
        this.config = config;
        
        // 基础属性
        this.damage = config.damage || 10;
        this.speed = config.speed || 350;
        this.radius = config.radius || 12;
        
        // 穿透属性
        this.pierce = config.pierce || false;
        this.pierceCount = config.pierceCount || 1;
        this.hitCount = 0;
        this.hitEnemies = new Set(); // 已命中的敌人（防止重复伤害）
        
        // 追踪属性
        this.tracking = config.tracking || false;
        this.trackingCount = config.trackingCount || 0;
        this.trackingTarget = null;
        this.remainingTrackingCount = this.trackingCount;
        
        // 弹射属性 (Lv4 飞剑术特有)
        // 弹射模式：命中敌人后不穿透，而是立即寻找附近下一个敌人弹射过去
        this.bounceMode = config.bounceMode || false;
        this.bounceCount = config.bounceCount || 0;
        this.remainingBounceCount = this.bounceCount;
        
        // 伤害衰减
        this.damageDecay = config.damageDecay || [1.0];
        
        // 状态
        this.isDestroyed = false;
        this.isBossProjectile = config.isBossProjectile || false;
        this.creationTime = scene.time.now;
        
        // 计算初始方向
        const angle = Phaser.Math.Angle.Between(x, y, targetX, targetY);
        this.velocity = new Phaser.Math.Vector2(
            Math.cos(angle) * this.speed,
            Math.sin(angle) * this.speed
        );
        
        // ========== 创建 Spine 对象 ==========
        const spineKey = config.spineAsset || 'effect_one';
        const animName = config.animName || 'fly_2';
        const scale = config.scale || 0.35;
        
        try {
            // 创建 Spine 对象
            this.spineObject = scene.add.spine(x, y, spineKey, animName, true);
            this.spineObject.setScale(scale);
            
            // 根据速度方向旋转
            const rotationOffset = config.rotationOffset || 0;
            this.spineObject.setRotation(angle + rotationOffset);
            
            // 设置深度（Y-sorting）
            this.spineObject.setDepth(y + 10);
            
        } catch (error) {
            console.warn(`SpineProjectile: 无法创建 Spine 对象 (${spineKey}/${animName})，使用 Fallback`);
            this.spineObject = null;
            this.useFallback = true;
            
            // Fallback: 使用圆形 Graphics
            this.fallbackGraphics = scene.add.circle(x, y, this.radius, config.color || 0x00ffff);
            scene.physics.add.existing(this.fallbackGraphics);
            this.fallbackGraphics.body.setCircle(this.radius);
            this.fallbackGraphics.body.setVelocity(this.velocity.x, this.velocity.y);
        }
        
        // ========== 创建物理容器 ==========
        if (this.spineObject) {
            // Spine 对象没有物理 Body，需要创建一个不可见的物理容器
            this.physicsContainer = scene.add.circle(x, y, this.radius, 0x000000, 0);
            scene.physics.add.existing(this.physicsContainer);
            this.physicsContainer.body.setCircle(this.radius);
            this.physicsContainer.body.setVelocity(this.velocity.x, this.velocity.y);
            
            // 关联弹幕对象到物理容器
            this.physicsContainer.projectile = this;
        } else if (this.fallbackGraphics) {
            this.fallbackGraphics.projectile = this;
        }
    }
    
    /**
     * 获取当前位置
     */
    get active() {
        return !this.isDestroyed;
    }

    get x() {
        if (this.spineObject) {
            return this.physicsContainer.x;
        } else if (this.fallbackGraphics) {
            return this.fallbackGraphics.x;
        }
        return 0;
    }
    
    get y() {
        if (this.spineObject) {
            return this.physicsContainer.y;
        } else if (this.fallbackGraphics) {
            return this.fallbackGraphics.y;
        }
        return 0;
    }
    
    /**
     * 获取当前伤害（考虑衰减）
     */
    getCurrentDamage() {
        const decayIndex = Math.min(this.hitCount, this.damageDecay.length - 1);
        return Math.floor(this.damage * this.damageDecay[decayIndex]);
    }
    
    /**
     * 更新方法（每帧调用）
     * @param {number} time - 游戏时间
     * @param {Array} enemies - 敌人列表（用于追踪）
     */
    update(time, enemies = []) {
        if (this.isDestroyed) return;
        
        // 同步 Spine 对象位置到物理容器
        if (this.spineObject && this.physicsContainer) {
            this.spineObject.setPosition(this.physicsContainer.x, this.physicsContainer.y);
            this.spineObject.setDepth(this.physicsContainer.y + 10);
        }
        
        // 追踪逻辑（只有在弹射后才会有 trackingTarget）
        if (this.tracking && this.trackingTarget) {
            this.updateTracking();
        }
        
        // 边界检测
        if (this.isTooFar()) {
            this.destroy();
        }
    }
    
    /**
     * 更新追踪逻辑（用于弹射后追踪新目标）
     */
    updateTracking() {
        if (!this.trackingTarget || !this.trackingTarget.active) {
            // 目标失效，停止追踪
            this.trackingTarget = null;
            return;
        }
        
        // 计算朝向目标的方向
        const targetX = this.trackingTarget.sprite ? this.trackingTarget.sprite.x : this.trackingTarget.x;
        const targetY = this.trackingTarget.sprite ? this.trackingTarget.sprite.y : this.trackingTarget.y;
        
        const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
        
        // 更新速度方向
        this.velocity.x = Math.cos(angle) * this.speed;
        this.velocity.y = Math.sin(angle) * this.speed;
        
        // 更新物理容器速度
        if (this.physicsContainer) {
            this.physicsContainer.body.setVelocity(this.velocity.x, this.velocity.y);
        } else if (this.fallbackGraphics) {
            this.fallbackGraphics.body.setVelocity(this.velocity.x, this.velocity.y);
        }
        
        // 更新 Spine 对象旋转
        if (this.spineObject) {
            const rotationOffset = this.config.rotationOffset || 0;
            this.spineObject.setRotation(angle + rotationOffset);
        }
    }
    
    /**
     * 命中敌人时调用
     * @param {Enemy} enemy - 被命中的敌人
     * @returns {boolean} 是否应该销毁弹幕
     */
    onHitEnemy(enemy) {
        // 如果是 Boss 发射的投射物，不伤怪物
        if (this.isBossProjectile) {
            return false;
        }

        // 检查是否已经命中过这个敌人
        if (this.hitEnemies.has(enemy)) {
            return false; // 不重复伤害，也不销毁
        }
        
        // 记录命中
        this.hitEnemies.add(enemy);
        this.hitCount++;
        
        // 计算伤害
        const damage = this.getCurrentDamage();
        const isKilled = enemy.takeDamage(damage);
        
        // 显示伤害数字
        if (this.scene.floatingTextManager) {
            this.scene.floatingTextManager.showText(
                enemy.sprite.x, 
                enemy.sprite.y - 20, 
                damage.toString(), 
                '#ffffff'
            );
        }
        
        // 处理击杀
        if (isKilled && this.scene.collisionManager) {
            this.scene.collisionManager.handleEnemyDeath(enemy);
        }
        
        // ========== 弹射模式逻辑 (Lv4 飞剑术) ==========
        if (this.bounceMode && this.remainingBounceCount > 0) {
            // 弹射模式：不穿透，而是寻找下一个敌人弹射
            const bounceSuccess = this.startBounce(enemy);
            if (bounceSuccess) {
                return false; // 弹射成功，不销毁
            }
            // 弹射失败（没有新目标），销毁弹幕
            return true;
        }
        
        // ========== 穿透逻辑 ==========
        if (this.pierce && this.hitCount < this.pierceCount) {
            // 还可以继续穿透
            
            // 检查是否需要开始追踪（穿透后追踪，旧版Lv2机制）
            if (this.tracking && this.remainingTrackingCount > 0 && this.hitCount >= 1) {
                this.startTracking(enemy);
            }
            
            return false; // 不销毁
        }
        
        // 达到穿透上限或不穿透，销毁弹幕
        return true;
    }
    
    /**
     * 开始弹射到下一个敌人 (Lv4 飞剑术专用)
     * @param {Enemy} excludeEnemy - 排除的敌人（刚被击中的）
     * @returns {boolean} 是否成功找到新目标
     */
    startBounce(excludeEnemy) {
        if (!this.scene.enemyManager) return false;
        
        const enemies = this.scene.enemyManager.getEnemies();
        let nearestEnemy = null;
        let nearestDist = Infinity;
        
        for (const enemy of enemies) {
            if (!enemy.active) continue;
            if (this.hitEnemies.has(enemy)) continue; // 已命中的不能再弹射
            
            const dist = Phaser.Math.Distance.Between(
                this.x, this.y,
                enemy.sprite.x, enemy.sprite.y
            );
            
            // 弹射范围限制为 400 像素
            if (dist < 400 && dist < nearestDist) {
                nearestDist = dist;
                nearestEnemy = enemy;
            }
        }
        
        if (nearestEnemy) {
            // 消耗弹射次数
            this.remainingBounceCount--;
            
            // 计算新方向
            const targetX = nearestEnemy.sprite.x;
            const targetY = nearestEnemy.sprite.y;
            const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
            
            // 更新速度方向
            this.velocity.x = Math.cos(angle) * this.speed;
            this.velocity.y = Math.sin(angle) * this.speed;
            
            // 更新物理容器速度
            if (this.physicsContainer) {
                this.physicsContainer.body.setVelocity(this.velocity.x, this.velocity.y);
            } else if (this.fallbackGraphics) {
                this.fallbackGraphics.body.setVelocity(this.velocity.x, this.velocity.y);
            }
            
            // 更新 Spine 对象旋转
            if (this.spineObject) {
                const rotationOffset = this.config.rotationOffset || 0;
                this.spineObject.setRotation(angle + rotationOffset);
            }
            
            // 注意：不设置 tracking = true，让弹射后箭矢直线飞向目标
            // 避免在接近目标时因持续追踪导致的360°旋转bug
            
            console.log(`[弹射] 飞向新目标, 剩余弹射次数: ${this.remainingBounceCount}`);
            return true;
        }
        
        return false; // 没有找到新目标
    }
    
    /**
     * 开始追踪下一个目标
     * @param {Enemy} excludeEnemy - 排除的敌人（刚被击中的）
     */
    startTracking(excludeEnemy) {
        if (!this.scene.enemyManager) return;
        
        const enemies = this.scene.enemyManager.getEnemies();
        let nearestEnemy = null;
        let nearestDist = Infinity;
        
        for (const enemy of enemies) {
            if (!enemy.active) continue;
            if (this.hitEnemies.has(enemy)) continue;
            
            const dist = Phaser.Math.Distance.Between(
                this.x, this.y,
                enemy.sprite.x, enemy.sprite.y
            );
            
            // 限制追踪范围
            if (dist < 500 && dist < nearestDist) {
                nearestDist = dist;
                nearestEnemy = enemy;
            }
        }
        
        if (nearestEnemy) {
            this.trackingTarget = nearestEnemy;
            this.remainingTrackingCount--;
        }
    }
    
    /**
     * 检查是否飞出有效范围
     */
    isTooFar() {
        const cam = this.scene.cameras.main;
        const margin = 200;
        
        if (this.x < cam.worldView.x - margin || 
            this.x > cam.worldView.x + cam.worldView.width + margin ||
            this.y < cam.worldView.y - margin ||
            this.y > cam.worldView.y + cam.worldView.height + margin) {
            return true;
        }
        return false;
    }
    
    /**
     * 销毁弹幕
     */
    destroy() {
        if (this.isDestroyed) return;
        this.isDestroyed = true;
        
        if (this.spineObject) {
            this.spineObject.destroy();
            this.spineObject = null;
        }
        
        if (this.physicsContainer) {
            this.physicsContainer.destroy();
            this.physicsContainer = null;
        }
        
        if (this.fallbackGraphics) {
            this.fallbackGraphics.destroy();
            this.fallbackGraphics = null;
        }
    }
    
    /**
     * 获取物理体（用于碰撞检测）
     */
    getPhysicsBody() {
        if (this.physicsContainer) {
            return this.physicsContainer;
        } else if (this.fallbackGraphics) {
            return this.fallbackGraphics;
        }
        return null;
    }
}
