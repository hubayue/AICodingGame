/**
 * HealthBarSystem - 玉石血条系统
 * 
 * 位于屏幕左上角的玉石质感血条，支持平滑动画和护盾预留接口。
 */

import { UIComponent } from '../core/UIComponent.js';
import { UITheme } from '../core/UITheme.js';

export class HealthBarSystem extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} [config={}]
     * @param {number} [config.width=200] - 血条宽度
     * @param {number} [config.height=24] - 血条高度
     * @param {number} [config.maxHealth=100] - 最大生命值
     */
    constructor(scene, x, y, config = {}) {
        const mergedConfig = {
            depth: UITheme.DEPTH.HUD,
            width: config.width || 200,
            height: config.height || 24,
            maxHealth: config.maxHealth || 100,
            ...config
        };
        
        super(scene, x, y, mergedConfig);

        this.barWidth = this.config.width;
        this.barHeight = this.config.height;
        this.maxHealth = this.config.maxHealth;
        this.currentHealth = this.maxHealth;
        this.shield = 0;
    }

    build() {
        // 从 config 读取尺寸
        const width = this.config.width;
        const height = this.config.height;
        const maxHealth = this.config.maxHealth;
        
        // === 背景框（深色底） ===
        this.bgFrame = this.scene.add.graphics();
        this._drawFrameWithSize(this.bgFrame, 0, 0, width, height, 0x1A1A2E, 0.8);
        this.container.add(this.bgFrame);

        // === 血条填充（玉石红色） ===
        this.healthFill = this.scene.add.graphics();
        this.container.add(this.healthFill);

        // === 护盾条（蓝色，预留） ===
        this.shieldFill = this.scene.add.graphics();
        this.container.add(this.shieldFill);

        // === 高光层（玉石光泽） ===
        this.glossLayer = this.scene.add.graphics();
        this.container.add(this.glossLayer);

        // === 边框装饰 ===
        this.borderGraphics = this.scene.add.graphics();
        this._drawBorderWithSize(this.borderGraphics, 0, 0, width, height);
        this.container.add(this.borderGraphics);

        // === 血量数字 ===
        this.healthText = this.scene.add.text(
            width / 2, height / 2,
            `${maxHealth}/${maxHealth}`,
            {
                fontFamily: 'Arial',
                fontSize: '14px',
                fontStyle: 'bold',
                fill: '#FFFFFF',
                stroke: '#000000',
                strokeThickness: 2
            }
        );
        this.healthText.setOrigin(0.5, 0.5);
        this.container.add(this.healthText);

        // 固定到相机
        this.container.setScrollFactor(0);

        // 初始绘制
        this._drawHealthBarWithSize(1, width, height);
    }
    
    /**
     * 绘制圆角矩形框（build 时使用）
     */
    _drawFrameWithSize(graphics, x, y, width, height, color, alpha) {
        graphics.clear();
        graphics.fillStyle(color, alpha);
        graphics.fillRoundedRect(x, y, width, height, 6);
    }
    
    /**
     * 绘制边框（build 时使用）
     */
    _drawBorderWithSize(graphics, x, y, width, height) {
        graphics.clear();
        graphics.lineStyle(2, 0xFFD700, 0.8);
        graphics.strokeRoundedRect(x, y, width, height, 6);
        
        graphics.lineStyle(1, 0x000000, 0.5);
        graphics.strokeRoundedRect(x + 2, y + 2, width - 4, height - 4, 4);
    }
    
    /**
     * 绘制血条填充（build 时使用）
     */
    _drawHealthBarWithSize(progress, width, height) {
        if (!this.healthFill || !this.glossLayer) return;
        
        this.healthFill.clear();
        this.glossLayer.clear();

        const fillWidth = (width - 6) * progress;
        if (fillWidth <= 0) return;

        const baseColor = 0xE74C3C;
        const darkColor = 0xB03A2E;

        this.healthFill.fillStyle(darkColor, 1);
        this.healthFill.fillRoundedRect(3, 3, fillWidth, height - 6, 4);

        this.healthFill.fillStyle(baseColor, 1);
        this.healthFill.fillRoundedRect(3, 4, fillWidth, height - 10, 4);

        this.glossLayer.fillStyle(0xFFFFFF, 0.3);
        this.glossLayer.fillRoundedRect(4, 5, fillWidth - 2, (height - 10) / 3, 2);
    }

    /**
     * 绘制圆角矩形框
     */
    _drawFrame(graphics, x, y, width, height, color, alpha) {
        graphics.clear();
        graphics.fillStyle(color, alpha);
        graphics.fillRoundedRect(x, y, width, height, 6);
    }

    /**
     * 绘制边框
     */
    _drawBorder(graphics, x, y, width, height) {
        graphics.clear();
        graphics.lineStyle(2, 0xFFD700, 0.8); // 金色边框
        graphics.strokeRoundedRect(x, y, width, height, 6);
        
        // 添加内边框（深色）
        graphics.lineStyle(1, 0x000000, 0.5);
        graphics.strokeRoundedRect(x + 2, y + 2, width - 4, height - 4, 4);
    }

    /**
     * 绘制血条填充
     * @param {number} progress - 0 到 1 的血量百分比
     */
    _drawHealthBar(progress) {
        this.healthFill.clear();
        this.glossLayer.clear();

        const fillWidth = (this.barWidth - 6) * progress;
        if (fillWidth <= 0) return;

        // 玉石红色渐变
        const baseColor = 0xE74C3C;
        const darkColor = 0xB03A2E;
        
        // 底层深色
        this.healthFill.fillStyle(darkColor, 1);
        this.healthFill.fillRoundedRect(3, 3, fillWidth, this.barHeight - 6, 4);

        // 中层主色
        this.healthFill.fillStyle(baseColor, 1);
        this.healthFill.fillRoundedRect(3, 4, fillWidth, this.barHeight - 10, 4);

        // 顶部高光（玉石光泽）
        this.glossLayer.fillStyle(0xFFFFFF, 0.3);
        this.glossLayer.fillRoundedRect(4, 5, fillWidth - 2, (this.barHeight - 10) / 3, 2);
    }

    /**
     * 更新血量
     * @param {number} current - 当前血量
     * @param {number} max - 最大血量
     */
    updateHealth(current, max) {
        this.maxHealth = max;
        const oldProgress = this.currentHealth / this.maxHealth;
        this.currentHealth = Math.max(0, current);
        const newProgress = this.currentHealth / this.maxHealth;

        // 平滑动画
        this.scene.tweens.addCounter({
            from: oldProgress,
            to: newProgress,
            duration: 200,
            ease: 'Linear',
            onUpdate: (tween) => {
                this._drawHealthBar(tween.getValue());
            }
        });

        // 更新文本
        this.healthText.setText(`${Math.floor(this.currentHealth)}/${this.maxHealth}`);

        // 低血量时变色
        if (newProgress <= 0.3) {
            this.healthText.setFill('#FF6666');
        } else {
            this.healthText.setFill('#FFFFFF');
        }
    }

    /**
     * 设置护盾值（预留接口）
     * @param {number} shield - 护盾值
     */
    setShield(shield) {
        this.shield = shield;
        // TODO: 绘制护盾条（蓝色覆盖层）
        this.shieldFill.clear();
        
        if (shield > 0) {
            const shieldProgress = Math.min(shield / this.maxHealth, 1);
            const shieldWidth = (this.barWidth - 6) * shieldProgress;
            
            this.shieldFill.fillStyle(0x3498DB, 0.5);
            this.shieldFill.fillRoundedRect(3, 2, shieldWidth, this.barHeight - 4, 4);
        }
    }

    /**
     * 检查是否触发低血量滤镜
     * @returns {boolean}
     */
    isLowHealth() {
        return (this.currentHealth / this.maxHealth) <= 0.3;
    }

    /**
     * 获取血量百分比
     * @returns {number} 0 到 1 的百分比
     */
    getHealthPercent() {
        return this.currentHealth / this.maxHealth;
    }
}
