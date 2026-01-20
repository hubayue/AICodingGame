/**
 * UIManager 类 - 重构版本
 * 
 * 管理游戏中所有的 UI 元素显示和更新。
 * 现在使用新的组件化 UI 系统。
 */

import { GameConfig } from '../config.js';
import { UITheme } from '../ui/core/UITheme.js';
import { HUDLabel } from '../ui/hud/HUDLabel.js';
import { GameOverPanel } from '../ui/panels/GameOverPanel.js';

export class UIManager {
    /**
     * 构造函数
     * @param {Phaser.Scene} scene - Phaser 场景实例
     */
    constructor(scene) {
        this.scene = scene;
        this.isGameOverShown = false;

        // 创建 UI 元素
        this.createUI();
    }

    /**
     * 创建 UI 元素
     */
    createUI() {
        const padding = UITheme.SPACING.PADDING_MD;

        // 生命值文本（左上角）
        this.healthLabel = new HUDLabel(this.scene, padding, padding, {
            prefix: '生命: ',
            initialValue: '100',
            align: 'left'
        });

        // 击杀数文本（右上角）
        this.killLabel = new HUDLabel(
            this.scene,
            GameConfig.CANVAS_WIDTH - padding,
            padding,
            {
                prefix: '击杀: ',
                initialValue: '0',
                align: 'right'
            }
        );

        // 时间文本（顶部中央）
        this.timeLabel = new HUDLabel(
            this.scene,
            GameConfig.CANVAS_WIDTH / 2,
            padding,
            {
                prefix: '时间: ',
                initialValue: '0秒',
                align: 'center'
            }
        );

        // 等级文本（左下角）
        this.levelLabel = new HUDLabel(
            this.scene,
            padding,
            GameConfig.CANVAS_HEIGHT - padding - 20,
            {
                prefix: '等级: ',
                initialValue: '1',
                align: 'left'
            }
        );

        // 游戏结束面板（预创建但隐藏）
        this.gameOverPanel = new GameOverPanel(this.scene);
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
        // 更新生命值显示
        const healthValue = Math.max(0, Math.floor(health));
        this.healthLabel.setValue(healthValue);

        // 生命值低时变红
        if (healthValue <= 30) {
            this.healthLabel.setColor(UITheme.COLORS.DANGER);
        } else {
            this.healthLabel.setColor(UITheme.COLORS.TEXT_LIGHT);
        }

        // 更新击杀数显示
        this.killLabel.setValue(kills);

        // 更新时间显示（转换为秒）
        const seconds = Math.floor(time / 1000);
        this.timeLabel.setValue(`${seconds}秒`);

        // 更新等级显示
        this.levelLabel.setValue(`${level} (EXP: ${exp}/${nextLevelExp})`);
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
     * 销毁 UI 管理器
     */
    destroy() {
        this.hideGameOver();

        if (this.healthLabel) {
            this.healthLabel.destroy();
            this.healthLabel = null;
        }
        if (this.killLabel) {
            this.killLabel.destroy();
            this.killLabel = null;
        }
        if (this.timeLabel) {
            this.timeLabel.destroy();
            this.timeLabel = null;
        }
        if (this.levelLabel) {
            this.levelLabel.destroy();
            this.levelLabel = null;
        }
        if (this.gameOverPanel) {
            this.gameOverPanel.destroy();
            this.gameOverPanel = null;
        }
    }
}
