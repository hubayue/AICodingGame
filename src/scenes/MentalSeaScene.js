/**
 * MentalSeaScene - 识海/心境场景
 * 
 * 局外境界养成UI系统，展示玩家修炼境界和突破仪式
 * 
 * 视觉元素:
 * - 动态漂浮光点背景
 * - 凡喵居中打坐
 * - 聚灵阵光环
 * - 境界信息和属性表
 * - 突破仪式三阶段特效
 */

import { GameConfig } from '../config.js';
import { realmManager } from '../managers/RealmManager.js';
import { UITheme } from '../ui/core/UITheme.js';

// 突破仪式阶段枚举
const RitualPhase = {
    IDLE: 'idle',
    ACCUMULATION: 'accumulation',  // 聚气
    BREAKTHROUGH: 'breakthrough',   // 破障
    ASCENSION: 'ascension'          // 升华
};

// 凡喵修仙感悟文案池
const CAT_QUOTES = [
    "今日鱼干灵气甚足，感觉猫爪又锋利了几分。",
    "隔壁王二狗家的咸鱼，竟也蕴含一丝道韵？",
    "铲屎官，本座距离化神仅差最后一万灵石了，速速去刷图！",
    "感悟天地，不如感悟这团毛线球的旋转规律...",
    "喵~修仙之路漫漫，今日又悟透了午睡的真谛。",
    "这灵石...闻起来有点像金枪鱼罐头的味道。",
    "本座打坐千年，只为等一个会开罐头的有缘人。",
    "天道轮回，猫粮永恒。",
    "渡劫？先让本座舔舔爪子再说。",
    "你这眼神...是想摸本座的肚皮吗？"
];

export class MentalSeaScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MentalSeaScene' });
    }

    preload() {
        // 加载凡喵图片
        this.load.image('ui_cat', 'assets/images/ui_cat.png');
    }

    create() {
        // 重置所有状态（重要：scene.restart() 不会重新调用 constructor）
        this.ritualPhase = RitualPhase.IDLE;
        this.auraRotation = 0;
        this.pulseTime = 0;
        
        // 获取当前境界数据
        this.currentRealm = realmManager.getCurrentRealm();
        this.nextRealm = realmManager.getNextRealm();
        
        // 创建各层视觉元素
        this._createBackground();
        this._createAura();
        this._createCat();
        this._createInfoPanel();
        this._createStatsTable();
        this._createButtons();
        
        // 输入处理
        this.input.keyboard.on('keydown-ESC', () => {
            if (this.ritualPhase === RitualPhase.IDLE) {
                this._onBackClick();
            }
        });
    }

    update(time, delta) {
        // 更新聚灵阵旋转
        if (this.currentRealm.auraRotate) {
            this.auraRotation += delta * 0.0005;
        }
        
        // 更新脉动效果
        if (this.currentRealm.auraPulse) {
            this.pulseTime += delta * 0.003;
        }
        
        // 重绘聚灵阵
        this._drawAura();
        
        // 更新粒子效果（如果有）
        if (this.auraParticleEmitter && this.currentRealm.auraParticles) {
            // 粒子环绕更新在粒子系统内部处理
        }
    }

    // ==================== 创建方法 ====================

    /**
     * 创建动态背景 - 漂浮光点
     */
    _createBackground() {
        const width = GameConfig.CANVAS_WIDTH;
        const height = GameConfig.CANVAS_HEIGHT;
        
        // 深色背景
        this.add.rectangle(0, 0, width, height, 0x0a0a1a)
            .setOrigin(0, 0)
            .setDepth(0);
        
        // 创建粒子纹理（小圆点）
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        graphics.fillStyle(0xffffff, 1);
        graphics.fillCircle(4, 4, 4);
        graphics.generateTexture('particle_dot', 8, 8);
        graphics.destroy();
        
        // 背景粒子发射器 - 漂浮光点 (Phaser 3.55.2 兼容写法)
        this.bgParticleManager = this.add.particles('particle_dot');
        this.bgParticleManager.setDepth(1);
        
        this.bgParticles = this.bgParticleManager.createEmitter({
            x: { min: 0, max: width },
            y: { min: 0, max: height },
            scale: { start: 0.1, end: 0.4 },
            alpha: { start: 0.2, end: 0.6 },
            tint: this.currentRealm.colorHex,
            lifespan: { min: 4000, max: 8000 },
            frequency: 100,
            quantity: 2,
            speedX: { min: -20, max: 20 },
            speedY: { min: -20, max: 20 },
            blendMode: 'ADD'
        });
        
        // 预填充一些粒子
        for (let i = 0; i < 100; i++) {
            this.bgParticles.emitParticle(1);
        }
    }

    /**
     * 创建聚灵阵光环（使用 Graphics）
     */
    _createAura() {
        const centerX = GameConfig.CANVAS_WIDTH / 2;
        const centerY = GameConfig.CANVAS_HEIGHT / 2 + 80; // 猫咪脚下
        
        this.auraGraphics = this.add.graphics();
        this.auraGraphics.setDepth(5);
        this.auraCenterX = centerX;
        this.auraCenterY = centerY;
        
        // 初始绘制
        this._drawAura();
    }

    /**
     * 绘制聚灵阵
     */
    _drawAura() {
        const graphics = this.auraGraphics;
        const x = this.auraCenterX;
        const y = this.auraCenterY;
        const realm = this.currentRealm;
        
        graphics.clear();
        
        const baseRadius = 60;
        const ringGap = 25;
        const pulseScale = realm.auraPulse ? 1 + Math.sin(this.pulseTime) * 0.05 : 1;
        const glowAlpha = realm.auraGlow ? 0.4 : 0;
        
        // 发光底层
        if (realm.auraGlow) {
            graphics.fillStyle(realm.colorHex, glowAlpha * 0.3);
            graphics.fillCircle(x, y, (baseRadius + realm.auraRings * ringGap) * pulseScale + 20);
        }
        
        // 绘制每个环
        for (let i = 0; i < realm.auraRings; i++) {
            const radius = (baseRadius + i * ringGap) * pulseScale;
            const ringRotation = realm.auraRotate ? this.auraRotation * (i % 2 === 0 ? 1 : -1) : 0;
            const lineWidth = 2 + (realm.auraGlow ? 1 : 0);
            const alpha = 0.6 + (realm.auraGlow ? 0.2 : 0);
            
            graphics.lineStyle(lineWidth, realm.colorHex, alpha);
            graphics.strokeCircle(x, y, radius);
            
            // 绘制阵纹装饰（小三角/符文标记）
            const decorCount = 6 + i * 2;
            for (let j = 0; j < decorCount; j++) {
                const angle = ringRotation + (j / decorCount) * Math.PI * 2;
                const dx = Math.cos(angle) * radius;
                const dy = Math.sin(angle) * radius;
                
                // 小菱形标记
                const size = 4 + i;
                graphics.fillStyle(realm.colorHex, alpha);
                graphics.fillTriangle(
                    x + dx, y + dy - size,
                    x + dx - size * 0.6, y + dy + size * 0.5,
                    x + dx + size * 0.6, y + dy + size * 0.5
                );
            }
        }
        
        // 绘制射线
        if (realm.auraRays > 0) {
            const maxRadius = (baseRadius + realm.auraRings * ringGap) * pulseScale;
            graphics.lineStyle(1.5, realm.colorHex, 0.5);
            
            for (let i = 0; i < realm.auraRays; i++) {
                const angle = this.auraRotation * 0.5 + (i / realm.auraRays) * Math.PI * 2;
                const innerR = baseRadius * 0.5;
                const outerR = maxRadius + 15;
                
                graphics.beginPath();
                graphics.moveTo(x + Math.cos(angle) * innerR, y + Math.sin(angle) * innerR);
                graphics.lineTo(x + Math.cos(angle) * outerR, y + Math.sin(angle) * outerR);
                graphics.strokePath();
            }
        }
    }

    /**
     * 创建凡喵中心展示
     */
    _createCat() {
        const centerX = GameConfig.CANVAS_WIDTH / 2;
        const centerY = GameConfig.CANVAS_HEIGHT / 2;
        
        // 凡喵 Sprite
        this.catSprite = this.add.image(centerX, centerY, 'ui_cat');
        this.catSprite.setScale(0.7);
        this.catSprite.setDepth(10);
        this.catSprite.setInteractive({ useHandCursor: true });
        
        // 记录原始缩放值
        this.catOriginalScale = 0.7;
        
        // 打坐浮动动画
        this.catFloatTween = this.tweens.add({
            targets: this.catSprite,
            y: centerY - 10,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // 点击凡喵的交互
        this.catSprite.on('pointerdown', () => this._onCatClick());
        
        // 称号显示
        this.titleText = this.add.text(centerX, centerY - 150, `【${this.currentRealm.title}】`, {
            fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
            fontSize: '24px',
            color: this.currentRealm.color,
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(11);
        
        // 气泡容器（初始隐藏）
        this.bubbleContainer = null;
    }
    
    /**
     * 凡喵点击响应 - 弹出修仙感悟气泡
     */
    _onCatClick() {
        // 缩放反馈动效
        this.tweens.add({
            targets: this.catSprite,
            scaleX: this.catOriginalScale * 1.15,
            scaleY: this.catOriginalScale * 1.15,
            duration: 100,
            yoyo: true,
            ease: 'Power2'
        });
        
        // 如果已有气泡，先销毁
        if (this.bubbleContainer) {
            this.bubbleContainer.destroy();
        }
        
        // 随机选择文案
        const quote = CAT_QUOTES[Math.floor(Math.random() * CAT_QUOTES.length)];
        
        // 创建气泡
        this._createSpeechBubble(quote);
    }
    
    /**
     * 创建对话气泡
     */
    _createSpeechBubble(text) {
        const centerX = GameConfig.CANVAS_WIDTH / 2;
        const bubbleY = this.catSprite.y - 200;
        
        // 气泡容器
        this.bubbleContainer = this.add.container(centerX, bubbleY);
        this.bubbleContainer.setDepth(200);
        
        // 计算气泡尺寸
        const paddingX = 20;
        const paddingY = 12;
        const maxWidth = 320;
        
        // 先创建文本以获取尺寸
        const bubbleText = this.add.text(0, 0, text, {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '16px',
            color: '#333333',
            wordWrap: { width: maxWidth },
            align: 'center',
            lineSpacing: 4
        }).setOrigin(0.5);
        
        const textWidth = bubbleText.width;
        const textHeight = bubbleText.height;
        const bubbleWidth = textWidth + paddingX * 2;
        const bubbleHeight = textHeight + paddingY * 2;
        
        // 绘制气泡背景（圆角矩形）
        const bubbleGraphics = this.add.graphics();
        bubbleGraphics.fillStyle(0xffffff, 0.95);
        bubbleGraphics.fillRoundedRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 12);
        bubbleGraphics.lineStyle(2, this.currentRealm.colorHex, 0.8);
        bubbleGraphics.strokeRoundedRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 12);
        
        // 气泡尖角（指向凡喵）
        bubbleGraphics.fillStyle(0xffffff, 0.95);
        bubbleGraphics.fillTriangle(
            -10, bubbleHeight / 2,
            10, bubbleHeight / 2,
            0, bubbleHeight / 2 + 15
        );
        bubbleGraphics.lineStyle(2, this.currentRealm.colorHex, 0.8);
        bubbleGraphics.beginPath();
        bubbleGraphics.moveTo(-10, bubbleHeight / 2);
        bubbleGraphics.lineTo(0, bubbleHeight / 2 + 15);
        bubbleGraphics.lineTo(10, bubbleHeight / 2);
        bubbleGraphics.strokePath();
        
        // 添加到容器
        this.bubbleContainer.add(bubbleGraphics);
        this.bubbleContainer.add(bubbleText);
        
        // 弹出动画
        this.bubbleContainer.setAlpha(0);
        this.bubbleContainer.setScale(0.8);
        
        this.tweens.add({
            targets: this.bubbleContainer,
            alpha: 1,
            scale: 1,
            duration: 200,
            ease: 'Back.out'
        });
        
        // 2秒后自动消失
        this.time.delayedCall(2000, () => {
            if (this.bubbleContainer) {
                this.tweens.add({
                    targets: this.bubbleContainer,
                    alpha: 0,
                    y: bubbleY - 20,
                    duration: 300,
                    ease: 'Power2',
                    onComplete: () => {
                        if (this.bubbleContainer) {
                            this.bubbleContainer.destroy();
                            this.bubbleContainer = null;
                        }
                    }
                });
            }
        });
    }


    /**
     * 创建境界信息面板
     */
    _createInfoPanel() {
        const panelX = 30;  // 左侧起始X，改为左对齐
        const panelY = 120;
        
        // 境界名称 - 左对齐
        this.realmNameText = this.add.text(panelX, panelY, this.currentRealm.name, {
            fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
            fontSize: '42px',
            fontStyle: 'bold',
            color: this.currentRealm.color,
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0, 0.5).setDepth(20);
        
        // 发光效果 - 用阴影模拟
        this.realmNameText.setShadow(0, 0, this.currentRealm.color, 10, true, true);
        
        // 境界描述 - 左对齐
        this.add.text(panelX, panelY + 50, this.currentRealm.description, {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '18px',
            color: '#cccccc',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0, 0.5).setDepth(20);
        
        // 中二风味文案 - 左对齐，增加宽度
        this.flavorText = this.add.text(panelX, panelY + 95, `"${this.currentRealm.flavorText}"`, {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '14px',
            fontStyle: 'italic',
            color: '#888888',
            wordWrap: { width: 380 },  // 增加宽度
            align: 'left',
            lineSpacing: 4
        }).setOrigin(0, 0).setDepth(20);
        
        // 灵石显示 - 左对齐，根据flavorText高度动态定位
        this.stonesText = this.add.text(panelX, panelY + 180, `灵石: ${realmManager.spiritStones}`, {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '20px',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0, 0.5).setDepth(20);
    }

    /**
     * 创建属性对比表
     */
    _createStatsTable() {
        // 面板位置和尺寸配置
        const panelWidth = 340;
        const panelHeight = 240;
        const tableX = GameConfig.CANVAS_WIDTH - panelWidth / 2 - 30;  // 距右边30px
        const tableY = 100;
        const rowHeight = 32;
        const colWidth = 100;  // 增加列宽
        
        // 半透明背景面板
        this.add.rectangle(tableX, tableY + panelHeight / 2, panelWidth, panelHeight, 0x000000, 0.6)
            .setStrokeStyle(2, this.currentRealm.colorHex, 0.8)
            .setDepth(19);
        
        // 表头标题
        this.add.text(tableX, tableY + 25, '【属性总览】', {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ffd700'
        }).setOrigin(0.5).setDepth(20);
        
        // 表格列头
        const headers = ['属性', '当前', '晋升后'];
        const startX = tableX - colWidth;  // 左侧起始位置
        const headerY = tableY + 60;
        
        headers.forEach((header, i) => {
            this.add.text(startX + i * colWidth, headerY, header, {
                fontFamily: '"Microsoft YaHei", sans-serif',
                fontSize: '14px',
                color: '#aaaaaa'
            }).setOrigin(0.5).setDepth(20);
        });
        
        // 数据行
        const rows = [
            ['凡心', this.currentRealm.stats.health, this.nextRealm ? this.nextRealm.stats.health : '-'],
            ['喵法', this.currentRealm.stats.damage, this.nextRealm ? this.nextRealm.stats.damage : '-'],
            ['灵动', this.currentRealm.stats.speed, this.nextRealm ? this.nextRealm.stats.speed : '-']
        ];
        
        rows.forEach((row, rowIndex) => {
            const rowY = headerY + (rowIndex + 1) * rowHeight;
            
            row.forEach((cell, colIndex) => {
                let color = '#ffffff';
                let text = String(cell);
                
                // 晋升后列显示提升箭头
                if (colIndex === 2 && this.nextRealm && typeof cell === 'number') {
                    const current = rows[rowIndex][1];
                    if (cell > current) {
                        text = `${cell} ↑`;
                        color = '#2ecc71'; // 绿色
                    }
                }
                
                // 属性名列
                if (colIndex === 0) {
                    color = this.currentRealm.color;
                }
                
                this.add.text(startX + colIndex * colWidth, rowY, text, {
                    fontFamily: 'Arial',
                    fontSize: '16px',
                    color: color,
                    stroke: '#000000',
                    strokeThickness: 1
                }).setOrigin(0.5).setDepth(20);
            });
        });
        
        // 境界对比行（底部）- 增加与分隔线的间距
        if (this.nextRealm) {
            // 分隔线位置
            const dividerY = headerY + 4 * rowHeight + 5;
            // 境界行位置 - 在分隔线下方留出足够间距
            const realmRowY = dividerY + 22;
            
            // 分隔线
            const lineGraphics = this.add.graphics();
            lineGraphics.lineStyle(1, this.currentRealm.colorHex, 0.5);
            lineGraphics.beginPath();
            lineGraphics.moveTo(tableX - panelWidth / 2 + 20, dividerY);
            lineGraphics.lineTo(tableX + panelWidth / 2 - 20, dividerY);
            lineGraphics.strokePath();
            lineGraphics.setDepth(20);
            
            this.add.text(startX, realmRowY, '境界', {
                fontFamily: 'Arial',
                fontSize: '14px',
                color: '#aaaaaa'
            }).setOrigin(0.5).setDepth(20);
            
            this.add.text(startX + colWidth, realmRowY, this.currentRealm.name, {
                fontFamily: '"Microsoft YaHei", sans-serif',
                fontSize: '14px',
                color: '#ffffff'
            }).setOrigin(0.5).setDepth(20);
            
            this.add.text(startX + colWidth * 2, realmRowY, this.nextRealm.name, {
                fontFamily: '"Microsoft YaHei", sans-serif',
                fontSize: '14px',
                color: '#2ecc71'
            }).setOrigin(0.5).setDepth(20);
        }
    }

    /**
     * 创建交互按钮和灵气进度条
     */
    _createButtons() {
        const centerX = GameConfig.CANVAS_WIDTH / 2;
        const bottomY = GameConfig.CANVAS_HEIGHT - 80;
        const progressBarY = bottomY - 55;  // 进度条在按钮上方
        
        // 返回按钮（左上角）
        this.backBtn = this.add.text(80, 50, '← 返回', {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setDepth(100)
          .setInteractive({ useHandCursor: true });
        
        this.backBtn.on('pointerover', () => this.backBtn.setColor('#ffd700'));
        this.backBtn.on('pointerout', () => this.backBtn.setColor('#ffffff'));
        this.backBtn.on('pointerdown', () => this._onBackClick());
        
        // 突破按钮和进度条
        if (this.nextRealm) {
            const canBreak = realmManager.spiritStones >= this.nextRealm.cost;
            const currentStones = realmManager.spiritStones;
            const requiredStones = this.nextRealm.cost;
            const progress = Math.min(currentStones / requiredStones, 1);
            
            // ========== 灵气进度条 ==========
            const barWidth = 200;
            const barHeight = 20;
            
            // 进度条背景（空心金边）
            this.progressBarBg = this.add.graphics();
            this.progressBarBg.lineStyle(2, 0xffd700, 1);
            this.progressBarBg.strokeRect(centerX - barWidth / 2, progressBarY - barHeight / 2, barWidth, barHeight);
            this.progressBarBg.setDepth(98);
            
            // 进度条填充（带渐变效果）
            this.progressBarFill = this.add.graphics();
            this.progressBarFill.setDepth(97);
            
            // 存储进度条参数供动画使用
            this.progressBarParams = {
                x: centerX - barWidth / 2 + 2,
                y: progressBarY - barHeight / 2 + 2,
                width: barWidth - 4,
                height: barHeight - 4,
                targetProgress: progress,
                currentProgress: 0
            };
            
            // 进度条填充动画 (从0增长到当前进度)
            this._animateProgressBar();
            
            // 进度条文本 (当前/需要)
            this.progressText = this.add.text(centerX, progressBarY, `${currentStones} / ${requiredStones}`, {
                fontFamily: 'Arial',
                fontSize: '14px',
                fontStyle: 'bold',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2
            }).setOrigin(0.5).setDepth(99);
            
            // ========== 突破按钮 ==========
            // 按钮背景
            this.breakBtnBg = this.add.rectangle(centerX, bottomY, 200, 50, 
                canBreak ? 0x4CAF50 : 0x555555, 1)
                .setStrokeStyle(3, canBreak ? 0xffffff : 0x888888, 0.8)
                .setDepth(99);
            
            // 按钮文字
            const btnText = canBreak ? '渡劫突破' : `需 ${requiredStones} 灵石`;
            this.breakBtnText = this.add.text(centerX, bottomY, btnText, {
                fontFamily: '"Microsoft YaHei", sans-serif',
                fontSize: '22px',
                fontStyle: 'bold',
                color: canBreak ? '#ffffff' : '#aaaaaa',
                stroke: '#000000',
                strokeThickness: 2
            }).setOrigin(0.5).setDepth(100);
            
            // 按钮交互
            this.breakBtnBg.setInteractive({ useHandCursor: true });
            
            if (canBreak) {
                // 可以突破时的交互
                this.breakBtnBg.on('pointerover', () => {
                    this.breakBtnBg.setScale(1.05);
                    this.breakBtnText.setScale(1.05);
                });
                this.breakBtnBg.on('pointerout', () => {
                    this.breakBtnBg.setScale(1);
                    this.breakBtnText.setScale(1);
                });
                this.breakBtnBg.on('pointerdown', () => this._onBreakthroughClick());
            } else {
                // 灵石不足时的交互 - 摇晃提示
                this.breakBtnBg.on('pointerdown', () => this._shakeInsufficientButton());
            }
        } else {
            // 已达最高境界
            this.add.text(centerX, bottomY, '✦ 境界圆满 ✦', {
                fontFamily: '"Microsoft YaHei", sans-serif',
                fontSize: '28px',
                fontStyle: 'bold',
                color: '#ffd700',
                stroke: '#000000',
                strokeThickness: 3
            }).setOrigin(0.5).setDepth(100);
        }
    }
    
    /**
     * 进度条填充动画
     */
    _animateProgressBar() {
        const params = this.progressBarParams;
        const duration = 1000; // 1秒动画
        
        this.tweens.addCounter({
            from: 0,
            to: params.targetProgress,
            duration: duration,
            ease: 'Power2.easeOut',
            onUpdate: (tween) => {
                const value = tween.getValue();
                this._drawProgressBarFill(value);
            }
        });
    }
    
    /**
     * 绘制进度条填充
     */
    _drawProgressBarFill(progress) {
        const params = this.progressBarParams;
        const fillWidth = params.width * progress;
        
        this.progressBarFill.clear();
        
        if (fillWidth > 0) {
            // 使用境界颜色填充
            this.progressBarFill.fillStyle(this.currentRealm.colorHex, 0.9);
            this.progressBarFill.fillRect(params.x, params.y, fillWidth, params.height);
            
            // 添加高光效果
            this.progressBarFill.fillStyle(0xffffff, 0.3);
            this.progressBarFill.fillRect(params.x, params.y, fillWidth, params.height / 3);
        }
    }
    
    /**
     * 灵石不足时按钮摇晃效果
     */
    _shakeInsufficientButton() {
        // 摇晃动画
        this.tweens.add({
            targets: [this.breakBtnBg, this.breakBtnText],
            x: { from: this.breakBtnBg.x - 8, to: this.breakBtnBg.x + 8 },
            duration: 50,
            repeat: 3,
            yoyo: true,
            ease: 'Power2',
            onComplete: () => {
                // 恢复原位
                const centerX = GameConfig.CANVAS_WIDTH / 2;
                this.breakBtnBg.x = centerX;
                this.breakBtnText.x = centerX;
            }
        });
        
        // 显示提示
        this._showToast('灵石不足，无法突破！', '#ff6666');
    }


    // ==================== 事件处理 ====================

    _onBackClick() {
        this.scene.start('MainMenuScene');
    }

    _onBreakthroughClick() {
        if (this.ritualPhase !== RitualPhase.IDLE) return;
        
        // 开始突破仪式
        this._startBreakthroughRitual();
    }

    // ==================== 突破仪式 ====================

    async _startBreakthroughRitual() {
        // 禁用按钮
        if (this.breakBtnBg) {
            this.breakBtnBg.disableInteractive();
        }
        this.backBtn.disableInteractive();
        
        // 第一阶段：聚气
        await this._playAccumulationPhase();
        
        // 第二阶段：破障
        await this._playBreakthroughPhase();
        
        // 执行实际突破
        const result = realmManager.attemptBreakthrough();
        
        if (result.success) {
            // 第三阶段：升华
            await this._playAscensionPhase();
            
            // 刷新场景
            this.scene.restart();
        } else {
            // 失败（理论上不会走到这里）
            this._showToast(result.message, '#ff4444');
            this.ritualPhase = RitualPhase.IDLE;
            this.backBtn.setInteractive({ useHandCursor: true });
        }
    }

    /**
     * 第一阶段：聚气 - 粒子汇聚
     */
    _playAccumulationPhase() {
        return new Promise(resolve => {
            this.ritualPhase = RitualPhase.ACCUMULATION;
            
            // 显示文案
            const text = this.add.text(
                GameConfig.CANVAS_WIDTH / 2,
                GameConfig.CANVAS_HEIGHT - 180,
                '天地灵气疯狂涌入，经脉隐隐作痛...',
                {
                    fontFamily: '"Microsoft YaHei", sans-serif',
                    fontSize: '22px',
                    fontStyle: 'italic',
                    color: '#88ccff',
                    stroke: '#000000',
                    strokeThickness: 2
                }
            ).setOrigin(0.5).setDepth(200).setAlpha(0);
            
            // 文字淡入
            this.tweens.add({
                targets: text,
                alpha: 1,
                duration: 500
            });
            
            // 创建汇聚粒子
            const centerX = GameConfig.CANVAS_WIDTH / 2;
            const centerY = GameConfig.CANVAS_HEIGHT / 2;
            
            // 加速背景粒子并让它们向中心移动
            // （简化实现：创建新的汇聚粒子）Phaser 3.55.2 兼容写法
            const convergeParticleManager = this.add.particles('particle_dot');
            convergeParticleManager.setDepth(50);
            
            const convergeEmitter = convergeParticleManager.createEmitter({
                x: centerX,
                y: centerY,
                scale: { start: 0.5, end: 0.1 },
                alpha: { start: 0.8, end: 0 },
                tint: this.currentRealm.colorHex,
                lifespan: 1500,
                frequency: 30,
                quantity: 5,
                speed: { min: 100, max: 200 },
                angle: { min: 0, max: 360 },
                blendMode: 'ADD'
            });
            
            // 存储引用以便销毁
            const convergeParticles = convergeParticleManager;
            
            // 2秒后结束
            this.time.delayedCall(2000, () => {
                convergeParticles.destroy();
                text.destroy();
                resolve();
            });
        });
    }

    /**
     * 第二阶段：破障 - 震动和闪烁
     */
    _playBreakthroughPhase() {
        return new Promise(resolve => {
            this.ritualPhase = RitualPhase.BREAKTHROUGH;
            
            const centerX = GameConfig.CANVAS_WIDTH / 2;
            const centerY = GameConfig.CANVAS_HEIGHT / 2;
            
            // 中央大字 "悟"
            const wuText = this.add.text(centerX, centerY, '悟', {
                fontFamily: '"Microsoft YaHei", "SimHei", serif',
                fontSize: '150px',
                fontStyle: 'bold',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 8
            }).setOrigin(0.5).setDepth(300).setAlpha(0);
            
            // 文字渐显并放大
            this.tweens.add({
                targets: wuText,
                alpha: 1,
                scale: 1.2,
                duration: 300,
                ease: 'Power2'
            });
            
            // 屏幕震动（逐渐加强）
            this.cameras.main.shake(400, 0.01);
            this.time.delayedCall(400, () => {
                this.cameras.main.shake(400, 0.02);
            });
            this.time.delayedCall(800, () => {
                this.cameras.main.shake(400, 0.03);
            });
            
            // 闪烁效果 - 创建闪烁遮罩
            const flashOverlay = this.add.rectangle(
                0, 0,
                GameConfig.CANVAS_WIDTH,
                GameConfig.CANVAS_HEIGHT,
                0xffffff, 0
            ).setOrigin(0, 0).setDepth(250);
            
            // 闪烁动画
            let flashCount = 0;
            const flashTimer = this.time.addEvent({
                delay: 150,
                repeat: 8,
                callback: () => {
                    flashCount++;
                    const intensity = Math.min(flashCount * 0.1, 0.5);
                    this.tweens.add({
                        targets: flashOverlay,
                        alpha: intensity,
                        duration: 50,
                        yoyo: true
                    });
                }
            });
            
            // 1.5秒后结束
            this.time.delayedCall(1500, () => {
                wuText.destroy();
                flashOverlay.destroy();
                resolve();
            });
        });
    }

    /**
     * 第三阶段：升华 - 全屏白光和成功提示
     */
    _playAscensionPhase() {
        return new Promise(resolve => {
            this.ritualPhase = RitualPhase.ASCENSION;
            
            const centerX = GameConfig.CANVAS_WIDTH / 2;
            const centerY = GameConfig.CANVAS_HEIGHT / 2;
            
            // 全屏白光闪烁
            this.cameras.main.flash(800, 255, 255, 255);
            
            // 背景粒子变金色 - 销毁旧发射器，创建金色粒子效果 (Phaser 3.55.2 兼容写法)
            if (this.bgParticleManager) {
                // 销毁当前粒子管理器
                this.bgParticleManager.destroy();
                this.bgParticleManager = null;
                this.bgParticles = null;
                
                // 创建金色粒子效果
                const width = GameConfig.CANVAS_WIDTH;
                const height = GameConfig.CANVAS_HEIGHT;
                this.goldenParticleManager = this.add.particles('particle_dot');
                this.goldenParticleManager.setDepth(1);
                
                this.goldenParticles = this.goldenParticleManager.createEmitter({
                    x: { min: 0, max: width },
                    y: { min: 0, max: height },
                    scale: { start: 0.2, end: 0.6 },
                    alpha: { start: 0.4, end: 0.9 },
                    tint: 0xffd700,  // 金色
                    lifespan: { min: 1500, max: 3000 },
                    frequency: 50,
                    quantity: 5,
                    speedX: { min: -30, max: 30 },
                    speedY: { min: -50, max: -20 },  // 向上飘动
                    blendMode: 'ADD'
                });
            }
            
            // 成功文字
            const successText = this.add.text(
                centerX,
                centerY - 50,
                `恭喜道友！破茧成蝶\n晋升【${this.nextRealm.name}】！`,
                {
                    fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
                    fontSize: '42px',
                    fontStyle: 'bold',
                    color: '#ffd700',
                    stroke: '#ffffff',
                    strokeThickness: 3,
                    align: 'center'
                }
            ).setOrigin(0.5).setDepth(400).setScale(0);
            
            // 文字弹出动画
            this.tweens.add({
                targets: successText,
                scale: 1,
                duration: 500,
                ease: 'Back.out'
            });
            
            // 新称号显示
            const newTitle = this.add.text(
                centerX,
                centerY + 60,
                `称号进化: ${this.currentRealm.title} → ${this.nextRealm.title}`,
                {
                    fontFamily: '"Microsoft YaHei", sans-serif',
                    fontSize: '24px',
                    color: '#88ff88',
                    stroke: '#000000',
                    strokeThickness: 2
                }
            ).setOrigin(0.5).setDepth(400).setAlpha(0);
            
            this.tweens.add({
                targets: newTitle,
                alpha: 1,
                duration: 500,
                delay: 300
            });
            
            // 2秒后结束
            this.time.delayedCall(2500, () => {
                resolve();
            });
        });
    }

    /**
     * 显示提示信息
     */
    _showToast(message, color = '#ffffff') {
        const text = this.add.text(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT - 150,
            message,
            {
                fontFamily: '"Microsoft YaHei", sans-serif',
                fontSize: '24px',
                color: color,
                stroke: '#000000',
                strokeThickness: 2,
                backgroundColor: '#00000088',
                padding: { x: 20, y: 10 }
            }
        ).setOrigin(0.5).setDepth(500);

        this.tweens.add({
            targets: text,
            y: text.y - 50,
            alpha: 0,
            duration: 2000,
            onComplete: () => text.destroy()
        });
    }
}
