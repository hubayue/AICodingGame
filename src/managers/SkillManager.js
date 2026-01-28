/**
 * SkillManager - 主动技能管理器
 * 
 * 管理玩家的主动技能解锁、CD和释放
 * 技能通过键位主动触发，而不是自动释放
 */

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

        // 技能槽位状态 (keyCode -> SkillSlotState)
        this.slots = new Map([
            ['Q', { skillId: null, level: 0, cooldownEnd: 0 }],
            ['E', { skillId: null, level: 0, cooldownEnd: 0 }],
            ['R', { skillId: null, level: 0, cooldownEnd: 0 }],
            ['T', { skillId: null, level: 0, cooldownEnd: 0 }]  // 灵猫分身
        ]);
        
        // 技能ID到键位的映射
        this.skillToKey = new Map([
            ['flying_sword', 'Q'],
            ['fireball', 'E'],
            ['poison_dart', 'R'],
            ['spirit_cat', 'T']  // 灵猫分身
        ]);
        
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
    }

    /**
     * 解锁或升级技能
     * @param {string} skillId 
     * @returns {boolean} 是否成功
     */
    unlockSkill(skillId) {
        // 特殊处理: 召唤技能
        if (skillId === GameConfig.SUMMON.ID) {
            return this._unlockSummonSkill();
        }
        
        const keyCode = this.skillToKey.get(skillId);
        if (!keyCode) {
            console.warn(`SkillManager: 未知技能ID ${skillId}`);
            return false;
        }
        
        const slot = this.slots.get(keyCode);
        if (!slot) return false;
        
        // 查找技能配置
        let skillConfig = null;
        let skillType = '';
        for (const [key, conf] of Object.entries(GameConfig.SKILLS)) {
            if (conf.ID === skillId) {
                skillConfig = conf;
                skillType = key.toLowerCase();
                break;
            }
        }
        
        if (!skillConfig) {
            console.warn(`SkillManager: 技能配置不存在 ${skillId}`);
            return false;
        }
        
        if (slot.skillId === null) {
            // 首次解锁
            slot.skillId = skillId;
            slot.level = 1;
            slot.cooldownEnd = 0;
            this.tags[skillType] = true;
            console.log(`解锁技能: ${skillConfig.NAME} (${keyCode}键)`);
            
            // 通知UI更新
            this.notifyUIUpdate(keyCode);
            
            // 检查融合技
            this.checkSynergies();
        } else {
            // 升级
            slot.level++;
            console.log(`升级技能: ${skillConfig.NAME} 至 ${slot.level} 级`);
            
            // 通知UI更新
            this.notifyUIUpdate(keyCode);
        }
        
        return true;
    }
    
    /**
     * 解锁或升级召唤技能 (灵猫分身)
     * @private
     * @returns {boolean} 是否成功
     */
    _unlockSummonSkill() {
        const keyCode = 'T';
        const slot = this.slots.get(keyCode);
        
        if (!slot) {
            console.warn('SkillManager: T槽位不存在');
            return false;
        }
        
        if (!this.scene.summonManager) {
            console.warn('SkillManager: SummonManager 未初始化');
            return false;
        }
        
        const config = GameConfig.SUMMON;
        
        if (slot.skillId === null) {
            // 首次解锁
            slot.skillId = config.ID;
            slot.level = 1;
            slot.cooldownEnd = 0;
            
            // 解锁 SummonManager 并设置等级
            this.scene.summonManager.unlock();
            this.scene.summonManager.setLevel(1);
            
            console.log(`解锁技能: ${config.NAME} (${keyCode}键) Lv1`);
            
            // 通知UI更新 (特殊处理召唤技能)
            this._notifySummonUIUpdate(slot);
        } else {
            // 升级 (最高4级)
            if (slot.level < 4) {
                slot.level++;
                this.scene.summonManager.setLevel(slot.level);
                console.log(`升级技能: ${config.NAME} 至 ${slot.level} 级`);
                
                // 通知UI更新
                this._notifySummonUIUpdate(slot);
            } else {
                console.log(`${config.NAME} 已满级`);
            }
        }
        
        return true;
    }
    
    /**
     * 通知UI更新召唤技能槽位
     * @private
     */
    _notifySummonUIUpdate(slot) {
        if (!this.scene.uiManager) return;
        
        const config = GameConfig.SUMMON;
        
        // T键对应槽位索引3
        this.scene.uiManager.setSkill(3, {
            skillId: config.ID,
            iconKey: 'Talent4',
            level: slot.level,
            color: 0x7B68EE  // 淡紫色
        });
    }
    
    /**
     * 通知UI更新技能槽位
     * @param {string} keyCode 
     */
    notifyUIUpdate(keyCode) {
        if (!this.scene.uiManager) return;
        
        const slot = this.slots.get(keyCode);
        if (!slot || !slot.skillId) return;
        
        // 查找技能配置
        let skillConfig = null;
        for (const [key, conf] of Object.entries(GameConfig.SKILLS)) {
            if (conf.ID === slot.skillId) {
                skillConfig = conf;
                break;
            }
        }
        
        if (!skillConfig) return;
        
        // 获取槽位索引 (Q=0, E=1, R=2, T=3)
        const slotIndex = { 'Q': 0, 'E': 1, 'R': 2, 'T': 3 }[keyCode];
        if (slotIndex === undefined) return;
        
        // 获取技能图标key
        const iconKeyMap = {
            'flying_sword': 'skill_metal',
            'fireball': 'skill_fire',
            'poison_dart': 'skill_wood',
            'spirit_cat': 'Talent4'   // 灵猫分身用Talent4卡片作为图标
        };
        
        this.scene.uiManager.setSkill(slotIndex, {
            skillId: slot.skillId,
            iconKey: iconKeyMap[slot.skillId],
            level: slot.level,
            color: skillConfig.COLOR
        });
    }

    /**
     * 检查技能是否已解锁
     * @param {string} keyCode 
     */
    hasSkill(keyCode) {
        const slot = this.slots.get(keyCode);
        return slot && slot.skillId !== null;
    }
    
    /**
     * 获取技能等级
     * @param {string} skillId 
     */
    getSkillLevel(skillId) {
        const keyCode = this.skillToKey.get(skillId);
        if (!keyCode) return 0;
        
        const slot = this.slots.get(keyCode);
        return slot ? slot.level : 0;
    }

    /**
     * 主动释放技能
     * @param {string} keyCode - 'Q', 'E', 'R'
     * @param {number} time - 当前游戏时间
     * @param {number} targetX - 目标X坐标
     * @param {number} targetY - 目标Y坐标
     * @returns {boolean} 是否成功释放
     */
    castSkill(keyCode, time, targetX, targetY) {
        const slot = this.slots.get(keyCode);
        
        // 检查技能是否解锁
        if (!slot || slot.skillId === null) {
            return false;
        }
        
        // 检查CD
        if (time < slot.cooldownEnd) {
            return false;
        }
        
        // 检查玩家状态
        if (this.player.isDead || this.player.isHurt) {
            return false;
        }
        
        // 查找技能配置
        let skillConfig = null;
        for (const [key, conf] of Object.entries(GameConfig.SKILLS)) {
            if (conf.ID === slot.skillId) {
                skillConfig = conf;
                break;
            }
        }
        
        if (!skillConfig) return false;
        
        // 执行技能
        this.executeSkill(slot.skillId, slot.level, skillConfig, targetX, targetY);
        
        // 设置CD
        slot.cooldownEnd = time + skillConfig.COOLDOWN;
        
        return true;
    }
    
    /**
     * 执行技能逻辑
     */
    executeSkill(skillId, level, config, targetX, targetY) {
        // 播放技能动画
        if (this.player.playSkillAnimation) {
            this.player.playSkillAnimation();
        }
        
        // 延迟发射子弹（等待技能动画约25帧 ≈ 417ms）
        this.scene.time.delayedCall(417, () => {
            // 确保玩家还活着
            if (this.player.isDead) return;
            
            // 获取发射位置（从手臂骨骼）
            let playerX, playerY;
            if (this.player.getProjectileSpawnPosition) {
                const spawnPos = this.player.getProjectileSpawnPosition();
                playerX = spawnPos.x;
                playerY = spawnPos.y;
            } else {
                playerX = this.player.physicsContainer.x;
                playerY = this.player.physicsContainer.y;
            }
            
            switch (skillId) {
                case 'flying_sword':
                    this.castFlyingSword(level, config, playerX, playerY, targetX, targetY);
                    break;
                case 'fireball':
                    this.castFireball(level, config, playerX, playerY, targetX, targetY);
                    break;
                case 'poison_dart':
                    this.castPoisonDart(level, config, playerX, playerY, targetX, targetY);
                    break;
            }
        });
    }
    
    /**
     * 释放飞剑术
     * Lv1: 穿透2个敌人
     * Lv2: 齐射3枚，每枚穿透2个敌人
     * Lv3: 齐射5枚，每枚穿透3个敌人
     * Lv4: 齐射5枚，追踪+弹射2次（不穿透）
     */
    castFlyingSword(level, config, playerX, playerY, targetX, targetY) {
        try {
            // 根据等级获取配置
            const levelConfig = config.LEVELS ? config.LEVELS[level] : null;
            
            if (!levelConfig) {
                console.warn(`SkillManager: 飞剑术 Lv${level} 配置未找到，使用默认值`);
            }
            
            const pierce = levelConfig ? levelConfig.pierce : true;
            const pierceCount = levelConfig ? (levelConfig.pierceCount || 2) : 2;
            const tracking = levelConfig ? (levelConfig.tracking || false) : false;
            const multishot = levelConfig ? (levelConfig.multishot || 1) : 1;
            const bounceMode = levelConfig ? (levelConfig.bounceMode || false) : false;
            const bounceCount = levelConfig ? (levelConfig.bounceCount || 0) : 0;
            
            // 计算最终伤害: 玩家喵法 × 技能系数 × 境界倍率
            const skillCoeff = config.DAMAGE / 10;
            const finalDamage = Math.floor(this.player.baseDamage * skillCoeff * this.player.realmMultiplier);
            
            console.log(`释放飞剑术 Lv${level}: multishot=${multishot}, pierce=${pierce}, pierceCount=${pierceCount}, tracking=${tracking}, bounceMode=${bounceMode}, damage=${finalDamage}`);
            
            // 计算基础角度
            const baseAngle = Math.atan2(targetY - playerY, targetX - playerX);
            
            // 根据 multishot 数量计算角度偏移
            let angleOffsets = [0];
            if (multishot === 3) {
                // 3枚齐射：-15°, 0°, +15°
                angleOffsets = [-15, 0, 15].map(deg => deg * Math.PI / 180);
            } else if (multishot === 5) {
                // 5枚齐射：-20°, -10°, 0°, +10°, +20°
                angleOffsets = [-20, -10, 0, 10, 20].map(deg => deg * Math.PI / 180);
            }
            
            for (const offset of angleOffsets) {
                const angle = baseAngle + offset;
                const distance = 100; // 临时目标距离
                const projTargetX = playerX + Math.cos(angle) * distance;
                const projTargetY = playerY + Math.sin(angle) * distance;
                
                this.projectileManager.createSpineProjectile(
                    playerX, playerY,
                    projTargetX, projTargetY,
                    {
                        damage: finalDamage,
                        speed: config.SPEED,
                        spineAsset: config.SPINE_ASSET,
                        animName: config.ANIM_NAME,
                        scale: config.SCALE,
                        radius: config.RADIUS,
                        rotationOffset: config.ROTATION_OFFSET,
                        pierce: pierce,
                        pierceCount: pierceCount,
                        tracking: tracking,
                        bounceMode: bounceMode,      // Lv4 弹射模式
                        bounceCount: bounceCount,    // 弹射次数
                        color: config.COLOR
                    }
                );
            }
        } catch (err) {
            console.error('SkillManager: castFlyingSword 出错', err);
        }
    }
    
    /**
     * 释放火球术
     */
    castFireball(level, config, playerX, playerY, targetX, targetY) {
        // 计算最终伤害: 玩家喵法 × 技能系数 × 境界倍率
        const skillCoeff = config.DAMAGE / 10;
        let baseDamage = Math.floor(this.player.baseDamage * skillCoeff * this.player.realmMultiplier);
        
        let finalConfig = {
            damage: baseDamage,
            speed: config.SPEED,
            spineAsset: config.SPINE_ASSET,
            animName: config.ANIM_NAME,
            scale: config.SCALE,
            radius: config.RADIUS,
            rotationOffset: config.ROTATION_OFFSET,
            explosionRadius: config.EXPLOSION_RADIUS,
            color: config.COLOR,
            pierce: false,
            pierceCount: 1
        };
        
        // 应用三昧真火融合技
        if (this.synergies.has(GameConfig.SYNERGIES.SAMADHI_FIRE.ID)) {
            const effect = GameConfig.SYNERGIES.SAMADHI_FIRE.EFFECT;
            finalConfig.damage = Math.floor(baseDamage * effect.DAMAGE_MULTIPLIER);
            finalConfig.explosionRadius = Math.floor(config.EXPLOSION_RADIUS * effect.RADIUS_MULTIPLIER);
            finalConfig.color = effect.COLOR;
        }
        
        this.projectileManager.createSpineProjectile(
            playerX, playerY,
            targetX, targetY,
            finalConfig
        );
    }
    
    /**
     * 释放毒镖术
     */
    castPoisonDart(level, config, playerX, playerY, targetX, targetY) {
        // 计算最终伤害: 玩家喵法 × 技能系数 × 境界倍率
        const skillCoeff = config.DAMAGE / 10;
        const finalDamage = Math.floor(this.player.baseDamage * skillCoeff * this.player.realmMultiplier);
        
        this.projectileManager.createSpineProjectile(
            playerX, playerY,
            targetX, targetY,
            {
                damage: finalDamage,  // 使用境界属性计算的伤害
                speed: config.SPEED,
                spineAsset: config.SPINE_ASSET,
                animName: config.ANIM_NAME,
                scale: config.SCALE,
                radius: config.RADIUS,
                rotationOffset: config.ROTATION_OFFSET,
                poisonDuration: config.POISON_DURATION,
                poisonDamage: config.POISON_DAMAGE,
                color: config.COLOR,
                pierce: false,
                pierceCount: 1
            }
        );
    }

    /**
     * 检查技能CD状态
     * @param {string} keyCode 
     * @returns {boolean} 是否就绪
     */
    isSkillReady(keyCode) {
        const slot = this.slots.get(keyCode);
        if (!slot || slot.skillId === null) return false;
        
        return this.scene.time.now >= slot.cooldownEnd;
    }
    
    /**
     * 获取剩余CD时间（毫秒）
     * @param {string} keyCode 
     */
    getRemainingCooldown(keyCode) {
        const slot = this.slots.get(keyCode);
        if (!slot || slot.skillId === null) return 0;
        
        const remaining = slot.cooldownEnd - this.scene.time.now;
        return Math.max(0, remaining);
    }
    
    /**
     * 获取CD进度 (0-1, 1=就绪)
     * @param {string} keyCode 
     */
    getCooldownProgress(keyCode) {
        const slot = this.slots.get(keyCode);
        if (!slot || slot.skillId === null) return 1;
        
        // 查找技能配置获取总CD时间
        let skillConfig = null;
        for (const [key, conf] of Object.entries(GameConfig.SKILLS)) {
            if (conf.ID === slot.skillId) {
                skillConfig = conf;
                break;
            }
        }
        
        if (!skillConfig) return 1;
        
        const totalCooldown = skillConfig.COOLDOWN;
        const remaining = slot.cooldownEnd - this.scene.time.now;
        
        if (remaining <= 0) return 1;
        
        return 1 - (remaining / totalCooldown);
    }

    /**
     * 获取随机技能选项（用于升级面板）
     * @param {number} count 
     */
    getRandomSkillOptions(count = 3) {
        const options = [];
        const allSkills = Object.values(GameConfig.SKILLS);
        
        // 添加召唤技能到技能池
        const summonConfig = GameConfig.SUMMON;
        const summonSlot = this.slots.get('T');
        const summonLevel = summonSlot ? summonSlot.level : 0;
        const summonMaxed = summonLevel >= 4;
        
        // 合并所有可选技能
        const allOptions = [...allSkills];
        
        // 召唤技能未满级时加入选项池
        if (summonConfig && !summonMaxed) {
            allOptions.push({
                ID: summonConfig.ID,
                NAME: summonConfig.NAME,
                COLOR: 0x7B68EE, // 淡紫色
                KEY_CODE: summonConfig.KEY_CODE,
                isSummon: true,
                currentLevel: summonLevel
            });
        }
        
        // 洗牌算法
        const shuffled = [...allOptions].sort(() => 0.5 - Math.random());
        
        for (let i = 0; i < Math.min(count, shuffled.length); i++) {
            const skillConfig = shuffled[i];
            
            // 判断是否是召唤技能
            if (skillConfig.isSummon) {
                const currentLevel = skillConfig.currentLevel || 0;
                options.push({
                    id: skillConfig.ID,
                    name: skillConfig.NAME,
                    description: currentLevel > 0 
                        ? `升级至 ${currentLevel + 1} 级` 
                        : "召唤灵猫分身协助战斗",
                    color: skillConfig.COLOR,
                    isNew: currentLevel === 0,
                    level: currentLevel,
                    isSummon: true
                });
            } else {
                const currentLevel = this.getSkillLevel(skillConfig.ID);
                
                options.push({
                    id: skillConfig.ID,
                    name: skillConfig.NAME,
                    description: currentLevel > 0 
                        ? `升级至 ${currentLevel + 1} 级` 
                        : "新技能",
                    color: skillConfig.COLOR,
                    isNew: currentLevel === 0,
                    level: currentLevel
                });
            }
        }
        
        return options;
    }
    
    /**
     * 检查并激活融合技
     */
    checkSynergies() {
        for (const [key, syn] of Object.entries(GameConfig.SYNERGIES)) {
            if (this.synergies.has(syn.ID)) continue;

            const allReqsMet = syn.REQ.every(tag => this.tags[tag]);
            
            if (allReqsMet) {
                this.synergies.add(syn.ID);
                console.log(`融合技激活: ${syn.NAME}`);
            }
        }
    }

    /**
     * 更新方法（每帧调用，用于更新UI）
     * @param {number} time 
     */
    update(time) {
        // 更新技能槽位CD显示
        if (this.scene.uiManager && this.scene.uiManager.skillSlotPanel) {
            const keyToIndex = { 'Q': 0, 'E': 1, 'R': 2 };
            
            for (const [keyCode, slot] of this.slots) {
                if (slot.skillId === null) continue;
                
                const slotIndex = keyToIndex[keyCode];
                if (slotIndex === undefined) continue;
                
                const progress = this.getCooldownProgress(keyCode);
                const remainingMs = this.getRemainingCooldown(keyCode);
                
                // 更新CD遮罩和倒计时
                this.scene.uiManager.updateSkillCooldown(slotIndex, progress, remainingMs);
            }
        }
    }
    
    /**
     * 兼容旧接口：添加技能
     * @deprecated 使用 unlockSkill 代替
     */
    addSkill(skillId) {
        return this.unlockSkill(skillId);
    }
}
