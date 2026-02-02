/**
 * BossManager - Boss 管理器
 * 
 * 负责 Boss 生命周期管理、AI 更新、技能调度和子弹管理
 */

import { GameConfig } from '../config.js';
import { Boss } from '../entities/Boss.js';

export class BossManager {
    /**
     * @param {Phaser.Scene} scene - Phaser 场景实例
     * @param {Player} player - 玩家实例
     * @param {ProjectileManager} projectileManager - 投射物管理器
     */
    constructor(scene, player, projectileManager) {
        this.scene = scene;
        this.player = player;
        this.projectileManager = projectileManager;
        
        // Boss 实例
        this.boss = null;
        
        // Boss 子弹列表（需要单独追踪以便碰撞检测）
        this.bossProjectiles = [];
        
        // Boss 是否已经被触发过
        this.bossSpawned = false;
        
        // 配置引用
        this.config = GameConfig.BOSS.DRAGON;
        
        // 技能冷却记录
        this.skillCooldowns = {
            DRAGON_BREATH: 0,
            ARC_FIRE: 0,
            TRACKING_FIRE: 0
        };
        
        console.log('[BossManager] Initialized');
    }
    
    /**
     * 检查是否应该生成 Boss
     * @param {number} currentWave - 当前波次
     * @returns {boolean}
     */
    shouldSpawnBoss(currentWave) {
        if (this.bossSpawned) return false;
        if (this.boss && this.boss.active) return false;
        return currentWave >= this.config.SPAWN_WAVE;
    }
    
    /**
     * 生成 Boss
     * @param {number} x - X 坐标（可选，默认在玩家附近随机位置）
     * @param {number} y - Y 坐标（可选）
     * @returns {Boss} Boss 实例
     */
    spawnBoss(x = null, y = null) {
        if (this.boss && this.boss.active) {
            console.warn('[BossManager] Boss already exists!');
            return this.boss;
        }
        
        // 计算生成位置
        if (x === null || y === null) {
            const spawnPos = this.calculateSpawnPosition();
            x = spawnPos.x;
            y = spawnPos.y;
        }
        
        // 显示生成警告
        this.showSpawnWarning(x, y);
        
        // 延迟生成 Boss，让警告动画播放
        this.scene.time.delayedCall(1500, () => {
            this.createBoss(x, y);
        });
        
        this.bossSpawned = true;
        return null; // Boss 将在延迟后创建
    }
    
    /**
     * 计算 Boss 生成位置
     * @returns {{x: number, y: number}}
     */
    calculateSpawnPosition() {
        const playerX = this.player.sprite.x;
        const playerY = this.player.sprite.y;
        const spawnDistance = 350;  // 在玩家前方一定距离
        
        // 在玩家前方生成（根据玩家朝向）
        const angle = Math.random() * Math.PI * 2;  // 随机角度
        
        let x = playerX + Math.cos(angle) * spawnDistance;
        let y = playerY + Math.sin(angle) * spawnDistance;
        
        // 确保在屏幕范围内
        const padding = 150;
        x = Phaser.Math.Clamp(x, padding, GameConfig.CANVAS_WIDTH - padding);
        y = Phaser.Math.Clamp(y, padding, GameConfig.CANVAS_HEIGHT - padding);
        
        return { x, y };
    }
    
    /**
     * 显示 Boss 生成警告
     * @param {number} x - Boss 生成 X 坐标
     * @param {number} y - Boss 生成 Y 坐标
     */
    showSpawnWarning(x, y) {
        console.log('[BossManager] Showing spawn warning...');
        
        // 屏幕中央警告文字
        const warningText = this.scene.add.text(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2 - 100,
            '⚠️ 强敌来袭 ⚠️',
            {
                fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
                fontSize: '48px',
                fontStyle: 'bold',
                color: '#ff0000',
                stroke: '#000000',
                strokeThickness: 6
            }
        ).setOrigin(0.5).setDepth(1000);
        
        // Boss 名称
        const bossNameText = this.scene.add.text(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2 - 40,
            `『${this.config.NAME}』`,
            {
                fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
                fontSize: '36px',
                fontStyle: 'bold',
                color: '#ffd700',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5).setDepth(1000);
        
        // 文字动画
        this.scene.tweens.add({
            targets: [warningText, bossNameText],
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 300,
            yoyo: true,
            repeat: 2,
            onComplete: () => {
                this.scene.tweens.add({
                    targets: [warningText, bossNameText],
                    alpha: 0,
                    duration: 300,
                    onComplete: () => {
                        warningText.destroy();
                        bossNameText.destroy();
                    }
                });
            }
        });
        
        // 地面预警圈
        const warningCircle = this.scene.add.circle(x, y, 100, 0xff0000, 0.3);
        warningCircle.setStrokeStyle(4, 0xff0000, 0.8);
        warningCircle.setDepth(5);
        
        // 预警圈动画
        this.scene.tweens.add({
            targets: warningCircle,
            scaleX: 1.5,
            scaleY: 1.5,
            alpha: 0,
            duration: 1400,
            ease: 'Power2',
            onComplete: () => warningCircle.destroy()
        });
        
        // 注意：移除了震屏效果，避免与其他震屏叠加造成持续抖动
    }
    
    /**
     * 实际创建 Boss 实例
     * @param {number} x 
     * @param {number} y 
     */
    createBoss(x, y) {
        this.boss = new Boss(this.scene, x, y);
        console.log(`[BossManager] Boss '${this.config.NAME}' spawned at (${x}, ${y})`);
        
        // 生成粒子效果
        this.createSpawnParticles(x, y);
        
        return this.boss;
    }
    
    /**
     * 创建生成粒子效果
     * @param {number} x 
     * @param {number} y 
     */
    createSpawnParticles(x, y) {
        // 简单的粒子效果（使用 Graphics 模拟）
        for (let i = 0; i < 20; i++) {
            const particle = this.scene.add.circle(
                x + Phaser.Math.Between(-50, 50),
                y + Phaser.Math.Between(-50, 50),
                Phaser.Math.Between(3, 8),
                0xffd700,
                0.8
            );
            
            this.scene.tweens.add({
                targets: particle,
                y: particle.y - Phaser.Math.Between(50, 100),
                alpha: 0,
                scale: 0,
                duration: Phaser.Math.Between(500, 1000),
                ease: 'Power2',
                onComplete: () => particle.destroy()
            });
        }
    }
    
    /**
     * 执行 Boss 技能调度
     * @param {Boss} boss 
     * @param {number} targetX 
     * @param {number} targetY 
     * @param {number} time 
     */
    executeBossSkill(boss, targetX, targetY, time) {
        if (!boss || !boss.active) return;

        const availableSkills = [];

        // 检查哪些技能可用
        if (time >= this.skillCooldowns.DRAGON_BREATH) {
            availableSkills.push('DRAGON_BREATH');
        }
        if (time >= this.skillCooldowns.ARC_FIRE) {
            availableSkills.push('ARC_FIRE');
        }

        // 如果没有可用技能，直接使用龙息（或者不做动作）
        if (availableSkills.length === 0) {
            this.castDragonBreath(boss, targetX, targetY, time);
            return;
        }

        // 随机选择一个可用技能
        const skillKey = Phaser.Utils.Array.GetRandom(availableSkills);
        
        // 计算冷却缩减（狂暴模式）
        const cooldownReduction = boss.isRaging 
            ? (this.config.RAGE.SKILL_COOLDOWN_REDUCTION || 0.4)
            : 0;

        switch (skillKey) {
            case 'DRAGON_BREATH':
                this.castDragonBreath(boss, targetX, targetY, time);
                this.skillCooldowns.DRAGON_BREATH = time + this.config.SKILLS.DRAGON_BREATH * (1 - cooldownReduction);
                break;
            case 'ARC_FIRE':
                this.castArcFire(boss, targetX, targetY, time);
                this.skillCooldowns.ARC_FIRE = time + this.config.SKILLS.ARC_FIRE * (1 - cooldownReduction);
                break;
        }
    }

    /**
     * 释放龙息技能 (连续射击)
     * @param {Boss} boss 
     * @param {number} targetX 
     * @param {number} targetY 
     * @param {number} time 
     */
    castDragonBreath(boss, targetX, targetY, time) {
        const skillConfig = this.config.DRAGON_BREATH;
        const count = skillConfig.PROJECTILE_COUNT;
        const interval = skillConfig.INTERVAL;

        for (let i = 0; i < count; i++) {
            this.scene.time.delayedCall(i * interval, () => {
                if (!boss || !boss.active) return;
                
                const mouthPos = boss.getMouthPosition();
                const angle = Phaser.Math.Angle.Between(mouthPos.x, mouthPos.y, this.player.sprite.x, this.player.sprite.y);
                
                this.createBossProjectile(mouthPos.x, mouthPos.y, angle, skillConfig);
            });
        }
    }

    /**
     * 释放弧形火焰 (扇形射击)
     * @param {Boss} boss 
     * @param {number} targetX 
     * @param {number} targetY 
     * @param {number} time 
     */
    castArcFire(boss, targetX, targetY, time) {
        const skillConfig = this.config.ARC_FIRE;
        const mouthPos = boss.getMouthPosition();
        const baseAngle = Phaser.Math.Angle.Between(mouthPos.x, mouthPos.y, targetX, targetY);
        
        const count = skillConfig.PROJECTILE_COUNT;
        const spread = Phaser.Math.DegToRad(skillConfig.SPREAD_ANGLE);
        const startAngle = baseAngle - spread / 2;
        const step = spread / (count - 1);

        for (let i = 0; i < count; i++) {
            const angle = startAngle + step * i;
            this.createBossProjectile(mouthPos.x, mouthPos.y, angle, skillConfig);
        }
    }

    /**
     * 释放追踪火球
     * @param {Boss} boss 
     * @param {number} targetX 
     * @param {number} targetY 
     * @param {number} time 
     */
    castTrackingFire(boss, targetX, targetY, time) {
        const skillConfig = this.config.TRACKING_FIRE;
        const mouthPos = boss.getMouthPosition();
        const angle = Phaser.Math.Angle.Between(mouthPos.x, mouthPos.y, targetX, targetY);
        
        const proj = this.createBossProjectile(mouthPos.x, mouthPos.y, angle, skillConfig);
        if (proj) {
            proj.isTracking = true;
            proj.maxTrackingDistance = skillConfig.TRACKING_DISTANCE;
            proj.traveledDistance = 0;
            proj.lastX = mouthPos.x;
            proj.lastY = mouthPos.y;
        }
    }

    /**
     * 创建 Boss 子弹 (通用)
     */
    createBossProjectile(x, y, angle, skillConfig) {
        const distance = 1000;
        const targetX = x + Math.cos(angle) * distance;
        const targetY = y + Math.sin(angle) * distance;

        const projectileConfig = {
            damage: skillConfig.DAMAGE || skillConfig.damage,
            speed: skillConfig.SPEED,
            spineAsset: skillConfig.SPINE_ASSET,
            animName: skillConfig.ANIM_NAME,
            scale: skillConfig.SCALE,
            radius: skillConfig.RADIUS,
            isBossProjectile: true,
            pierce: false,
            pierceCount: 1,
            rotationOffset: 0 // 龙息素材默认朝右，不需要额外偏移
        };

        try {
            const projectile = this.projectileManager.createSpineProjectile(
                x, y, targetX, targetY, projectileConfig
            );
            
            if (projectile) {
                // 标记为 Boss 子弹，防止伤害到怪物
                projectile.isBossProjectile = true;
                projectile.config = projectileConfig;
                // 存储初始速度
                projectile.velocityX = Math.cos(angle) * skillConfig.SPEED;
                projectile.velocityY = Math.sin(angle) * skillConfig.SPEED;
                
                this.bossProjectiles.push(projectile);
                return projectile;
            }
        } catch (error) {
            console.error('[BossManager] Failed to create projectile:', error);
        }
        return null;
    }

    /**
     * 更新方法 (每帧调用)
     * @param {number} time - 当前游戏时间
     */
    update(time) {
        // 更新 Boss
        if (this.boss && this.boss.active) {
            this.boss.update(
                this.player.sprite.x,
                this.player.sprite.y,
                time
            );
            
            // 同步 Boss 血条到 UI
            if (this.scene.uiManager) {
                this.scene.uiManager.updateBossHP(this.boss.health, this.boss.maxHealth, this.config.NAME);
                // 实时更新雷达指向 Boss
                this.scene.uiManager.showRadar(this.boss.x, this.boss.y, this.player);
            }
        } else {
            // Boss 不存在或不活跃时，确保隐藏血条
            if (this.scene.uiManager) {
                this.scene.uiManager.hideBossHP();
            }
        }
        
        // 更新 Boss 子弹
        this.updateBossProjectiles(time);
    }

    /**
     * 更新 Boss 子弹逻辑
     */
    updateBossProjectiles(time) {
        this.bossProjectiles = this.bossProjectiles.filter(proj => proj && !proj.isDestroyed);
        
        for (const proj of this.bossProjectiles) {
            if (proj.isTracking) {
                this.updateTrackingLogic(proj);
            }
        }
    }

    /**
     * 追踪子弹逻辑
     */
    updateTrackingLogic(proj) {
        // 计算移动距离
        const distMoved = Phaser.Math.Distance.Between(proj.x, proj.y, proj.lastX, proj.lastY);
        proj.traveledDistance += distMoved;
        proj.lastX = proj.x;
        proj.lastY = proj.y;

        // 超过追踪距离，停止追踪并保持直线
        if (proj.traveledDistance >= proj.maxTrackingDistance) {
            proj.isTracking = false;
            return;
        }

        // 向玩家转向
        const targetAngle = Phaser.Math.Angle.Between(proj.x, proj.y, this.player.sprite.x, this.player.sprite.y);
        const currentAngle = Math.atan2(proj.velocityY, proj.velocityX);
        
        // 平滑转向 (插值)
        const lerpFactor = 0.05;
        let newAngle = Phaser.Math.Angle.RotateTo(currentAngle, targetAngle, lerpFactor);
        
        const speed = proj.config.speed;
        proj.velocityX = Math.cos(newAngle) * speed;
        proj.velocityY = Math.sin(newAngle) * speed;
        
        if (proj.physicsContainer) {
            proj.physicsContainer.body.setVelocity(proj.velocityX, proj.velocityY);
        }
        if (proj.spineObject) {
            const rotationOffset = proj.config ? (proj.config.rotationOffset || 0) : 0;
            proj.spineObject.setRotation(newAngle + rotationOffset);
        }
    }

    /**
     * 移除过时的旧方法
     */
    // castDragonBreath 已经重写
    // createDragonBreathProjectile 已经重写
    // updateTrackingProjectile 已经重写
    
    /**
     * 获取 Boss 子弹列表
     * @returns {SpineProjectile[]}
     */
    getBossProjectiles() {
        return this.bossProjectiles.filter(p => p && !p.isDestroyed);
    }
    
    /**
     * 获取当前存活的 Boss
     * @returns {Boss|null}
     */
    getActiveBoss() {
        return (this.boss && this.boss.active) ? this.boss : null;
    }
    
    /**
     * Boss 被击杀时的处理
     * @param {Boss} boss - Boss 实例
     */
    onBossKilled(boss) {
        console.log('[BossManager] Boss killed! Spawning rewards...');
        
        // 掉落经验球
        this.spawnRewards(boss.x, boss.y);
        
        // 触发事件（可用于波次系统或其他逻辑）
        this.scene.events.emit('boss-killed', boss);
        
        // 震屏效果
        if (this.scene.cameras.main) {
            this.scene.cameras.main.shake(800, 0.02);
        }
        
        // 显示胜利文字
        this.showVictoryText();
        
        // 清除 Boss 引用
        this.boss = null;
    }
    
    /**
     * 生成掉落奖励
     * @param {number} x 
     * @param {number} y 
     */
    spawnRewards(x, y) {
        const drops = this.config.DROPS;
        
        // 掉落经验球
        if (this.scene.dropManager) {
            for (let i = 0; i < drops.EXP_ORB_COUNT; i++) {
                const offsetX = Phaser.Math.Between(-80, 80);
                const offsetY = Phaser.Math.Between(-80, 80);
                this.scene.dropManager.spawnExpOrb(x + offsetX, y + offsetY, drops.EXP_PER_ORB);
            }
            
            // 掉落灵石
            for (let i = 0; i < drops.SPIRIT_STONE_COUNT; i++) {
                const offsetX = Phaser.Math.Between(-60, 60);
                const offsetY = Phaser.Math.Between(-60, 60);
                this.scene.dropManager.spawnSpiritStone(x + offsetX, y + offsetY);
            }
        }
    }
    
    /**
     * 显示胜利文字
     */
    showVictoryText() {
        const victoryText = this.scene.add.text(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2,
            '🎉 BOSS 击败！🎉',
            {
                fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
                fontSize: '56px',
                fontStyle: 'bold',
                color: '#ffd700',
                stroke: '#000000',
                strokeThickness: 8
            }
        ).setOrigin(0.5).setDepth(1000);
        
        this.scene.tweens.add({
            targets: victoryText,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            repeat: 1,
            onComplete: () => {
                this.scene.tweens.add({
                    targets: victoryText,
                    y: victoryText.y - 50,
                    alpha: 0,
                    duration: 800,
                    delay: 500,
                    onComplete: () => victoryText.destroy()
                });
            }
        });
    }
    
    /**
     * 移除 Boss 子弹
     * @param {*} projectile 
     */
    removeBossProjectile(projectile) {
        const index = this.bossProjectiles.indexOf(projectile);
        if (index > -1) {
            this.bossProjectiles.splice(index, 1);
        }
    }
    
    /**
     * 销毁管理器
     */
    destroy() {
        // 销毁 Boss
        if (this.boss) {
            this.boss.destroy();
            this.boss = null;
        }
        
        // 销毁所有 Boss 子弹
        for (const proj of this.bossProjectiles) {
            if (proj && proj.destroy) {
                proj.destroy();
            }
        }
        this.bossProjectiles = [];
        
        console.log('[BossManager] Destroyed');
    }
}
