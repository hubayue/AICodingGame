/**
 * UIManager 类 - V2 重构版本
 * 
 * 管理游戏中所有的 UI 元素显示和更新。
 * 集成了仙侠风格的 HUD 组件系统。
 */

import { GameConfig } from '../config.js';
import { UITheme } from '../ui/core/UITheme.js';
import { realmManager } from './RealmManager.js';
import { GameOverPanel } from '../ui/panels/GameOverPanel.js';

// 新 HUD 组件
import { ExperienceBar } from '../ui/hud/ExperienceBar.js';
import { HealthBarSystem } from '../ui/hud/HealthBarSystem.js';
import { DashIndicator } from '../ui/hud/DashIndicator.js';
import { ScrollStatsFrame } from '../ui/hud/ScrollStatsFrame.js';
import { SpiritStoneSlot } from '../ui/hud/SpiritStoneSlot.js';
import { SkillSlotPanel } from '../ui/hud/SkillSlotPanel.js';
import { DamageVignette } from '../ui/hud/DamageVignette.js';
import { RadarCompass } from '../ui/hud/RadarCompass.js';
import { BossHPBar } from '../ui/hud/BossHPBar.js';

export class UIManager {
    /**
     * 构造函数
     * @param {Phaser.Scene} scene - Phaser 场景实例
     */
    constructor(scene) {
        this.scene = scene;
        this.isGameOverShown = false;
        this.spiritStones = 0;

        // 创建 UI 元素
        this.createUI();
    }

    /**
     * 创建 UI 元素
     */
    createUI() {
        const padding = UITheme.SPACING.PADDING_MD;

        // ========== 左上角：血条 ==========
        
        // 获取境界属性中的凡心(最大生命值)
        const currentRealm = realmManager.getCurrentRealm();
        const maxHealth = currentRealm.stats.health || GameConfig.PLAYER.MAX_HEALTH;
        
        // 玉石血条
        this.healthBar = new HealthBarSystem(this.scene, padding, padding, {
            width: 200,
            height: 24,
            maxHealth: maxHealth
        });
        
        // 保存最大生命值供 update 使用
        this.maxHealth = maxHealth;

        // ========== 左上角：雷达指示器 (新增) ==========
        // 位于血条下方
        this.radar = new RadarCompass(
            this.scene, 
            padding + 40, 
            padding + 35 + 60 // 血条Y + 高度 + 间距
        );

        // ========== 顶部：Boss 血条 (新增) ==========
        this.bossHPBar = new BossHPBar(
            this.scene,
            GameConfig.CANVAS_WIDTH / 2,
            50
        );

        // ========== 右上角：卷轴统计框 ==========
        
        this.scrollStats = new ScrollStatsFrame(
            this.scene,
            GameConfig.CANVAS_WIDTH - 100,
            60,
            {
                width: 180,
                height: 90
            }
        );

        // ========== 右侧中间：灵石槽 ==========
        
        this.spiritStoneSlot = new SpiritStoneSlot(
            this.scene,
            GameConfig.CANVAS_WIDTH - 50,
            GameConfig.CANVAS_HEIGHT / 2,
            {
                width: 60,
                height: 80,
                useImage: true,  // 使用图片资源
                imageKey: 'spirit_stone_slot'
            }
        );

        // ========== 左下角：技能槽位 ==========
        
        // 技能槽面板配置
        const skillSlotSize = 56;
        const skillSlotCount = 4;
        
        this.skillSlotPanel = new SkillSlotPanel(
            this.scene,
            padding + 40,
            GameConfig.CANVAS_HEIGHT - 150,
            {
                slotSize: skillSlotSize,
                gap: 8,
                count: skillSlotCount
            }
        );

        // ========== 技能槽右边：冲刺指示器 ==========
        // 位置：技能槽面板右侧偏移
        const skillPanelWidth = skillSlotSize * 1.4 + skillSlotSize;  // 菱形布局宽度
        const dashX = padding + 40 + skillPanelWidth + 30;  // 技能槽右边 30px
        const dashY = GameConfig.CANVAS_HEIGHT - 150 + skillSlotSize * 0.7;  // 与技能槽中间对齐

        this.dashIndicator = new DashIndicator(this.scene, dashX, dashY, {
            maxCharges: 3,
            iconSize: 24,
            gap: 6
        });

        // ========== 底部：经验进度条 ==========
        
        this.experienceBar = new ExperienceBar(this.scene, {
            height: 10,
            yOffset: 15
        });

        // ========== 全屏特效：受伤滤镜 ==========
        
        this.damageVignette = new DamageVignette(this.scene, {
            threshold: 0.3
        });

        // ========== 游戏结束面板 ==========
        
        this.gameOverPanel = new GameOverPanel(this.scene);
    }

    /**
     * 更新 Boss 血条
     * @param {number} current 
     * @param {number} max 
     * @param {string} name 
     */
    updateBossHP(current, max, name) {
        if (this.bossHPBar) {
            this.bossHPBar.updateHP(current, max, name);
        }
    }

    /**
     * 隐藏 Boss 血条
     */
    hideBossHP() {
        if (this.bossHPBar) {
            this.bossHPBar.setVisible(false);
        }
    }

    /**
     * 更新 UI 显示
     * @param {number} health - 当前生命值
     * @param {number} kills - 击杀数量
     * @param {number} time - 游戏时间（毫秒）
     * @param {number} level - 当前等级
     * @param {number} exp - 当前经验
     * @param {number} nextLevelExp - 升级所需经验
     */
    update(health, kills, time, level = 1, exp = 0, nextLevelExp = 100) {
        // 更新血条 (使用境界属性的凡心作为最大生命值)
        this.healthBar.updateHealth(health, this.maxHealth);

        // 更新受伤滤镜
        const healthPercent = health / this.maxHealth;
        this.damageVignette.updateFromHealth(healthPercent);

        // 更新统计框
        this.scrollStats.updateStats(time, kills);
        
        // 根据击杀数更新境界
        const realm = this.scrollStats.calculateRealm(kills);
        this.scrollStats.updateRealm(realm);

        // 更新经验条
        this.experienceBar.updateExp(exp, nextLevelExp);

        // 更新雷达
        if (this.radar && this.radar.visible) {
            this.radar.update();
        }
    }

    /**
     * 更新冲刺状态
     * @param {object} state - { current, max }
     */
    updateDashState(state) {
        this.dashIndicator.updateCharges(state);
    }

    /**
     * 消耗冲刺（快捷方法）
     */
    consumeDash() {
        this.dashIndicator.consumeCharge();
    }

    /**
     * 恢复冲刺（快捷方法）
     */
    restoreDash() {
        this.dashIndicator.restoreCharge();
    }

    /**
     * 设置冲刺次数
     * @param {number} charges
     */
    setDashCharges(charges) {
        this.dashIndicator.setCharges(charges);
    }

    /**
     * 添加灵石（带飞行动画）
     * @param {number} amount - 增加数量
     * @param {number} fromX - 屏幕 X 坐标
     * @param {number} fromY - 屏幕 Y 坐标
     */
    addSpiritStones(amount, fromX, fromY) {
        this.spiritStones += amount;
        
        // 播放飞行动画
        this.spiritStoneSlot.playFlyInAnimation(fromX, fromY);
        
        // 延迟更新计数（等动画完成）
        this.scene.time.delayedCall(500, () => {
            this.spiritStoneSlot.updateCount(this.spiritStones);
        });
    }

    /**
     * 直接设置灵石数量（无动画）
     * @param {number} count
     */
    setSpiritStones(count) {
        this.spiritStones = count;
        this.spiritStoneSlot.updateCount(count);
    }

    /**
     * 设置技能槽位
     * @param {number} slotIndex
     * @param {object} skillData - { skillId, iconKey, level, color }
     */
    setSkillSlot(slotIndex, skillData) {
        this.skillSlotPanel.setSkill(slotIndex, skillData);
    }
    
    /**
     * 设置技能（快捷方法，用于 SkillManager 调用）
     * @param {number} slotIndex
     * @param {object} skillData
     */
    setSkill(slotIndex, skillData) {
        this.skillSlotPanel.setSkill(slotIndex, skillData);
    }

    /**
     * 更新技能冷却
     * @param {number} slotIndex
     * @param {number} progress - 0-1 (0=开始CD, 1=就绪)
     * @param {number} remainingMs - 剩余毫秒数（可选）
     */
    updateSkillCooldown(slotIndex, progress, remainingMs = 0) {
        this.skillSlotPanel.updateCooldown(slotIndex, progress);
        
        // 更新CD秒数显示 (即使是0也要调用，以便隐藏文本)
        this.skillSlotPanel.updateCooldownTimer(slotIndex, remainingMs);
    }

    /**
     * 播放升级动效
     * @returns {Promise}
     */
    playLevelUpEffect() {
        return this.experienceBar.playLevelUpEffect();
    }

    /**
     * 显示游戏结束界面
     * @param {number} survivalTime - 生存时间（毫秒）
     * @param {number} kills - 击杀数量
     * @param {Function} restartCallback - 重启游戏的回调函数
     */
    showGameOver(survivalTime, kills, restartCallback) {
        if (this.isGameOverShown) {
            return;
        }

        this.isGameOverShown = true;
        this.gameOverPanel.showWithStats(survivalTime, kills, restartCallback);
    }

    /**
     * 隐藏游戏结束界面
     */
    hideGameOver() {
        if (this.gameOverPanel) {
            this.gameOverPanel.hide();
        }
        this.isGameOverShown = false;
    }

    /**
     * 显示雷达指向目标
     * @param {number} x Target World X
     * @param {number} y Target World Y
     * @param {Player} player 
     */
    showRadar(x, y, player) {
        if (this.radar) {
            this.radar.setTarget(x, y, player);
        }
    }

    /**
     * 隐藏雷达
     */
    hideRadar() {
        if (this.radar) {
            this.radar.clearTarget();
        }
    }

    /**
     * 销毁 UI 管理器
     */
    destroy() {
        this.hideGameOver();

        // 销毁所有 HUD 组件
        const components = [
            this.healthBar,
            this.dashIndicator,
            this.scrollStats,
            this.spiritStoneSlot,
            this.skillSlotPanel,
            this.experienceBar,
            this.damageVignette,
            this.gameOverPanel
        ];

        components.forEach(component => {
            if (component && component.destroy) {
                component.destroy();
            }
        });

        if (this.radar && this.radar.destroy) {
            this.radar.destroy();
        }

        // 清空引用
        this.healthBar = null;
        this.dashIndicator = null;
        this.scrollStats = null;
        this.spiritStoneSlot = null;
        this.skillSlotPanel = null;
        this.experienceBar = null;
        this.damageVignette = null;
        this.gameOverPanel = null;
    }
}
