/**
 * DashIndicator - 冲刺次数指示器
 * 
 * 在血条下方显示 3 个猫爪图标，表示冲刺次数。
 * 使用时熄灭，冷却恢复时点亮。
 */

import { UIComponent } from '../core/UIComponent.js';
import { UITheme } from '../core/UITheme.js';

export class DashIndicator extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} [config={}]
     * @param {number} [config.maxCharges=3] - 最大冲刺次数
     * @param {number} [config.iconSize=28] - 图标大小
     * @param {number} [config.gap=8] - 图标间距
     */
    constructor(scene, x, y, config = {}) {
        // 先设置默认值到 config 中，以便 build() 可以访问
        const mergedConfig = {
            depth: UITheme.DEPTH.HUD,
            maxCharges: config.maxCharges || 3,
            iconSize: config.iconSize || 28,
            gap: config.gap || 8,
            ...config
        };
        
        super(scene, x, y, mergedConfig);

        // 从 config 中读取属性（这些在 build() 之后赋值，但 build() 使用 this.config）
        this.maxCharges = this.config.maxCharges;
        this.iconSize = this.config.iconSize;
        this.gap = this.config.gap;
        this.currentCharges = this.maxCharges;
        this.pawIcons = this._pawIcons || []; // 在 build() 中已创建
    }

    build() {
        // 从 config 读取属性
        const maxCharges = this.config.maxCharges;
        const iconSize = this.config.iconSize;
        const gap = this.config.gap;
        
        this._pawIcons = [];
        
        // 创建猫爪图标（使用 Graphics 绘制简化版）
        for (let i = 0; i < maxCharges; i++) {
            const pawContainer = this.scene.add.container(
                i * (iconSize + gap), 0
            );

            // 绘制猫爪图形
            const pawGraphics = this.scene.add.graphics();
            this._drawPawWithSize(pawGraphics, 0, 0, iconSize, 0x00FFFF, 1);
            pawContainer.add(pawGraphics);

            // 发光效果层
            const glowGraphics = this.scene.add.graphics();
            pawContainer.add(glowGraphics);

            this._pawIcons.push({
                container: pawContainer,
                paw: pawGraphics,
                glow: glowGraphics,
                isActive: true
            });

            this.container.add(pawContainer);
        }

        // 固定到相机
        this.container.setScrollFactor(0);
    }
    
    /**
     * 绘制猫爪图形（build 时使用的版本）
     */
    _drawPawWithSize(graphics, x, y, size, color, alpha) {
        graphics.clear();
        
        const halfSize = size / 2;
        const padSize = size * 0.25;
        const toeSize = size * 0.15;

        // 发光效果
        graphics.fillStyle(color, alpha * 0.3);
        graphics.fillCircle(x, y, halfSize + 2);

        // 主掌垫
        graphics.fillStyle(color, alpha);
        graphics.fillCircle(x, y + size * 0.1, padSize);

        // 四个脚趾
        const toePositions = [
            { x: x - size * 0.25, y: y - size * 0.2 },
            { x: x - size * 0.08, y: y - size * 0.3 },
            { x: x + size * 0.08, y: y - size * 0.3 },
            { x: x + size * 0.25, y: y - size * 0.2 }
        ];

        toePositions.forEach(pos => {
            graphics.fillCircle(pos.x, pos.y, toeSize);
        });
    }

    /**
     * 绘制猫爪图形（简化版）
     */
    _drawPaw(graphics, x, y, size, color, alpha) {
        graphics.clear();
        
        const halfSize = size / 2;
        const padSize = size * 0.25;
        const toeSize = size * 0.15;

        // 发光效果
        graphics.fillStyle(color, alpha * 0.3);
        graphics.fillCircle(x, y, halfSize + 2);

        // 主掌垫
        graphics.fillStyle(color, alpha);
        graphics.fillCircle(x, y + size * 0.1, padSize);

        // 四个脚趾
        const toePositions = [
            { x: x - size * 0.25, y: y - size * 0.2 },
            { x: x - size * 0.08, y: y - size * 0.3 },
            { x: x + size * 0.08, y: y - size * 0.3 },
            { x: x + size * 0.25, y: y - size * 0.2 }
        ];

        toePositions.forEach(pos => {
            graphics.fillCircle(pos.x, pos.y, toeSize);
        });
    }

    /**
     * 更新冲刺状态
     * @param {object} state
     * @param {number} state.current - 当前可用次数
     * @param {number} state.max - 最大次数
     */
    updateCharges(state) {
        const newCharges = state.current;
        
        // 如果次数减少，熄灭图标
        while (this.currentCharges > newCharges && this.currentCharges > 0) {
            this._dimIcon(this.currentCharges - 1);
            this.currentCharges--;
        }
        
        // 如果次数增加，点亮图标
        while (this.currentCharges < newCharges && this.currentCharges < this.maxCharges) {
            this._lightIcon(this.currentCharges);
            this.currentCharges++;
        }
    }

    /**
     * 消耗一个冲刺，播放熄灭动画
     */
    consumeCharge() {
        if (this.currentCharges > 0) {
            this.currentCharges--;
            this._dimIcon(this.currentCharges);
        }
    }

    /**
     * 恢复一个冲刺，播放点亮动画
     */
    restoreCharge() {
        if (this.currentCharges < this.maxCharges) {
            this._lightIcon(this.currentCharges);
            this.currentCharges++;
        }
    }

    /**
     * 熄灭指定图标
     */
    _dimIcon(index) {
        if (index < 0 || index >= this.pawIcons.length) return;

        const icon = this.pawIcons[index];
        icon.isActive = false;

        // 重绘为暗灰色
        this._drawPaw(icon.paw, 0, 0, this.iconSize, 0x444444, 0.4);

        // 熄灭动画
        this.scene.tweens.add({
            targets: icon.container,
            alpha: 0.4,
            scaleX: 0.9,
            scaleY: 0.9,
            duration: 150,
            ease: 'Sine.easeOut'
        });
    }

    /**
     * 点亮指定图标
     */
    _lightIcon(index) {
        if (index < 0 || index >= this.pawIcons.length) return;

        const icon = this.pawIcons[index];
        icon.isActive = true;

        // 重绘为青色
        this._drawPaw(icon.paw, 0, 0, this.iconSize, 0x00FFFF, 1);

        // 点亮动画
        this.scene.tweens.add({
            targets: icon.container,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 200,
            ease: 'Back.out'
        });

        // 临时发光
        this._playGlowEffect(icon);
    }

    /**
     * 播放发光效果
     */
    _playGlowEffect(icon) {
        icon.glow.clear();
        icon.glow.fillStyle(0x00FFFF, 0.5);
        icon.glow.fillCircle(0, 0, this.iconSize * 0.6);

        this.scene.tweens.add({
            targets: icon.glow,
            alpha: 0,
            duration: 300,
            ease: 'Sine.easeOut',
            onComplete: () => {
                icon.glow.clear();
                icon.glow.setAlpha(1);
            }
        });
    }

    /**
     * 设置当前冲刺次数（完全重置状态）
     * @param {number} charges
     */
    setCharges(charges) {
        this.currentCharges = charges;
        
        for (let i = 0; i < this.maxCharges; i++) {
            if (i < charges) {
                this._drawPaw(this.pawIcons[i].paw, 0, 0, this.iconSize, 0x00FFFF, 1);
                this.pawIcons[i].container.setAlpha(1);
                this.pawIcons[i].container.setScale(1);
                this.pawIcons[i].isActive = true;
            } else {
                this._drawPaw(this.pawIcons[i].paw, 0, 0, this.iconSize, 0x444444, 0.4);
                this.pawIcons[i].container.setAlpha(0.4);
                this.pawIcons[i].container.setScale(0.9);
                this.pawIcons[i].isActive = false;
            }
        }
    }
}
