/**
 * ExperienceBar - 聚灵条（经验进度条）
 * 
 * 位于屏幕底部的全宽经验进度条，具有灵气流光特效和升级动效。
 */

import { UIComponent } from '../core/UIComponent.js';
import { UITheme } from '../core/UITheme.js';
import { GameConfig } from '../../config.js';

export class ExperienceBar extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {object} [config={}]
     * @param {number} [config.height=12] - 进度条高度
     * @param {number} [config.yOffset=20] - 距离屏幕底部的偏移量
     */
    constructor(scene, config = {}) {
        const height = config.height || 12;
        const yOffset = config.yOffset || 20;
        
        const mergedConfig = {
            depth: UITheme.DEPTH.HUD,
            height: height,
            yOffset: yOffset,
            barWidth: GameConfig.CANVAS_WIDTH,
            ...config
        };
        
        super(scene, 0, GameConfig.CANVAS_HEIGHT - yOffset, mergedConfig);

        this.barHeight = this.config.height;
        this.barWidth = this.config.barWidth;
        this.currentExp = 0;
        this.maxExp = 100;
    }

    build() {
        // 从 config 读取属性
        const barWidth = this.config.barWidth;
        const barHeight = this.config.height;
        
        // === 背景条 ===
        this.bgBar = this.scene.add.rectangle(
            barWidth / 2, 0,
            barWidth, barHeight,
            0x1A1A2E, 0.6
        );
        this.bgBar.setStrokeStyle(1, 0x4A4A6A);
        this.container.add(this.bgBar);

        // === 填充条（灵气渐变） ===
        // 使用 Graphics 绘制渐变效果
        this.fillGraphics = this.scene.add.graphics();
        this.container.add(this.fillGraphics);

        // === 流光特效层 ===
        this.glowGraphics = this.scene.add.graphics();
        this.container.add(this.glowGraphics);

        // === 闪光特效 (当获得经验时) ===
        this.flashRect = this.scene.add.rectangle(
            0, 0,
            50, barHeight,
            0xFFFFFF, 0
        );
        this.container.add(this.flashRect);

        // === 经验值文本 ===
        this.expText = this.scene.add.text(
            barWidth / 2, 0,
            '0 / 100',
            {
                fontFamily: 'Arial',
                fontSize: '12px',
                fontStyle: 'bold',
                fill: '#FFFFFF',
                stroke: '#000000',
                strokeThickness: 2
            }
        );
        this.expText.setOrigin(0.5, 0.5);
        this.container.add(this.expText);

        // 固定到相机
        this.container.setScrollFactor(0);

        // 初始绘制（使用实例变量，这些在 super() 之后设置）
        // 注意：此时 this.barWidth 和 this.barHeight 已在 constructor 中从 config 读取
        this._drawFillBarInit(0, barWidth, barHeight);

        // 启动流光动画
        this._startFlowAnimation();
    }
    
    /**
     * 绘制填充条（build 时使用）
     */
    _drawFillBarInit(progress, width, height) {
        // 初始为 0，无需绘制
    }

    /**
     * 绘制填充条
     * @param {number} progress - 0 到 1 的进度值
     */
    _drawFillBar(progress) {
        this.fillGraphics.clear();
        
        const fillWidth = this.barWidth * progress;
        if (fillWidth <= 0) return;

        // 创建青紫色渐变
        const startColor = Phaser.Display.Color.ValueToColor(0x00FFFF); // 青色
        const endColor = Phaser.Display.Color.ValueToColor(0x9966FF);   // 紫色
        
        // 使用分段绘制模拟渐变
        const segments = 20;
        const segmentWidth = fillWidth / segments;
        
        for (let i = 0; i < segments; i++) {
            const t = i / segments;
            const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                startColor, endColor, 100, Math.floor(t * 100)
            );
            const hexColor = Phaser.Display.Color.GetColor(color.r, color.g, color.b);
            
            this.fillGraphics.fillStyle(hexColor, 0.9);
            this.fillGraphics.fillRect(
                i * segmentWidth - this.barWidth / 2 + this.barWidth / 2,
                -this.barHeight / 2 + 2,
                segmentWidth + 1, // +1 避免缝隙
                this.barHeight - 4
            );
        }
    }

    /**
     * 启动流光动画
     */
    _startFlowAnimation() {
        this.flowOffset = 0;
        
        this.scene.time.addEvent({
            delay: 50,
            callback: () => {
                this._drawFlowEffect();
                this.flowOffset = (this.flowOffset + 5) % this.barWidth;
            },
            loop: true
        });
    }

    /**
     * 绘制流光特效
     */
    _drawFlowEffect() {
        this.glowGraphics.clear();
        
        const progress = this.currentExp / this.maxExp;
        const fillWidth = this.barWidth * progress;
        if (fillWidth <= 0) return;

        // 绘制多个流光点
        const glowWidth = 80;
        const glowX = (this.flowOffset % fillWidth);
        
        // 高光渐变
        for (let i = 0; i < glowWidth; i++) {
            const alpha = Math.sin((i / glowWidth) * Math.PI) * 0.3;
            const x = glowX - glowWidth / 2 + i;
            
            if (x >= 0 && x <= fillWidth) {
                this.glowGraphics.fillStyle(0xFFFFFF, alpha);
                this.glowGraphics.fillRect(
                    x,
                    -this.barHeight / 2 + 2,
                    2,
                    this.barHeight - 4
                );
            }
        }
    }

    /**
     * 更新经验值
     * @param {number} current - 当前经验
     * @param {number} max - 升级所需经验
     */
    updateExp(current, max) {
        const oldProgress = this.currentExp / this.maxExp;
        this.currentExp = current;
        this.maxExp = max;
        const newProgress = current / max;

        // 更新经验值文本
        this.expText.setText(`${current} / ${max}`);

        // 平滑动画更新进度条
        this.scene.tweens.addCounter({
            from: oldProgress,
            to: newProgress,
            duration: 200,
            ease: 'Sine.easeOut',
            onUpdate: (tween) => {
                this._drawFillBar(tween.getValue());
            }
        });

        // 如果经验增加，播放获取动效
        if (newProgress > oldProgress) {
            this.playGainEffect();
        }
    }

    /**
     * 播放经验获取动效（向右冲刷的闪光）
     */
    playGainEffect() {
        // 重置闪光位置
        this.flashRect.setPosition(0, 0);
        this.flashRect.setAlpha(0.6);

        const fillWidth = this.barWidth * (this.currentExp / this.maxExp);

        // 向右冲刷动画
        this.scene.tweens.add({
            targets: this.flashRect,
            x: fillWidth,
            alpha: 0,
            duration: 300,
            ease: 'Sine.easeOut'
        });
    }

    /**
     * 播放升级金光动效
     * @returns {Promise} 动效完成时 resolve
     */
    playLevelUpEffect() {
        return new Promise((resolve) => {
            // 创建金光覆盖层
            const goldFlash = this.scene.add.rectangle(
                this.barWidth / 2, 0,
                this.barWidth, this.barHeight + 10,
                0xFFD700, 0
            );
            this.container.add(goldFlash);

            // 金光闪烁动画
            this.scene.tweens.add({
                targets: goldFlash,
                alpha: { from: 0, to: 0.8 },
                yoyo: true,
                duration: 250,
                repeat: 2,
                ease: 'Sine.easeInOut',
                onComplete: () => {
                    // 淡出整个进度条
                    this.scene.tweens.add({
                        targets: goldFlash,
                        alpha: 0,
                        duration: 200,
                        onComplete: () => {
                            goldFlash.destroy();
                            resolve();
                        }
                    });
                }
            });
        });
    }

    /**
     * 每帧更新（流光效果已由 timer 驱动，此处可扩展）
     */
    update(time, delta) {
        // 流光效果由 time event 驱动
    }
}
