/**
 * SpiritStoneSlot - 灵石槽
 * 
 * 显示已收集的灵石数量，支持灵石飞入动画。
 */

import { UIComponent } from '../core/UIComponent.js';
import { UITheme } from '../core/UITheme.js';

export class SpiritStoneSlot extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} [config={}]
     * @param {number} [config.width=60] - 槽位宽度
     * @param {number} [config.height=80] - 槽位高度
     */
    constructor(scene, x, y, config = {}) {
        const mergedConfig = {
            depth: UITheme.DEPTH.HUD,
            width: config.width || 60,
            height: config.height || 80,
            ...config
        };
        
        super(scene, x, y, mergedConfig);

        this.slotWidth = this.config.width;
        this.slotHeight = this.config.height;
        this.count = 0;
        this.maxDisplay = 100;
    }

    build() {
        // 从 config 读取配置
        const width = this.config.width;
        const height = this.config.height;
        const useImage = this.config.useImage;
        const imageKey = this.config.imageKey;
        
        // === 灵石填充层（先添加，在最底层） ===
        this.fillGraphics = this.scene.add.graphics();
        this.container.add(this.fillGraphics);
        
        // === 槽位背景 ===
        if (useImage && imageKey && this.scene.textures.exists(imageKey)) {
            // 使用图片资源
            this.slotBgImage = this.scene.add.image(0, 0, imageKey);
            this.slotBgImage.setDisplaySize(width, height);
            this.container.add(this.slotBgImage);
        } else {
            // 使用 Graphics 绘制
            this.slotBg = this.scene.add.graphics();
            this._drawSlotWithSize(width, height);
            this.container.add(this.slotBg);
        }

        // === 灵石图标（如果不使用图片，则绘制） ===
        if (!useImage) {
            this.gemIcon = this.scene.add.graphics();
            this._drawGemIcon();
            this.gemIcon.setPosition(0, -height / 2 - 15);
            this.container.add(this.gemIcon);
        }

        // === 数量文本 ===
        this.countText = this.scene.add.text(0, height / 2 + 10, '0', {
            fontFamily: 'Arial',
            fontSize: '18px',
            fontStyle: 'bold',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 2
        });
        this.countText.setOrigin(0.5, 0);
        this.container.add(this.countText);

        // 固定到相机
        this.container.setScrollFactor(0);

        // 初始绘制
        this._drawFillInit(0, width, height);
    }
    
    /**
     * 绘制槽位容器（build 时使用）
     */
    _drawSlotWithSize(w, h) {
        this.slotBg.clear();

        const halfW = w / 2;
        const halfH = h / 2;

        this.slotBg.fillStyle(0x1A1A2E, 0.8);
        this.slotBg.fillRoundedRect(-halfW, -halfH, w, h, 8);

        this.slotBg.lineStyle(2, 0xFFD700, 0.8);
        this.slotBg.strokeRoundedRect(-halfW, -halfH, w, h, 8);

        this.slotBg.lineStyle(1, 0x9966FF, 0.5);
        this.slotBg.strokeRoundedRect(-halfW + 3, -halfH + 3, w - 6, h - 6, 6);
    }
    
    /**
     * 绘制填充效果（build 时使用）
     */
    _drawFillInit(progress, slotW, slotH) {
        if (!this.fillGraphics) return;
        this.fillGraphics.clear();
        // 初始为 0，无需绘制
    }

    /**
     * 绘制槽位容器
     */
    _drawSlot() {
        this.slotBg.clear();

        const w = this.slotWidth;
        const h = this.slotHeight;
        const halfW = w / 2;
        const halfH = h / 2;

        // 背景（深色半透明）
        this.slotBg.fillStyle(0x1A1A2E, 0.8);
        this.slotBg.fillRoundedRect(-halfW, -halfH, w, h, 8);

        // 外边框（金色）
        this.slotBg.lineStyle(2, 0xFFD700, 0.8);
        this.slotBg.strokeRoundedRect(-halfW, -halfH, w, h, 8);

        // 内边框（紫色点缀）
        this.slotBg.lineStyle(1, 0x9966FF, 0.5);
        this.slotBg.strokeRoundedRect(-halfW + 3, -halfH + 3, w - 6, h - 6, 6);
    }

    /**
     * 绘制灵石图标
     */
    _drawGemIcon() {
        this.gemIcon.clear();

        // 菱形灵石
        this.gemIcon.fillStyle(0xFFD700, 0.9);
        this.gemIcon.beginPath();
        this.gemIcon.moveTo(0, -10);
        this.gemIcon.lineTo(8, 0);
        this.gemIcon.lineTo(0, 10);
        this.gemIcon.lineTo(-8, 0);
        this.gemIcon.closePath();
        this.gemIcon.fillPath();

        // 高光
        this.gemIcon.fillStyle(0xFFFFFF, 0.5);
        this.gemIcon.beginPath();
        this.gemIcon.moveTo(0, -8);
        this.gemIcon.lineTo(4, 0);
        this.gemIcon.lineTo(0, 2);
        this.gemIcon.lineTo(-4, 0);
        this.gemIcon.closePath();
        this.gemIcon.fillPath();

        // 发光效果
        this.gemIcon.fillStyle(0xFFD700, 0.3);
        this.gemIcon.fillCircle(0, 0, 15);
    }

    /**
     * 绘制填充效果（根据数量）
     * @param {number} progress - 0 到 1 的填充比例
     */
    _drawFill(progress) {
        this.fillGraphics.clear();

        if (progress <= 0) return;

        // 针对使用图片的情况，调整填充区域
        // 根据 battle_SpriteStone1.png 的实际布局调整
        const useImage = this.config.useImage;
        
        let fillAreaX, fillAreaY, fillAreaW, fillAreaH;
        
        if (useImage) {
            // 使用图片时，填充区域在图片内部
            // 根据截图，需要调整偏移量以匹配槽位图片的透明区域
            const offsetY = 5;  // 顶部偏移（跳过图片顶部装饰）
            fillAreaW = this.slotWidth * 0.65;  // 填充宽度为槽位宽度的65%
            fillAreaH = this.slotHeight * 0.7;  // 填充高度为槽位高度的70%
            fillAreaX = -fillAreaW / 2;
            fillAreaY = -fillAreaH / 2 + offsetY;
        } else {
            // 使用 Graphics 绘制时的填充区域
            fillAreaW = this.slotWidth - 16;
            fillAreaH = this.slotHeight - 16;
            fillAreaX = -fillAreaW / 2;
            fillAreaY = -fillAreaH / 2;
        }
        
        const fillHeight = fillAreaH * Math.min(progress, 1);

        // 渐变填充（从底部向上）
        const startColor = Phaser.Display.Color.ValueToColor(0x9966FF);  // 紫色
        const endColor = Phaser.Display.Color.ValueToColor(0xFFD700);    // 金色

        const segments = 10;
        const segmentHeight = fillHeight / segments;

        for (let i = 0; i < segments; i++) {
            const t = i / segments;
            const color = Phaser.Display.Color.Interpolate.ColorWithColor(
                startColor, endColor, 100, Math.floor(t * 100)
            );
            const hexColor = Phaser.Display.Color.GetColor(color.r, color.g, color.b);

            this.fillGraphics.fillStyle(hexColor, 0.85);
            this.fillGraphics.fillRect(
                fillAreaX,
                fillAreaY + fillAreaH - (i + 1) * segmentHeight,
                fillAreaW,
                segmentHeight + 1
            );
        }
    }

    /**
     * 更新灵石数量
     * @param {number} count
     */
    updateCount(count) {
        this.count = count;
        this.countText.setText(count.toString());

        const progress = count / this.maxDisplay;
        this._drawFill(progress);
    }

    /**
     * 播放灵石飞入动画
     * @param {number} fromX - 起始 X 坐标（世界坐标）
     * @param {number} fromY - 起始 Y 坐标（世界坐标）
     */
    playFlyInAnimation(fromX, fromY) {
        // 获取槽位的屏幕坐标
        const targetX = this.x;
        const targetY = this.y;

        // 创建飞行的灵石粒子
        const particle = this.scene.add.graphics();
        particle.fillStyle(0xFFD700, 1);
        particle.fillCircle(0, 0, 6);
        particle.fillStyle(0xFFFFFF, 0.5);
        particle.fillCircle(0, 0, 3);
        particle.setPosition(fromX, fromY);
        particle.setDepth(UITheme.DEPTH.HUD + 10);
        particle.setScrollFactor(0);

        // 计算弧线控制点
        const midX = (fromX + targetX) / 2;
        const midY = Math.min(fromY, targetY) - 100; // 弧线顶点

        // 弧形飞行动画
        this.scene.tweens.add({
            targets: particle,
            x: targetX,
            y: targetY,
            duration: 500,
            ease: 'Sine.easeIn',
            onUpdate: (tween) => {
                // 简易弧线：使用正弦函数模拟
                const progress = tween.progress;
                const arcHeight = Math.sin(progress * Math.PI) * 80;
                const linearY = fromY + (targetY - fromY) * progress;
                particle.setY(linearY - arcHeight);
            },
            onComplete: () => {
                particle.destroy();
                this._playArriveGlow();
            }
        });

        // 飞行过程中产生拖尾
        let trailTimer = this.scene.time.addEvent({
            delay: 50,
            callback: () => {
                const trail = this.scene.add.graphics();
                trail.fillStyle(0xFFD700, 0.5);
                trail.fillCircle(0, 0, 4);
                trail.setPosition(particle.x, particle.y);
                trail.setDepth(UITheme.DEPTH.HUD + 9);
                trail.setScrollFactor(0);

                this.scene.tweens.add({
                    targets: trail,
                    alpha: 0,
                    scaleX: 0.3,
                    scaleY: 0.3,
                    duration: 200,
                    onComplete: () => trail.destroy()
                });
            },
            repeat: 8
        });
    }

    /**
     * 播放到达发光效果
     */
    _playArriveGlow() {
        // 创建临时发光
        const glow = this.scene.add.graphics();
        glow.fillStyle(0xFFD700, 0.5);
        glow.fillCircle(0, 0, this.slotWidth);
        this.container.add(glow);

        this.scene.tweens.add({
            targets: glow,
            alpha: 0,
            scaleX: 1.5,
            scaleY: 1.5,
            duration: 300,
            ease: 'Sine.easeOut',
            onComplete: () => glow.destroy()
        });

        // 槽位轻微抖动
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.1,
            scaleY: 1.1,
            yoyo: true,
            duration: 100,
            ease: 'Sine.easeOut'
        });
    }
}
