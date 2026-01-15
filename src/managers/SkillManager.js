import { GameConfig } from '../config.js';

export class SkillManager {
    /**
     * @param {Phaser.Scene} scene 
     * @param {Player} player
     * @param {ProjectileManager} projectileManager
     */
    constructor(scene, player, projectileManager) {
        this.scene = scene;
        this.player = player;
        this.projectileManager = projectileManager;

        this.activeSkills = new Map(); // id -> skill data
        this.cooldowns = new Map(); // id -> next fire time
        
        // Tags for synergy check
        this.tags = {
            metal: false,
            wood: false,
            water: false,
            fire: false,
            earth: false
        };
        
        // Active Synergies
        this.synergies = new Set();

        // Initialize with basic skill (Metal: Flying Sword) as starter? 
        // Or keep the default basic attack separate?
        // Let's replace basic attack with 'Flying Sword' logic eventually.
        // For now, we can add skills via `addSkill`.
    }

    /**
     * Add a skill to the player
     * @param {string} skillId 
     */
    addSkill(skillId) {
        let skillConfig = null;
        let type = '';

        // Find config based on ID
        for (const [key, conf] of Object.entries(GameConfig.SKILLS)) {
            if (conf.ID === skillId) {
                skillConfig = conf;
                type = key.toLowerCase();
                break;
            }
        }

        if (!skillConfig) {
            console.warn(`Skill ${skillId} not found!`);
            return;
        }

        // Add to active skills
        if (!this.activeSkills.has(skillId)) {
            this.activeSkills.set(skillId, {
                config: skillConfig,
                level: 1,
                type: type
            });
            this.tags[type] = true;
            this.cooldowns.set(skillId, 0);
            console.log(`Learned skill: ${skillConfig.NAME}`);
            
            // Check synergies
            this.checkSynergies();
        } else {
            // Upgrade logic (increase level, damage, etc.)
            const skill = this.activeSkills.get(skillId);
            skill.level++;
            console.log(`Upgraded skill: ${skillConfig.NAME} to level ${skill.level}`);
        }
    }

    /**
     * 获取 N 个随机技能选项
     * 优先返回已拥有技能的升级选项，然后是新技能
     * @param {number} count 
     */
    getRandomSkillOptions(count = 3) {
        const options = [];
        const allSkills = Object.values(GameConfig.SKILLS);
        
        // 1. 获取所有可用技能（包括已拥有的和未拥有的）
        // 暂时简单随机，不分权重
        // TODO: 权重逻辑 (优先升级)
        
        // 洗牌算法
        const shuffled = [...allSkills].sort(() => 0.5 - Math.random());
        
        for (let i = 0; i < Math.min(count, shuffled.length); i++) {
            const skillConfig = shuffled[i];
            const currentSkill = this.activeSkills.get(skillConfig.ID);
            
            options.push({
                id: skillConfig.ID,
                name: skillConfig.NAME,
                description: currentSkill 
                    ? `Upgrade to Level ${currentSkill.level + 1}` 
                    : "New Skill",
                color: skillConfig.COLOR,
                isNew: !currentSkill
            });
        }
        
        return options;
    }
    
    /**
     * 检查并激活融合技
     */
    checkSynergies() {
        for (const [key, syn] of Object.entries(GameConfig.SYNERGIES)) {
            if (this.synergies.has(syn.ID)) continue; // Already activated

            // Check requirements
            const allReqsMet = syn.REQ.every(tag => this.tags[tag]);
            
            if (allReqsMet) {
                this.synergies.add(syn.ID);
                console.log(`Synergy Activated: ${syn.NAME}`);
                // TODO: Show synergy activation UI
            }
        }
    }

    update(time, pointer) {
        // Iterate through all active skills and fire if cooldown ready
        for (const [id, skill] of this.activeSkills) {
            // Check if cooldown exists, default to 0 if not
            const nextFireTime = this.cooldowns.get(id) || 0;
            
            if (time >= nextFireTime) {
                this.executeSkill(id, skill, time, pointer);
            }
        }
    }

    executeSkill(id, skill, time, pointer) {
        const config = skill.config;

        switch (id) {
            case GameConfig.SKILLS.METAL.ID:
                this.fireFlyingSword(config, pointer);
                break;
            case GameConfig.SKILLS.FIRE.ID:
                this.fireFireball(config, pointer);
                break;
            case GameConfig.SKILLS.WOOD.ID:
                this.firePoisonVine(config, pointer);
                break;
            case GameConfig.SKILLS.WATER.ID:
                this.fireIceShard(config, pointer);
                break;
            case GameConfig.SKILLS.EARTH.ID:
                this.activateRockShield(config);
                break;
        }

        // Set next cooldown
        this.cooldowns.set(id, time + config.COOLDOWN);
    }

    fireFlyingSword(config, pointer) {
        // Similar to basic attack but with pierce and specific visual
        let finalConfig = { ...config };
        
        // Apply Frozen Sword Synergy
        if (this.synergies.has(GameConfig.SYNERGIES.FROZEN_SWORD.ID)) {
            const effect = GameConfig.SYNERGIES.FROZEN_SWORD.EFFECT;
            finalConfig.COLOR = effect.COLOR;
            // The slowing effect logic needs to be handled in CollisionManager
            // We can add a flag to the config
            finalConfig.IS_FROZEN = true; 
        }

        this.projectileManager.createProjectile(
            this.player.sprite.x,
            this.player.sprite.y,
            pointer.worldX,
            pointer.worldY,
            finalConfig
        );
    }

    fireFireball(config, pointer) {
        // Creates a fireball projectile
        let finalConfig = { ...config };

        // Apply Samadhi Fire Synergy
        if (this.synergies.has(GameConfig.SYNERGIES.SAMADHI_FIRE.ID)) {
            const effect = GameConfig.SYNERGIES.SAMADHI_FIRE.EFFECT;
            finalConfig.DAMAGE = Math.floor(config.DAMAGE * effect.DAMAGE_MULTIPLIER);
            finalConfig.EXPLOSION_RADIUS = Math.floor(config.EXPLOSION_RADIUS * effect.RADIUS_MULTIPLIER);
            finalConfig.COLOR = effect.COLOR;
        }

        this.projectileManager.createProjectile(
            this.player.sprite.x,
            this.player.sprite.y,
            pointer.worldX,
            pointer.worldY,
            finalConfig
        );
    }

    firePoisonVine(config, pointer) {
        // 毒藤：在鼠标位置生成一个持续伤害区域
        // 这里简化为发射一个静止的“陷阱”投射物，或者需要新的实体类型 AreaEffect
        // 暂时用不动的 Projectile 模拟
        const vine = this.projectileManager.createProjectile(
            this.player.sprite.x,
            this.player.sprite.y,
            pointer.worldX,
            pointer.worldY,
            { ...config, SPEED: 0 } // 覆盖速度为0，使其在原地生成（或者稍微飞一点距离）
        );
        
        // 如果想要在鼠标位置生成，而不是从玩家发射：
        vine.sprite.x = pointer.worldX;
        vine.sprite.y = pointer.worldY;
        vine.sprite.body.setVelocity(0, 0);

        // 设置生命周期 (Duration)
        this.scene.time.delayedCall(config.DURATION, () => {
            if (!vine.isDestroyed) {
                vine.destroy();
                this.projectileManager.removeProjectile(vine);
            }
        });
    }

    fireIceShard(config, pointer) {
        // 冰锥：类似于普通子弹，但碰撞逻辑会处理减速
        this.projectileManager.createProjectile(
            this.player.sprite.x,
            this.player.sprite.y,
            pointer.worldX,
            pointer.worldY,
            config
        );
    }

    activateRockShield(config) {
        // 岩盾：环绕玩家旋转的护盾
        // 这可能需要特殊的 Projectile 行为，或者在 SkillManager 中单独管理
        // 简单实现：创建几个围绕玩家旋转的 Projectile
        
        const count = 3; // 3个岩石
        const angleStep = (Math.PI * 2) / count;
        
        for (let i = 0; i < count; i++) {
            const angle = i * angleStep;
            const offsetX = Math.cos(angle) * config.RADIUS;
            const offsetY = Math.sin(angle) * config.RADIUS;
            
            const rock = this.projectileManager.createProjectile(
                this.player.sprite.x + offsetX,
                this.player.sprite.y + offsetY,
                this.player.sprite.x + offsetX, // Target doesn't matter much here
                this.player.sprite.y + offsetY,
                { ...config, SPEED: 0 }
            );

            // 给岩石添加自定义的更新逻辑（环绕）
            rock.customUpdate = (time) => {
                if (rock.isDestroyed || !this.player.sprite.active) return;
                
                // 计算新的角度
                const currentAngle = (time * config.ROTATION_SPEED) + (i * angleStep);
                const newX = this.player.sprite.x + Math.cos(currentAngle) * config.RADIUS;
                const newY = this.player.sprite.y + Math.sin(currentAngle) * config.RADIUS;
                
                rock.sprite.setPosition(newX, newY);
            };

            // 持续时间结束后销毁（或者岩盾是永久的直到破碎？）
            // Config 中有 COOLDOWN，假设是持续一段时间后消失，然后冷却
            // 或者它是被动的？这里假设它持续存在直到碰撞次数耗尽（类似 pierce）
            // 为了简化，让它持续存在，COOLDOWN 用于重新生成
            
            // 这里我们设置一个较长的持续时间，或者直到碰撞
            // 简单起见，让它持续 COOLDOWN 的时间
             this.scene.time.delayedCall(config.COOLDOWN - 500, () => { // 稍微提前一点销毁
                if (!rock.isDestroyed) {
                    rock.destroy();
                    this.projectileManager.removeProjectile(rock);
                }
            });
        }
    }
}
