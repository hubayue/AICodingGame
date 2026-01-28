/**
 * LevelUpPanel - 升级技能选择面板
 * 
 * 重构版本：横向"牌阵"布局
 * - 半透明遮罩背景 (Alpha 0.7)
 * - 卡片内嵌渐变描述区
 * - 粒子光效悬停效果
 * - 丰富的呼吸动画
 */

import { Panel } from '../core/Panel.js';
import { UITheme } from '../core/UITheme.js';
import { GameConfig } from '../../config.js';

// 技能ID到卡面素材的映射
const TALENT_CARD_ASSETS = {
    'flying_sword': 'Talent1',   // 飞剑 -> 猫影剑
    'poison_dart': 'Talent2',    // 毒镖 -> 鱼骨毒刺
    'fireball': 'Talent3',       // 火球术 -> 爆裂喵弹
    'spirit_cat': 'Talent4'      // 灵猫分身
};

export class LevelUpPanel extends Panel {
    /**
     * @param {Phaser.Scene} scene 
     * @param {object} [config={}]
     */
    constructor(scene, config = {}) {
        super(scene, {
            width: GameConfig.CANVAS_WIDTH,
            height: GameConfig.CANVAS_HEIGHT,
            pauseGame: true,
            ...config
        });

        this.options = [];
        this.onSelectCallback = null;
        this.cardContainers = [];
        this.breatheTweens = [];
        this.particleEmitters = [];
        this.isSelecting = false;
    }

    /**
     * 重写 build() 方法
     * @override
     */
    build() {
        const panelWidth = this.config._panelWidth;
        const panelHeight = this.config._panelHeight;
        
        this.panelWidth = panelWidth;
        this.panelHeight = panelHeight;

        // ========== 1. 全屏半透明黑色遮罩 (Alpha 0.7) ==========
        this.overlay = this.scene.add.graphics();
        this.overlay.fillStyle(0x000000, 0.7);
        this.overlay.fillRect(0, 0, GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);
        this.overlay.setDepth(UITheme.DEPTH.PANEL_OVERLAY);
        this.overlay.setScrollFactor(0);
        this.overlay.setAlpha(0); // 初始透明

        // 遮罩交互层 (阻止点击穿透)
        this.overlayHitArea = this.scene.add.rectangle(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2,
            GameConfig.CANVAS_WIDTH,
            GameConfig.CANVAS_HEIGHT,
            0x000000,
            0  // 完全透明
        );
        this.overlayHitArea.setDepth(UITheme.DEPTH.PANEL_OVERLAY);
        this.overlayHitArea.setScrollFactor(0);
        this.overlayHitArea.setInteractive();

        // ========== 2. 内容容器 ==========
        this.container = this.scene.add.container(
            GameConfig.CANVAS_WIDTH / 2,
            GameConfig.CANVAS_HEIGHT / 2
        );
        this.container.setDepth(UITheme.DEPTH.PANEL_CONTENT);
        this.container.setScrollFactor(0);

        this.contentContainer = this.scene.add.container(0, 0);
        this.container.add(this.contentContainer);

        // ========== 3. 构建标题 ==========
        this.buildContent();

        // 初始隐藏
        this.container.setVisible(false);
        this.overlay.setVisible(false);
        this.overlayHitArea.setVisible(false);
        this.isVisible = false;
    }

    /**
     * 构建标题 "天 道 赐 福"
     * @override
     */
    buildContent() {
        // --- 标题外发光层 ---
        this.titleGlow = this.scene.add.text(
            0,
            -GameConfig.CANVAS_HEIGHT / 2 + 85,
            '天 道 赐 福',
            {
                fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
                fontSize: '52px',
                fontStyle: 'bold',
                color: '#FFD700',
                stroke: '#FF8C00',
                strokeThickness: 16
            }
        );
        this.titleGlow.setOrigin(0.5);
        this.titleGlow.setAlpha(0.5);
        this.contentContainer.add(this.titleGlow);

        // --- 标题主体 ---
        this.titleText = this.scene.add.text(
            0,
            -GameConfig.CANVAS_HEIGHT / 2 + 85,
            '天 道 赐 福',
            {
                fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
                fontSize: '48px',
                fontStyle: 'bold',
                color: '#FFD700',
                stroke: '#000000',
                strokeThickness: 4
            }
        );
        this.titleText.setOrigin(0.5);
        this.contentContainer.add(this.titleText);

        // 标题脉冲动画
        this.scene.tweens.add({
            targets: this.titleGlow,
            alpha: { from: 0.3, to: 0.7 },
            scaleX: { from: 1.0, to: 1.05 },
            scaleY: { from: 1.0, to: 1.05 },
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * 显示面板
     * @override
     */
    show(animate = true) {
        if (this.isVisible) return;
        this.isVisible = true;

        this.overlay.setVisible(true);
        this.overlayHitArea.setVisible(true);
        this.container.setVisible(true);
        
        this.overlay.setAlpha(0);
        this.container.setAlpha(0);

        if (animate) {
            // 遮罩淡入
            this.scene.tweens.add({
                targets: this.overlay,
                alpha: 1,  // Graphics alpha 控制整体
                duration: 300,
                ease: 'Sine.easeOut'
            });

            // 内容淡入
            this.scene.tweens.add({
                targets: this.container,
                alpha: 1,
                duration: 300,
                ease: 'Sine.easeOut'
            });
        } else {
            this.overlay.setAlpha(1);
            this.container.setAlpha(1);
        }

        if (this.pauseGame && this.scene.physics) {
            this.scene.physics.pause();
        }
    }

    /**
     * 隐藏面板
     * @override
     */
    hide(animate = true) {
        if (!this.isVisible) return;
        this.isVisible = false;

        // 清理粒子
        this._clearParticles();

        if (animate) {
            this.scene.tweens.add({
                targets: [this.overlay, this.container],
                alpha: 0,
                duration: 200,
                ease: 'Sine.easeIn',
                onComplete: () => {
                    this.overlay.setVisible(false);
                    this.overlayHitArea.setVisible(false);
                    this.container.setVisible(false);
                }
            });
        } else {
            this.overlay.setVisible(false);
            this.overlayHitArea.setVisible(false);
            this.container.setVisible(false);
        }

        if (this.pauseGame && this.scene.physics) {
            this.scene.physics.resume();
        }
    }

    /**
     * 显示面板并传入技能选项
     */
    showWithOptions(options, onSelect) {
        this.options = options || [];
        this.onSelectCallback = onSelect;
        this.isSelecting = false;

        this._clearCards();
        this._buildTalentCards();
        this.show();
    }

    /**
     * 构建三张天赋卡片
     * @private
     */
    _buildTalentCards() {
        const TC = UITheme.TALENT_CARD;
        const cardCount = this.options.length;
        
        const totalWidth = cardCount * TC.WIDTH + (cardCount - 1) * TC.GAP;
        const startX = -totalWidth / 2 + TC.WIDTH / 2;
        const cardY = 20;

        this.options.forEach((option, index) => {
            const cardX = startX + index * (TC.WIDTH + TC.GAP);
            this._createTalentCard(option, cardX, cardY, index);
        });
    }

    /**
     * 创建单张天赋卡片
     * @private
     */
    _createTalentCard(option, x, y, index) {
        const TC = UITheme.TALENT_CARD;
        const scene = this.scene;

        const cardContainer = scene.add.container(x, y);
        cardContainer.setScale(TC.NORMAL_SCALE);
        cardContainer.setScrollFactor(0);

        // ========== 0. 底层金色发光 (最底层) ==========
        const glowGraphics = scene.add.graphics();
        glowGraphics.setBlendMode(Phaser.BlendModes.ADD);
        this._drawCardGlow(glowGraphics, TC.WIDTH, TC.HEIGHT, 0xFFD700, 0.3);
        cardContainer.add(glowGraphics);

        // ========== 1. 卡面图片 ==========
        const assetKey = TALENT_CARD_ASSETS[option.id] || 'Talent1';
        const cardImage = scene.add.image(0, 0, assetKey);
        
        const scaleX = TC.WIDTH / cardImage.width;
        const scaleY = TC.HEIGHT / cardImage.height;
        const imageScale = Math.max(scaleX, scaleY);
        cardImage.setScale(imageScale);
        cardImage.setOrigin(0.5, 0.5);
        cardContainer.add(cardImage);

        // ========== 2. 底部渐变遮罩 ==========
        const gradientHeight = TC.HEIGHT * 0.35;
        const gradientGraphics = scene.add.graphics();
        
        const gradientSteps = 25;
        for (let i = 0; i < gradientSteps; i++) {
            const alpha = (i / gradientSteps) * 0.9;
            const stepHeight = gradientHeight / gradientSteps;
            const stepY = TC.HEIGHT / 2 - gradientHeight + i * stepHeight;
            
            gradientGraphics.fillStyle(0x000000, alpha);
            gradientGraphics.fillRect(-TC.WIDTH / 2, stepY, TC.WIDTH, stepHeight + 1);
        }
        cardContainer.add(gradientGraphics);

        // ========== 3. 技能名称 ==========
        const skillNameText = scene.add.text(
            0,
            TC.HEIGHT / 2 - gradientHeight / 2 - 8,
            option.name,
            {
                fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
                fontSize: '22px',
                fontStyle: 'bold',
                color: '#FFFFFF',
                stroke: '#000000',
                strokeThickness: 3
            }
        );
        skillNameText.setOrigin(0.5);
        cardContainer.add(skillNameText);

        // ========== 4. 技能描述 ==========
        const descText = scene.add.text(
            0,
            TC.HEIGHT / 2 - gradientHeight / 2 + 20,
            option.description,
            {
                fontFamily: 'Arial, sans-serif',
                fontSize: '14px',
                color: '#CCCCCC',
                stroke: '#000000',
                strokeThickness: 1
            }
        );
        descText.setOrigin(0.5);
        cardContainer.add(descText);

        // ========== 5. 交互区域 (最顶层) ==========
        const hitArea = scene.add.rectangle(0, 0, TC.WIDTH, TC.HEIGHT, 0x000000, 0);
        hitArea.setInteractive({ useHandCursor: true });
        hitArea.setScrollFactor(0);
        cardContainer.add(hitArea);

        // 存储引用
        cardContainer.setData('cardImage', cardImage);
        cardContainer.setData('glowGraphics', glowGraphics);
        cardContainer.setData('option', option);
        cardContainer.setData('index', index);
        cardContainer.setData('originalX', x);

        // ========== 7. 默认呼吸动画 ==========
        const breatheTween = scene.tweens.add({
            targets: cardContainer,
            scaleX: { from: TC.NORMAL_SCALE, to: TC.NORMAL_SCALE * 1.015 },
            scaleY: { from: TC.NORMAL_SCALE, to: TC.NORMAL_SCALE * 1.015 },
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: index * 300
        });
        this.breatheTweens.push(breatheTween);

        // 发光层呼吸
        const glowTween = scene.tweens.add({
            targets: glowGraphics,
            alpha: { from: 0.2, to: 0.4 },
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: index * 300
        });
        this.breatheTweens.push(glowTween);

        // ========== 悬停事件 ==========
        hitArea.on('pointerover', () => {
            if (this.isSelecting) return;
            
            const glowGraphics = cardContainer.getData('glowGraphics');
            scene.tweens.killTweensOf(cardContainer);
            scene.tweens.killTweensOf(glowGraphics);
            
            // 放大
            scene.tweens.add({
                targets: cardContainer,
                scaleX: TC.HOVER_SCALE,
                scaleY: TC.HOVER_SCALE,
                duration: 200,
                ease: 'Back.out'
            });

            // 增强发光 (变亮，但不要太亮以免遮挡粒子)
            scene.tweens.add({
                targets: glowGraphics,
                alpha: 0.6,
                duration: 200,
                ease: 'Sine.easeOut'
            });

            // 粒子效果
            this._createHoverParticles(cardContainer, TC.WIDTH, TC.HEIGHT);
        });

        hitArea.on('pointerout', () => {
            if (this.isSelecting) return;
            
            const glowGraphics = cardContainer.getData('glowGraphics'); 
            scene.tweens.killTweensOf(cardContainer);
            scene.tweens.killTweensOf(glowGraphics);
            
            // 恢复缩放
            scene.tweens.add({
                targets: cardContainer,
                scaleX: TC.NORMAL_SCALE,
                scaleY: TC.NORMAL_SCALE,
                duration: 150,
                ease: 'Sine.easeOut'
            });

            // 恢复微光 (变暗)
            scene.tweens.add({
                targets: glowGraphics,
                alpha: 0.2, // 保持一点点微光
                duration: 150,
                ease: 'Sine.easeOut'
            });

            // 清理粒子
            this._clearParticles();
            
            // 重启呼吸动画
            scene.tweens.add({
                targets: cardContainer,
                scaleX: { from: TC.NORMAL_SCALE, to: TC.NORMAL_SCALE * 1.015 },
                scaleY: { from: TC.NORMAL_SCALE, to: TC.NORMAL_SCALE * 1.015 },
                duration: 2000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
            
            // 发光层呼吸
            scene.tweens.add({
                targets: glowGraphics,
                alpha: { from: 0.2, to: 0.4 },
                duration: 2000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });

        // ========== 点击事件 ==========
        hitArea.on('pointerdown', () => {
            if (this.isSelecting) return;
            this.isSelecting = true;
            
            this._playSelectAnimation(index, () => {
                this.hide();
                if (this.onSelectCallback) {
                    this.onSelectCallback(option.id);
                }
            });
        });

        this.contentContainer.add(cardContainer);
        this.cardContainers.push(cardContainer);
    }

    /**
     * 绘制卡片柔和外发光
     * @private
     */
    _drawCardGlow(graphics, width, height, color, baseAlpha) {
        const radius = 25; // 发光扩散半径
        const layers = 10;
        const halfW = width / 2;
        const halfH = height / 2;
        
        for (let i = layers; i > 0; i--) {
            const progress = i / layers;
            const expand = radius * progress;
            
            // 使用指数衰减使外层更柔和
            const layerAlpha = baseAlpha * Math.pow(1 - progress, 0.5) * 0.8;
            
            if (layerAlpha < 0.01) continue;
            
            graphics.fillStyle(color, layerAlpha);
            graphics.fillRoundedRect(
                -halfW - expand,
                -halfH - expand,
                width + expand * 2,
                height + expand * 2,
                12
            );
        }
    }

    /**
     * 创建悬停粒子效果
     * @private
     */
    _createHoverParticles(cardContainer, width, height) {
        this._clearParticles();
        
        const scene = this.scene;
        const TC = UITheme.TALENT_CARD;
        
        // 获取卡片在场景中的位置
        const worldX = GameConfig.CANVAS_WIDTH / 2 + cardContainer.x;
        const worldY = GameConfig.CANVAS_HEIGHT / 2 + cardContainer.y;
        
        // 创建粒子发射器 (金色光点环绕卡片边缘)
        const particles = scene.add.particles(worldX, worldY, 'proj_fire', {
            speed: { min: 30, max: 60 },
            scale: { start: 0.5, end: 0 }, // 变大 (0.3 -> 0.5)
            alpha: { start: 1, end: 0 },   // 变亮 (0.8 -> 1)
            lifespan: 1000,                // 存在时间稍长
            frequency: 40,                 // 发射更密集 (50 -> 40ms)
            tint: 0xFFD700,
            blendMode: 'ADD',
            emitZone: {
                type: 'edge',
                source: new Phaser.Geom.Rectangle(
                    -width * TC.HOVER_SCALE / 2 - 5,
                    -height * TC.HOVER_SCALE / 2 - 5,
                    width * TC.HOVER_SCALE + 10,
                    height * TC.HOVER_SCALE + 10
                ),
                quantity: 32,
                yoyo: false
            }
        });
        
        particles.setDepth(UITheme.DEPTH.PANEL_CONTENT + 1);
        particles.setScrollFactor(0);
        this.particleEmitters.push(particles);
    }

    /**
     * 清理粒子
     * @private
     */
    _clearParticles() {
        this.particleEmitters.forEach(emitter => {
            if (emitter && emitter.destroy) {
                emitter.destroy();
            }
        });
        this.particleEmitters = [];
    }

    /**
     * 播放选中动画
     * @private
     */
    _playSelectAnimation(selectedIndex, callback) {
        const scene = this.scene;
        const TC = UITheme.TALENT_CARD;
        
        // 停止所有动画和粒子
        this.breatheTweens.forEach(tween => {
            if (tween && tween.stop) tween.stop();
        });
        this._clearParticles();

        let completedAnimations = 0;
        const totalAnimations = this.cardContainers.length;

        const checkComplete = () => {
            completedAnimations++;
            if (completedAnimations >= totalAnimations) {
                scene.time.delayedCall(300, callback);
            }
        };

        this.cardContainers.forEach((cardContainer, index) => {
            const cardImage = cardContainer.getData('cardImage');
            scene.tweens.killTweensOf(cardContainer);

            if (index === selectedIndex) {
                // 选中爆发光效
                const glowGraphics = cardContainer.getData('glowGraphics');
                glowGraphics.setAlpha(1);
                
                scene.tweens.add({
                    targets: cardContainer,
                    x: 0,
                    scaleX: TC.SELECTED_SCALE,
                    scaleY: TC.SELECTED_SCALE,
                    duration: 400,
                    ease: 'Back.out',
                    onComplete: () => {
                        // 卡片闪烁白光
                        let flashCount = 0;
                        const flashInterval = scene.time.addEvent({
                            delay: 80,
                            callback: () => {
                                flashCount++;
                                if (flashCount % 2 === 1) {
                                    cardImage.setTint(0xFFFFFF);
                                    glowGraphics.setAlpha(0.2); // 闪烁时发光层变暗
                                } else {
                                    cardImage.clearTint();
                                    glowGraphics.setAlpha(1); // 恢复发光层
                                }
                                if (flashCount >= 6) {
                                    flashInterval.remove();
                                    cardImage.clearTint();
                                    checkComplete();
                                }
                            },
                            repeat: 5
                        });
                    }
                });
            } else {
                // 未选中卡片：飞出
                const flyDirection = index < selectedIndex ? -1 : 1;
                const flyTargetX = flyDirection * (GameConfig.CANVAS_WIDTH / 2 + TC.WIDTH);
                
                scene.tweens.add({
                    targets: cardContainer,
                    x: flyTargetX,
                    alpha: 0,
                    duration: 300,
                    ease: 'Cubic.easeIn',
                    onComplete: checkComplete
                });
            }
        });
    }

    /**
     * 清理卡片
     * @private
     */
    _clearCards() {
        this.breatheTweens.forEach(tween => {
            if (tween && tween.stop) tween.stop();
        });
        this.breatheTweens = [];

        this._clearParticles();

        this.cardContainers.forEach(container => {
            if (container && container.destroy) container.destroy();
        });
        this.cardContainers = [];
    }

    /**
     * 销毁
     * @override
     */
    destroy() {
        this._clearCards();
        if (this.overlay) {
            this.overlay.destroy();
            this.overlay = null;
        }
        if (this.overlayHitArea) {
            this.overlayHitArea.destroy();
            this.overlayHitArea = null;
        }
        if (this.container) {
            this.container.destroy();
            this.container = null;
        }
    }
}
