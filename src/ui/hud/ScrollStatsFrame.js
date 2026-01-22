/**
 * ScrollStatsFrame - 卷轴统计框
 * 
 * 显示时间、击杀数和境界图标的仙侠风格卷轴边框。
 */

import { UIComponent } from '../core/UIComponent.js';
import { UITheme } from '../core/UITheme.js';

export class ScrollStatsFrame extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} [config={}]
     * @param {number} [config.width=180] - 框体宽度
     * @param {number} [config.height=90] - 框体高度
     */
    constructor(scene, x, y, config = {}) {
        const mergedConfig = {
            depth: UITheme.DEPTH.HUD,
            width: config.width || 180,
            height: config.height || 90,
            ...config
        };
        
        super(scene, x, y, mergedConfig);

        this.frameWidth = this.config.width;
        this.frameHeight = this.config.height;
        this.currentTime = 0;
        this.currentKills = 0;
        this.currentRealm = 1;
    }

    build() {
        // 从 config 读取尺寸
        const width = this.config.width;
        const height = this.config.height;
        
        // === 卷轴背景 ===
        this.scrollBg = this.scene.add.graphics();
        this._drawScrollFrameWithSize(width, height);
        this.container.add(this.scrollBg);

        // === 境界图标 ===
        this.realmIcon = this.scene.add.graphics();
        this._drawRealmIconInit(1);
        this.realmIcon.setPosition(-width / 2 + 30, 0);
        this.container.add(this.realmIcon);

        // === 统计文本 ===
        const textX = -width / 2 + 65;
        
        // 时间标签
        this.timeLabel = this.scene.add.text(textX, -15, '时间: 0秒', {
            fontFamily: 'Arial',
            fontSize: '16px',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 2
        });
        this.timeLabel.setOrigin(0, 0.5);
        this.container.add(this.timeLabel);

        // 击杀标签
        this.killLabel = this.scene.add.text(textX, 15, '击杀: 0', {
            fontFamily: 'Arial',
            fontSize: '16px',
            fill: '#FF6B6B',
            stroke: '#000000',
            strokeThickness: 2
        });
        this.killLabel.setOrigin(0, 0.5);
        this.container.add(this.killLabel);

        // 固定到相机
        this.container.setScrollFactor(0);
    }
    
    /**
     * 绘制卷轴边框（build 时使用）
     */
    _drawScrollFrameWithSize(w, h) {
        this.scrollBg.clear();

        const halfW = w / 2;
        const halfH = h / 2;

        // 背景（半透明深色）
        this.scrollBg.fillStyle(0x1A1A2E, 0.85);
        this.scrollBg.fillRoundedRect(-halfW, -halfH, w, h, 8);

        // 外边框（金色）
        this.scrollBg.lineStyle(2, 0xFFD700, 0.8);
        this.scrollBg.strokeRoundedRect(-halfW, -halfH, w, h, 8);

        // 内边框装饰
        this.scrollBg.lineStyle(1, 0x9966FF, 0.5);
        this.scrollBg.strokeRoundedRect(-halfW + 4, -halfH + 4, w - 8, h - 8, 6);
    }
    
    /**
     * 绘制境界图标（build 时使用）
     */
    _drawRealmIconInit(realm) {
        this.realmIcon.clear();

        const realmColors = {
            1: 0xFFFFFF,
            2: 0x2ECC71,
            3: 0x3498DB,
            4: 0x9B59B6,
            5: 0xFFD700
        };

        const color = realmColors[realm] || realmColors[1];
        const radius = 18;

        this.realmIcon.fillStyle(color, 0.2);
        this.realmIcon.fillCircle(0, 0, radius + 4);

        this.realmIcon.fillStyle(color, 0.8);
        this.realmIcon.fillCircle(0, 0, radius);

        this.realmIcon.lineStyle(2, 0xFFFFFF, 0.5);
        this.realmIcon.strokeCircle(0, 0, radius - 4);

        this.realmIcon.fillStyle(0xFFFFFF, 0.9);
        this.realmIcon.fillCircle(0, 0, 4);
    }

    /**
     * 绘制卷轴边框
     */
    _drawScrollFrame() {
        this.scrollBg.clear();

        const w = this.frameWidth;
        const h = this.frameHeight;
        const halfW = w / 2;
        const halfH = h / 2;

        // 背景（半透明深色）
        this.scrollBg.fillStyle(0x1A1A2E, 0.85);
        this.scrollBg.fillRoundedRect(-halfW, -halfH, w, h, 8);

        // 外边框（金色）
        this.scrollBg.lineStyle(2, 0xFFD700, 0.8);
        this.scrollBg.strokeRoundedRect(-halfW, -halfH, w, h, 8);

        // 内边框装饰
        this.scrollBg.lineStyle(1, 0x9966FF, 0.5);
        this.scrollBg.strokeRoundedRect(-halfW + 4, -halfH + 4, w - 8, h - 8, 6);

        // 顶部装饰线
        this.scrollBg.lineStyle(2, 0xFFD700, 0.6);
        this.scrollBg.beginPath();
        this.scrollBg.moveTo(-halfW + 20, -halfH);
        this.scrollBg.lineTo(-halfW + 10, -halfH - 5);
        this.scrollBg.lineTo(-halfW + 10, -halfH + 5);
        this.scrollBg.closePath();
        this.scrollBg.fillPath();

        this.scrollBg.beginPath();
        this.scrollBg.moveTo(halfW - 20, -halfH);
        this.scrollBg.lineTo(halfW - 10, -halfH - 5);
        this.scrollBg.lineTo(halfW - 10, -halfH + 5);
        this.scrollBg.closePath();
        this.scrollBg.fillPath();
    }

    /**
     * 绘制境界图标
     * @param {number} realm - 境界等级 (1-5)
     */
    _drawRealmIcon(realm) {
        this.realmIcon.clear();

        // 境界颜色映射
        const realmColors = {
            1: 0xFFFFFF, // 白
            2: 0x2ECC71, // 绿
            3: 0x3498DB, // 蓝
            4: 0x9B59B6, // 紫
            5: 0xFFD700  // 金
        };

        const color = realmColors[realm] || realmColors[1];
        const radius = 18;

        // 外圈发光
        this.realmIcon.fillStyle(color, 0.2);
        this.realmIcon.fillCircle(0, 0, radius + 4);

        // 主圆形
        this.realmIcon.fillStyle(color, 0.8);
        this.realmIcon.fillCircle(0, 0, radius);

        // 内圈
        this.realmIcon.lineStyle(2, 0xFFFFFF, 0.5);
        this.realmIcon.strokeCircle(0, 0, radius - 4);

        // 中心符文（简化为点）
        this.realmIcon.fillStyle(0xFFFFFF, 0.9);
        this.realmIcon.fillCircle(0, 0, 4);
    }

    /**
     * 更新统计数据
     * @param {number} time - 时间（毫秒）
     * @param {number} kills - 击杀数
     */
    updateStats(time, kills) {
        this.currentTime = time;
        this.currentKills = kills;

        const seconds = Math.floor(time / 1000);
        this.timeLabel.setText(`时间: ${seconds}秒`);
        this.killLabel.setText(`击杀: ${kills}`);
    }

    /**
     * 更新境界等级
     * @param {number} realm - 境界等级 (1-5)
     */
    updateRealm(realm) {
        if (realm === this.currentRealm) return;
        
        this.currentRealm = realm;

        // 切换动画
        this.scene.tweens.add({
            targets: this.realmIcon,
            scaleX: 0,
            scaleY: 0,
            duration: 150,
            ease: 'Sine.easeIn',
            onComplete: () => {
                this._drawRealmIcon(realm);
                this.scene.tweens.add({
                    targets: this.realmIcon,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 200,
                    ease: 'Back.out'
                });
            }
        });
    }

    /**
     * 根据游戏时间/击杀数计算境界
     * @param {number} kills
     * @returns {number} 境界等级
     */
    calculateRealm(kills) {
        if (kills >= 100) return 5;
        if (kills >= 50) return 4;
        if (kills >= 25) return 3;
        if (kills >= 10) return 2;
        return 1;
    }
}
