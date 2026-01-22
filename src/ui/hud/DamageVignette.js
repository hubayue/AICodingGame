/**
 * DamageVignette - 受伤滤镜特效
 * 
 * 当玩家血量低于阈值时，在屏幕边缘显示红色"心魔侵蚀"滤镜。
 */

import { UIComponent } from '../core/UIComponent.js';
import { UITheme } from '../core/UITheme.js';
import { GameConfig } from '../../config.js';

export class DamageVignette extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {object} [config={}]
     * @param {number} [config.threshold=0.3] - 触发阈值（血量百分比）
     */
    constructor(scene, config = {}) {
        super(scene, GameConfig.CANVAS_WIDTH / 2, GameConfig.CANVAS_HEIGHT / 2, {
            depth: UITheme.DEPTH.HUD + 500, // 确保在 HUD 之上
            ...config
        });

        this.threshold = config.threshold || 0.3;
        this.intensity = 0;
        this.isActive = false;
    }

    build() {
        const width = GameConfig.CANVAS_WIDTH;
        const height = GameConfig.CANVAS_HEIGHT;

        // === 红色边缘渐变 ===
        // 使用多层半透明矩形模拟渐变效果
        this.vignetteGraphics = this.scene.add.graphics();
        this._drawVignette(0);
        this.container.add(this.vignetteGraphics);

        // 初始隐藏
        this.container.setAlpha(0);
        this.container.setScrollFactor(0);

        // 脉动动画计时器
        this.pulseTimer = null;
    }

    /**
     * 绘制边缘滤镜
     * @param {number} intensity - 强度 0-1
     */
    _drawVignette(intensity) {
        this.vignetteGraphics.clear();

        if (intensity <= 0) return;

        const width = GameConfig.CANVAS_WIDTH;
        const height = GameConfig.CANVAS_HEIGHT;
        const halfW = width / 2;
        const halfH = height / 2;

        // 边缘宽度
        const edgeWidth = 80 + intensity * 40;

        // 绘制四边的渐变边框
        const layers = 8;
        const baseAlpha = 0.15 * intensity;

        for (let i = 0; i < layers; i++) {
            const layerAlpha = baseAlpha * (1 - i / layers);
            const offset = (edgeWidth / layers) * i;

            this.vignetteGraphics.fillStyle(0x8B0000, layerAlpha);

            // 上边
            this.vignetteGraphics.fillRect(
                -halfW, -halfH + offset,
                width, edgeWidth / layers
            );

            // 下边
            this.vignetteGraphics.fillRect(
                -halfW, halfH - offset - edgeWidth / layers,
                width, edgeWidth / layers
            );

            // 左边
            this.vignetteGraphics.fillRect(
                -halfW + offset, -halfH,
                edgeWidth / layers, height
            );

            // 右边
            this.vignetteGraphics.fillRect(
                halfW - offset - edgeWidth / layers, -halfH,
                edgeWidth / layers, height
            );
        }

        // 四角加强
        const cornerSize = 120 + intensity * 60;
        const cornerAlpha = 0.25 * intensity;

        this.vignetteGraphics.fillStyle(0x8B0000, cornerAlpha);
        
        // 左上角
        this._drawCornerGradient(-halfW, -halfH, cornerSize, 1, 1);
        // 右上角
        this._drawCornerGradient(halfW, -halfH, cornerSize, -1, 1);
        // 左下角
        this._drawCornerGradient(-halfW, halfH, cornerSize, 1, -1);
        // 右下角
        this._drawCornerGradient(halfW, halfH, cornerSize, -1, -1);
    }

    /**
     * 绘制角落渐变
     */
    _drawCornerGradient(cx, cy, size, dirX, dirY) {
        const steps = 5;
        for (let i = 0; i < steps; i++) {
            const stepSize = size * (1 - i / steps);
            const alpha = 0.1 * (1 - i / steps);
            this.vignetteGraphics.fillStyle(0x8B0000, alpha);
            this.vignetteGraphics.fillRect(
                dirX > 0 ? cx : cx - stepSize,
                dirY > 0 ? cy : cy - stepSize,
                stepSize,
                stepSize
            );
        }
    }

    /**
     * 显示受伤滤镜
     * @param {number} intensity - 强度 0-1
     */
    show(intensity = 0.5) {
        this.intensity = Phaser.Math.Clamp(intensity, 0, 1);
        this.isActive = true;

        this._drawVignette(this.intensity);

        // 淡入
        this.scene.tweens.add({
            targets: this.container,
            alpha: 1,
            duration: 200,
            ease: 'Sine.easeOut'
        });

        // 启动脉动效果
        this._startPulse();
    }

    /**
     * 隐藏滤镜
     */
    hide() {
        this.isActive = false;
        this._stopPulse();

        this.scene.tweens.add({
            targets: this.container,
            alpha: 0,
            duration: 300,
            ease: 'Sine.easeIn'
        });
    }

    /**
     * 根据血量百分比自动调整
     * @param {number} healthPercent - 0-1
     */
    updateFromHealth(healthPercent) {
        if (healthPercent <= this.threshold) {
            // 血量越低，强度越高
            const intensity = 1 - (healthPercent / this.threshold);
            this.show(intensity);
        } else {
            if (this.isActive) {
                this.hide();
            }
        }
    }

    /**
     * 启动脉动效果
     */
    _startPulse() {
        if (this.pulseTimer) return;

        this.pulseTimer = this.scene.time.addEvent({
            delay: 800,
            callback: () => {
                if (!this.isActive) return;

                // 脉动动画
                this.scene.tweens.add({
                    targets: this.container,
                    alpha: { from: 1, to: 0.6 },
                    duration: 400,
                    yoyo: true,
                    ease: 'Sine.easeInOut'
                });
            },
            loop: true
        });
    }

    /**
     * 停止脉动效果
     */
    _stopPulse() {
        if (this.pulseTimer) {
            this.pulseTimer.destroy();
            this.pulseTimer = null;
        }
    }

    /**
     * 销毁时清理计时器
     */
    destroy() {
        this._stopPulse();
        super.destroy();
    }
}
