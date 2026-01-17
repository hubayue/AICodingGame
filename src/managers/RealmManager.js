import { realmsData } from '../data/realms.js';

/**
 * 境界管理器
 * 处理局外成长系统：境界提升、灵石管理、存档读写
 */
export class RealmManager {
    constructor() {
        this.realms = realmsData;
        this.currentRealmIndex = 0;
        this.spiritStones = 0;
        
        // 加载存档
        this.load();
    }

    /**
     * 获取当前境界数据
     */
    getCurrentRealm() {
        return this.realms[this.currentRealmIndex];
    }

    /**
     * 获取下一个境界数据（如果没有则返回 null）
     */
    getNextRealm() {
        if (this.currentRealmIndex >= this.realms.length - 1) {
            return null;
        }
        return this.realms[this.currentRealmIndex + 1];
    }

    /**
     * 获取当前全局伤害倍率
     */
    getDamageMultiplier() {
        return this.getCurrentRealm().multiplier;
    }

    /**
     * 增加灵石
     * @param {number} amount 
     */
    addSpiritStones(amount) {
        this.spiritStones += amount;
        this.save();
    }

    /**
     * 尝试突破境界
     * @returns {object} { success: boolean, message: string }
     */
    attemptBreakthrough() {
        const nextRealm = this.getNextRealm();
        if (!nextRealm) {
            return { success: false, message: "已达最高境界！" };
        }

        if (this.spiritStones >= nextRealm.cost) {
            this.spiritStones -= nextRealm.cost;
            this.currentRealmIndex++;
            this.save();
            return { success: true, message: `突破成功！晋升为【${nextRealm.name}】` };
        } else {
            return { success: false, message: `灵石不足！需要 ${nextRealm.cost} 灵石。` };
        }
    }

    /**
     * 保存存档到 LocalStorage
     */
    save() {
        const saveData = {
            currentRealmIndex: this.currentRealmIndex,
            spiritStones: this.spiritStones
        };
        try {
            localStorage.setItem('xianxia_save_v1', JSON.stringify(saveData));
            console.log('Game Saved:', saveData);
        } catch (e) {
            console.error('Save failed:', e);
        }
    }

    /**
     * 从 LocalStorage 读取存档
     */
    load() {
        try {
            const saveStr = localStorage.getItem('xianxia_save_v1');
            if (saveStr) {
                const saveData = JSON.parse(saveStr);
                this.currentRealmIndex = saveData.currentRealmIndex || 0;
                this.spiritStones = saveData.spiritStones || 0;
                console.log('Game Loaded:', saveData);
            }
        } catch (e) {
            console.error('Load failed:', e);
        }
    }
}

// 单例模式导出
export const realmManager = new RealmManager();

// Expose to window for debugging/demo
window.realmManager = realmManager;
window.setSpiritStones = (amount) => {
    realmManager.spiritStones = amount;
    realmManager.save();
    console.log(`Spirit Stones set to ${amount}`);
};
window.clearSave = () => {
    localStorage.removeItem('xianxia_save_v1');
    console.log('Save cleared! Reloading page...');
    location.reload();
};