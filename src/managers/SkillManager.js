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
                this.firePoisonDart(config, pointer);
                break;
        }

        // Set next cooldown
        this.cooldowns.set(id, time + config.COOLDOWN);
    }

    fireFlyingSword(config, pointer) {
        // Similar to basic attack but with pierce and specific visual
        let finalConfig = { ...config };
        
        // Removed Frozen Sword Synergy logic as it's no longer in config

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
            // Add shake params
            finalConfig.SHAKE_INTENSITY = effect.SHAKE_INTENSITY;
            finalConfig.SHAKE_DURATION = effect.SHAKE_DURATION;
        }

        this.projectileManager.createProjectile(
            this.player.sprite.x,
            this.player.sprite.y,
            pointer.worldX,
            pointer.worldY,
            finalConfig
        );
    }

    firePoisonDart(config, pointer) {
        // Poison Dart: Projectile that applies poison
        this.projectileManager.createProjectile(
            this.player.sprite.x,
            this.player.sprite.y,
            pointer.worldX,
            pointer.worldY,
            config
        );
    }
}
