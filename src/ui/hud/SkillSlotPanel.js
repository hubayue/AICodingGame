/**
 * SkillSlotPanel - 技能槽位面板
 * 
 * 在屏幕左下角显示 4 个菱形技能槽位，支持技能图标、等级和 CD 遮罩。
 */

import { UIComponent } from '../core/UIComponent.js';
import { UITheme } from '../core/UITheme.js';

export class SkillSlotPanel extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} [config={}]
     * @param {number} [config.slotSize=64] - 槽位大小
     * @param {number} [config.gap=12] - 槽位间距
     * @param {number} [config.count=4] - 槽位数量
     */
    constructor(scene, x, y, config = {}) {
        const mergedConfig = {
            depth: UITheme.DEPTH.HUD,
            slotSize: config.slotSize || 64,
            gap: config.gap || 12,
            count: config.count || 4,
            ...config
        };
        
        super(scene, x, y, mergedConfig);

        this.slotSize = this.config.slotSize;
        this.gap = this.config.gap;
        this.slotCount = this.config.count;
        this.slots = this._slots || [];
    }

    build() {
        // 从 config 读取属性
        const slotSize = this.config.slotSize;
        const slotCount = this.config.count;
        
        this._slots = [];
        
        // 创建槽位（菱形布局，类似用户参考图）
        // 布局: 上1，中2，下1
        const layouts = [
            { x: slotSize * 0.7, y: 0 },                     // 上
            { x: 0, y: slotSize * 0.7 },                     // 左中
            { x: slotSize * 1.4, y: slotSize * 0.7 },        // 右中
            { x: slotSize * 0.7, y: slotSize * 1.4 }         // 下
        ];

        for (let i = 0; i < slotCount; i++) {
            const layout = layouts[i] || { x: i * (slotSize + this.config.gap), y: 0 };
            const slot = this._createSlotWithSize(layout.x, layout.y, i, slotSize);
            this._slots.push(slot);
        }

        // 固定到相机
        this.container.setScrollFactor(0);
    }

    /**
     * 创建单个技能槽位（build 时使用）
     */
    _createSlotWithSize(x, y, index, size) {
        const slotContainer = this.scene.add.container(x, y);

        // === 菱形背景 ===
        const bgGraphics = this.scene.add.graphics();
        this._drawDiamondSlotWithSize(bgGraphics, 0, 0, size, 0x2D2D44, 0x9966FF);
        slotContainer.add(bgGraphics);

        // === 技能图标占位 ===
        const iconPlaceholder = this.scene.add.graphics();
        iconPlaceholder.fillStyle(0x4A4A6A, 0.5);
        iconPlaceholder.fillCircle(0, 0, size * 0.25);
        slotContainer.add(iconPlaceholder);

        // === CD 遮罩（从下往上） ===
        const cdMask = this.scene.add.graphics();
        slotContainer.add(cdMask);
        
        // === CD 倒计时文本 ===
        const cdTimer = this.scene.add.text(
            0, 0,
            '',
            {
                fontFamily: 'Arial',
                fontSize: '18px',
                fontStyle: 'bold',
                fill: '#FFFFFF',
                stroke: '#000000',
                strokeThickness: 3
            }
        );
        cdTimer.setOrigin(0.5, 0.5);
        cdTimer.setVisible(false);
        slotContainer.add(cdTimer);

        // === 等级标签 ===
        const levelLabel = this.scene.add.text(
            size * 0.3, size * 0.25,
            '',
            {
                fontFamily: 'Arial',
                fontSize: '12px',
                fontStyle: 'bold',
                fill: '#FFD700',
                stroke: '#000000',
                strokeThickness: 2
            }
        );
        levelLabel.setOrigin(0.5, 0.5);
        slotContainer.add(levelLabel);

        // === 就绪发光层 ===
        const glowLayer = this.scene.add.graphics();
        slotContainer.add(glowLayer);

        this.container.add(slotContainer);

        return {
            container: slotContainer,
            bg: bgGraphics,
            icon: iconPlaceholder,
            cdMask: cdMask,
            cdTimer: cdTimer,
            levelLabel: levelLabel,
            glowLayer: glowLayer,
            skillData: null,
            cooldownProgress: 1
        };
    }
    
    /**
     * 绘制菱形槽位（build 时使用）
     */
    _drawDiamondSlotWithSize(graphics, x, y, size, fillColor, strokeColor) {
        graphics.clear();
        
        const half = size / 2;

        graphics.fillStyle(fillColor, 0.85);
        graphics.beginPath();
        graphics.moveTo(x, y - half);
        graphics.lineTo(x + half, y);
        graphics.lineTo(x, y + half);
        graphics.lineTo(x - half, y);
        graphics.closePath();
        graphics.fillPath();

        graphics.lineStyle(2, strokeColor, 0.9);
        graphics.beginPath();
        graphics.moveTo(x, y - half);
        graphics.lineTo(x + half, y);
        graphics.lineTo(x, y + half);
        graphics.lineTo(x - half, y);
        graphics.closePath();
        graphics.strokePath();

        graphics.lineStyle(1, 0xFFD700, 0.4);
        const innerHalf = half * 0.8;
        graphics.beginPath();
        graphics.moveTo(x, y - innerHalf);
        graphics.lineTo(x + innerHalf, y);
        graphics.lineTo(x, y + innerHalf);
        graphics.lineTo(x - innerHalf, y);
        graphics.closePath();
        graphics.strokePath();
    }

    /**
     * 绘制菱形槽位
     */
    _drawDiamondSlot(graphics, x, y, size, fillColor, strokeColor) {
        graphics.clear();
        
        const half = size / 2;

        // 填充菱形
        graphics.fillStyle(fillColor, 0.85);
        graphics.beginPath();
        graphics.moveTo(x, y - half);        // 上
        graphics.lineTo(x + half, y);        // 右
        graphics.lineTo(x, y + half);        // 下
        graphics.lineTo(x - half, y);        // 左
        graphics.closePath();
        graphics.fillPath();

        // 边框
        graphics.lineStyle(2, strokeColor, 0.9);
        graphics.beginPath();
        graphics.moveTo(x, y - half);
        graphics.lineTo(x + half, y);
        graphics.lineTo(x, y + half);
        graphics.lineTo(x - half, y);
        graphics.closePath();
        graphics.strokePath();

        // 内边框装饰
        graphics.lineStyle(1, 0xFFD700, 0.4);
        const innerHalf = half * 0.8;
        graphics.beginPath();
        graphics.moveTo(x, y - innerHalf);
        graphics.lineTo(x + innerHalf, y);
        graphics.lineTo(x, y + innerHalf);
        graphics.lineTo(x - innerHalf, y);
        graphics.closePath();
        graphics.strokePath();
    }

    /**
     * 绘制 CD 遮罩
     * @param {Phaser.GameObjects.Graphics} graphics
     * @param {number} progress - 0 = 刚开始CD（全遮挡），1 = 冷却完成（无遮挡）
     */
    _drawCDMask(graphics, progress) {
        graphics.clear();

        if (progress >= 1) return; // 冷却完成，无遮罩

        const half = this.slotSize / 2;
        const maskHeight = this.slotSize * (1 - progress);
        const maskTop = -half + (this.slotSize - maskHeight);

        // 使用灰色半透明遮罩
        graphics.fillStyle(0x333333, 0.7);
        
        // 绘制菱形遮罩（从下往上减少）
        // 简化版：使用矩形 clip
        graphics.beginPath();
        graphics.moveTo(0, -half);
        graphics.lineTo(half, 0);
        graphics.lineTo(0, half);
        graphics.lineTo(-half, 0);
        graphics.closePath();
        graphics.fillPath();

        // 然后用清除方式实现从下往上减少（这个需要用 mask，简化版直接画半透明）
        // 实际效果：画一个从 maskTop 到 bottom 的遮罩
        graphics.clear();
        graphics.fillStyle(0x333333, 0.7);
        
        // 计算遮挡的菱形部分
        const clipProgress = 1 - progress;
        graphics.fillStyle(0x000000, 0.6);
        
        // 从底部向上遮挡
        if (clipProgress > 0) {
            const points = this._getDiamondClipPoints(clipProgress);
            if (points.length > 0) {
                graphics.beginPath();
                graphics.moveTo(points[0].x, points[0].y);
                for (let i = 1; i < points.length; i++) {
                    graphics.lineTo(points[i].x, points[i].y);
                }
                graphics.closePath();
                graphics.fillPath();
            }
        }
    }

    /**
     * 获取菱形裁剪点（从底部向上）
     */
    _getDiamondClipPoints(progress) {
        const half = this.slotSize / 2;
        const points = [];
        
        if (progress <= 0.5) {
            // 下半部分
            const ratio = progress * 2;
            const y = half - half * ratio;
            const x = half * ratio;
            
            points.push({ x: 0, y: half });         // 底部顶点
            points.push({ x: -x, y: y });           // 左边
            points.push({ x: x, y: y });            // 右边
        } else {
            // 上半部分
            const ratio = (progress - 0.5) * 2;
            const y = -half * ratio;
            const xBottom = half;
            const xTop = half * (1 - ratio);
            
            points.push({ x: 0, y: half });         // 底部顶点
            points.push({ x: -xBottom, y: 0 });     // 左边中点
            points.push({ x: -xTop, y: y });        // 左上
            points.push({ x: xTop, y: y });         // 右上
            points.push({ x: xBottom, y: 0 });      // 右边中点
        }
        
        return points;
    }

    /**
     * 设置槽位的技能
     * @param {number} slotIndex - 槽位索引 (0-3)
     * @param {object} data - { skillId, iconKey, level, cooldown, cooldownRemaining, isReady }
     */
    setSkill(slotIndex, data) {
        if (slotIndex < 0 || slotIndex >= this.slots.length) return;

        const slot = this.slots[slotIndex];
        slot.skillData = data;

        // 更新等级显示
        if (data && data.level) {
            slot.levelLabel.setText(`LV.${data.level}`);
        } else {
            slot.levelLabel.setText('');
        }

        // 更新图标（如果有图标资源）
        if (data && data.iconKey && this.scene.textures.exists(data.iconKey)) {
            // 如果之前有图标精灵，销毁它
            if (slot.iconSprite) {
                slot.iconSprite.destroy();
            }
            
            slot.iconSprite = this.scene.add.image(0, 0, data.iconKey);
            // 调整图标大小以适配菱形槽位内部
            slot.iconSprite.setDisplaySize(this.slotSize * 0.5, this.slotSize * 0.5);
            // 旋转45度以匹配菱形槽位
            slot.iconSprite.setRotation(Math.PI / 4);  // 45度 = π/4 弧度
            slot.container.add(slot.iconSprite);
            slot.container.sendToBack(slot.iconSprite);
            slot.container.sendToBack(slot.bg);
            
            // 隐藏占位符
            slot.icon.setVisible(false);
        } else {
            // 使用占位符绘制代表性图形
            slot.icon.setVisible(true);
            this._drawSkillPlaceholder(slot.icon, data);
        }
    }

    /**
     * 绘制技能占位图标
     */
    _drawSkillPlaceholder(graphics, data) {
        graphics.clear();
        
        if (!data) {
            graphics.fillStyle(0x4A4A6A, 0.5);
            graphics.fillCircle(0, 0, this.slotSize * 0.2);
            return;
        }

        // 根据技能类型显示不同颜色
        const color = data.color || 0x00FFFF;
        graphics.fillStyle(color, 0.8);
        graphics.fillCircle(0, 0, this.slotSize * 0.25);
        
        // 高光
        graphics.fillStyle(0xFFFFFF, 0.4);
        graphics.fillCircle(-5, -5, this.slotSize * 0.1);
    }

    /**
     * 更新技能冷却状态
     * @param {number} slotIndex
     * @param {number} cooldownProgress - 0-1，0为刚开始CD，1为CD完成
     */
    updateCooldown(slotIndex, cooldownProgress) {
        if (slotIndex < 0 || slotIndex >= this.slots.length) return;

        const slot = this.slots[slotIndex];
        const wasOnCooldown = slot.cooldownProgress < 1;
        slot.cooldownProgress = cooldownProgress;

        this._drawCDMask(slot.cdMask, cooldownProgress);

        // 如果刚完成冷却，播放就绪发光
        if (wasOnCooldown && cooldownProgress >= 1) {
            this.playReadyGlow(slotIndex);
        }
    }

    /**
     * 触发技能就绪发光
     * @param {number} slotIndex
     */
    playReadyGlow(slotIndex) {
        if (slotIndex < 0 || slotIndex >= this.slots.length) return;

        const slot = this.slots[slotIndex];
        const half = this.slotSize / 2;

        // 绘制发光边框
        slot.glowLayer.clear();
        slot.glowLayer.lineStyle(4, 0xFFD700, 0.8);
        slot.glowLayer.beginPath();
        slot.glowLayer.moveTo(0, -half);
        slot.glowLayer.lineTo(half, 0);
        slot.glowLayer.lineTo(0, half);
        slot.glowLayer.lineTo(-half, 0);
        slot.glowLayer.closePath();
        slot.glowLayer.strokePath();

        // 发光动画
        this.scene.tweens.add({
            targets: slot.glowLayer,
            alpha: { from: 1, to: 0 },
            scaleX: { from: 1, to: 1.2 },
            scaleY: { from: 1, to: 1.2 },
            duration: 400,
            ease: 'Sine.easeOut',
            repeat: 1,
            yoyo: false,
            onComplete: () => {
                slot.glowLayer.clear();
                slot.glowLayer.setAlpha(1);
                slot.glowLayer.setScale(1);
            }
        });
    }

    /**
     * 更新技能冷却倒计时显示
     * @param {number} slotIndex
     * @param {number} remainingMs - 剩余毫秒数
     */
    updateCooldownTimer(slotIndex, remainingMs) {
        if (slotIndex < 0 || slotIndex >= this.slots.length) return;

        const slot = this.slots[slotIndex];
        if (!slot.cdTimer) return;
        
        if (remainingMs > 0) {
            // 显示秒数（向上取整）
            const seconds = Math.ceil(remainingMs / 1000);
            slot.cdTimer.setText(seconds.toString());
            slot.cdTimer.setVisible(true);
        } else {
            // CD 完成，隐藏计时器
            slot.cdTimer.setText('');
            slot.cdTimer.setVisible(false);
        }
    }

    /**
     * 获取槽位数量
     */
    getSlotCount() {
        return this.slotCount;
    }
}
