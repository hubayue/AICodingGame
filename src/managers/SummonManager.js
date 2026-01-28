/**
 * SummonManager - 召唤物管理器
 * 
 * 管理灵猫分身的召唤和生命周期
 * 
 * 核心职责：
 * - 召唤技能释放
 * - 灵猫等级管理 (跟随天赋升级)
 * - 灵猫列表维护
 * - 升级时自动补充灵猫
 * 
 * 等级效果:
 * - Lv1: 1只灵猫，基础能力
 * - Lv2: 2只灵猫，+20%攻击 +15%移速
 * - Lv3: 3只灵猫，+40%攻击 +30%移速，攻击减速
 * - Lv4: 3只灵猫，+60%攻击，第1只获得九命被动
 */

import { GameConfig } from '../config.js';
import { Summon } from '../entities/Summon.js';

export class SummonManager {
    /**
     * @param {Phaser.Scene} scene - 场景实例
     * @param {Player} player - 玩家实例
     * @param {EnemyManager} enemyManager - 敌人管理器
     */
    constructor(scene, player, enemyManager) {
        this.scene = scene;
        this.player = player;
        this.enemyManager = enemyManager;
        
        const config = GameConfig.SUMMON;
        
        // 召唤物列表
        this.summons = [];
        
        // 冷却管理
        this.cooldown = config.COOLDOWN;
        this.lastCastTime = -this.cooldown; // 初始即可使用
        
        // 等级 (由天赋系统设置)
        this.level = 1;
        
        // 最大召唤数量
        this.maxCount = config.MAX_COUNT;
        
        // 技能是否已解锁 (需要先通过升级面板解锁)
        this.isUnlocked = false;
    }
    
    /**
     * 解锁召唤技能
     */
    unlock() {
        this.isUnlocked = true;
        console.log('[SummonManager] 灵猫分身技能已解锁!');
        
        // 解锁后立即召唤第一只灵猫
        this.scene.time.delayedCall(100, () => {
            this.summonAllAllowed();
        });
    }
    
    /**
     * 设置等级 (由天赋系统调用)
     * @param {number} newLevel - 新等级 (1-4)
     */
    setLevel(newLevel) {
        const oldLevel = this.level;
        this.level = Math.min(4, Math.max(1, newLevel));
        
        if (this.level > oldLevel) {
            console.log(`[SummonManager] 灵猫分身升级! Lv${oldLevel} -> Lv${this.level}`);
            this._onLevelUp(oldLevel);
        }
    }
    
    /**
     * 天赋升级时的处理
     * @private
     */
    _onLevelUp(oldLevel) {
        // 更新所有存活灵猫的等级加成
        const aliveSummons = this.getAliveSummons();
        for (const summon of aliveSummons) {
            summon.setLevelBonuses(this.level);
            summon.playLevelUpEffect();
        }
        
        // 检查是否需要补充灵猫
        const maxAllowed = this.getMaxSummonsForLevel();
        const currentCount = aliveSummons.length;
        
        if (currentCount < maxAllowed) {
            // 延迟召唤，给升级特效留出时间
            this.scene.time.delayedCall(500, () => {
                this.summonAllAllowed();
            });
            
            console.log(`[SummonManager] 升级奖励: 可再召唤 ${maxAllowed - currentCount} 只灵猫`);
        }
        
        // Lv4 赋予九命被动
        if (this.level >= 4) {
            const firstSummon = aliveSummons[0];
            if (firstSummon && !firstSummon.hasNineLives && !firstSummon.nineLivesUsed) {
                firstSummon.hasNineLives = true;
                firstSummon.createNineLivesIndicator();
                console.log('[SummonManager] 九命被动已赋予第一只灵猫');
            }
        }
    }
    
    /**
     * 召唤所有允许的灵猫 (补满)
     */
    summonAllAllowed() {
        if (!this.isUnlocked) return;
        
        const maxAllowed = this.getMaxSummonsForLevel();
        const currentCount = this.getAliveSummons().length;
        const toSpawn = maxAllowed - currentCount;
        
        for (let i = 0; i < toSpawn; i++) {
            this.scene.time.delayedCall(i * 300, () => {
                this.spawnSummon();
            });
        }
    }
    
    /**
     * 检查技能是否就绪
     */
    isReady(time) {
        if (!this.isUnlocked) return false;
        return time - this.lastCastTime >= this.cooldown;
    }
    
    /**
     * 获取剩余冷却时间 (毫秒)
     */
    getRemainingCooldown(time) {
        const elapsed = time - this.lastCastTime;
        return Math.max(0, this.cooldown - elapsed);
    }
    
    /**
     * 获取冷却进度 (0-1, 1=就绪)
     */
    getCooldownProgress(time) {
        if (!this.isUnlocked) return 0;
        const elapsed = time - this.lastCastTime;
        return Math.min(1, elapsed / this.cooldown);
    }
    
    /**
     * 释放召唤技能 (T键按下时)
     * @param {number} time - 当前游戏时间
     * @returns {boolean} 是否成功释放
     */
    castSummon(time) {
        if (!this.isUnlocked) {
            console.log('[SummonManager] 技能未解锁');
            return false;
        }
        
        if (!this.isReady(time)) {
            console.log('[SummonManager] 技能冷却中');
            return false;
        }
        
        // 计算当前等级允许的最大召唤数量
        const maxAllowed = this.getMaxSummonsForLevel();
        const currentCount = this.getAliveSummons().length;
        
        if (currentCount >= maxAllowed) {
            console.log('[SummonManager] 已达到当前等级最大召唤数量');
            return false;
        }
        
        // 执行召唤
        this.lastCastTime = time;
        this.spawnSummon();
        
        return true;
    }
    
    /**
     * 获取当前等级允许的最大召唤数量
     */
    getMaxSummonsForLevel() {
        if (this.level >= 3) return 3; // Lv3+ 最多3只
        if (this.level >= 2) return 2; // Lv2 最多2只
        return 1; // Lv1 只有1只
    }
    
    /**
     * 生成一只灵猫
     */
    spawnSummon() {
        const aliveSummons = this.getAliveSummons();
        const index = aliveSummons.length;
        
        // 检查是否超过最大数量
        if (index >= this.getMaxSummonsForLevel()) {
            console.log('[SummonManager] 已达到最大召唤数量');
            return null;
        }
        
        // 检查是否有九命被动资格 (Lv4 第一只灵猫)
        const hasNineLives = this.level >= 4 && index === 0 && 
                            !aliveSummons.some(s => s.hasNineLives);
        
        // 计算生成位置 (玩家周围随机位置)
        const angle = Phaser.Math.Between(0, 360) * (Math.PI / 180);
        const distance = Phaser.Math.Between(60, 100);
        const x = this.player.sprite.x + Math.cos(angle) * distance;
        const y = this.player.sprite.y + Math.sin(angle) * distance;
        
        // 创建灵猫
        const summon = new Summon(this.scene, x, y, index, hasNineLives);
        summon.setLevelBonuses(this.level);
        
        this.summons.push(summon);
        
        console.log(`[SummonManager] 召唤灵猫 #${index + 1}${hasNineLives ? ' (九命)' : ''} - Lv${this.level}`);
        
        return summon;
    }
    
    /**
     * 获取存活的召唤物列表
     */
    getAliveSummons() {
        return this.summons.filter(s => s && s.active);
    }
    
    /**
     * 当召唤物击杀敌人时调用 (可用于未来扩展，如显示击杀统计)
     */
    onSummonKill() {
        // 目前不需要独立经验系统，仅记录日志
        // console.log('[SummonManager] 灵猫击杀敌人');
    }
    
    /**
     * 更新方法 (每帧调用)
     * @param {number} time - 当前游戏时间
     */
    update(time) {
        // 清理已死亡的召唤物
        this.summons = this.summons.filter(s => {
            if (!s || !s.sprite || !s.sprite.active) {
                return false;
            }
            return true;
        });
        
        // 获取敌人列表
        const enemies = this.enemyManager.getEnemies();
        
        // 更新所有存活的召唤物
        for (const summon of this.summons) {
            if (summon.active) {
                summon.update(time, this.player, enemies);
            }
        }
    }
    
    /**
     * 获取所有召唤物
     */
    getSummons() {
        return this.summons;
    }
    
    /**
     * 获取当前等级
     */
    getLevel() {
        return this.level;
    }
    
    /**
     * 获取召唤物数量信息
     */
    getSummonCount() {
        return {
            current: this.getAliveSummons().length,
            max: this.getMaxSummonsForLevel()
        };
    }
    
    /**
     * 销毁所有召唤物
     */
    destroyAll() {
        for (const summon of this.summons) {
            if (summon) {
                summon.destroy();
            }
        }
        this.summons = [];
    }
    
    /**
     * 重置
     */
    reset() {
        this.destroyAll();
        this.level = 1;
        this.lastCastTime = -this.cooldown;
        this.isUnlocked = false;
    }
    
    /**
     * 销毁
     */
    destroy() {
        this.destroyAll();
    }
}
