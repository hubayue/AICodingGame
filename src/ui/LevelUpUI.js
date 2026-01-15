import { GameConfig } from '../config.js';

export class LevelUpUI {
    /**
     * @param {Phaser.Scene} scene 
     */
    constructor(scene) {
        this.scene = scene;
        this.container = null;
        this.isVisible = false;
    }

    /**
     * 显示升级界面
     * @param {Array} options 技能选项数组
     * @param {Function} onSelect 选择回调 (skillId) => void
     */
    show(options, onSelect) {
        if (this.isVisible) return;
        this.isVisible = true;

        const width = GameConfig.CANVAS_WIDTH;
        const height = GameConfig.CANVAS_HEIGHT;

        // 1. 半透明背景遮罩
        const overlay = this.scene.add.rectangle(width/2, height/2, width, height, 0x000000, 0.8)
            .setScrollFactor(0)
            .setInteractive(); // 阻挡点击

        // 2. 标题
        const title = this.scene.add.text(width/2, 100, "LEVEL UP!", {
            fontSize: '48px',
            fill: '#FFD700',
            fontStyle: 'bold',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0);

        const subTitle = this.scene.add.text(width/2, 160, "Choose a reward", {
            fontSize: '24px',
            fill: '#FFF'
        }).setOrigin(0.5).setScrollFactor(0);

        this.elements = [overlay, title, subTitle];

        // 3. 生成选项卡片
        const startY = 250;
        const gapY = 120;

        options.forEach((opt, index) => {
            const y = startY + index * gapY;
            
            // 卡片背景
            const cardBg = this.scene.add.rectangle(width/2, y, 400, 100, 0x333333)
                .setScrollFactor(0)
                .setInteractive({ useHandCursor: true });
            
            // 边框颜色 (根据技能属性颜色)
            cardBg.setStrokeStyle(4, opt.color || 0xFFFFFF);

            // 技能名称
            const nameText = this.scene.add.text(width/2 - 180, y - 25, opt.name, {
                fontSize: '24px',
                fill: '#FFF',
                fontStyle: 'bold'
            }).setOrigin(0, 0.5).setScrollFactor(0);

            // 描述
            const descText = this.scene.add.text(width/2 - 180, y + 15, opt.description, {
                fontSize: '16px',
                fill: '#CCC'
            }).setOrigin(0, 0.5).setScrollFactor(0);

            // 交互逻辑
            cardBg.on('pointerover', () => cardBg.setFillStyle(0x555555));
            cardBg.on('pointerout', () => cardBg.setFillStyle(0x333333));
            cardBg.on('pointerdown', () => {
                this.hide();
                onSelect(opt.id);
            });

            this.elements.push(cardBg, nameText, descText);
        });
        
        // 确保 UI 在最上层
        this.elements.forEach(el => el.setDepth(3000));
    }

    hide() {
        if (!this.isVisible) return;
        this.isVisible = false;
        
        this.elements.forEach(el => el.destroy());
        this.elements = [];
    }
}
