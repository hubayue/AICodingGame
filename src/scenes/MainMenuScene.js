import { realmManager } from '../managers/RealmManager.js';
import { GameConfig } from '../config.js';

export class MainMenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenuScene' });
    }

    preload() {
        this.load.image('ui_background', 'assets/images/ui_background.png');
        this.load.image('ui_title', 'assets/images/ui_title.png');
        this.load.image('ui_button_start', 'assets/images/ui_button_start.png');
        this.load.image('ui_button_break', 'assets/images/ui_button_break.png');
        this.load.image('ui_cat', 'assets/images/ui_cat.png');
        this.load.image('sprite_stone', 'assets/images/SpriteStone.png');  // 灵石图标
        // 预加载 Loading 场景背景图，这样 LoadingScene 可以立即显示
        this.load.image('loading_bg', 'assets/images/loading_bg.png');
    }

    create() {
        // 背景
        this.add.image(0, 0, 'ui_background').setOrigin(0, 0).setDisplaySize(this.scale.width, this.scale.height);

        // 标题容器 (图片已包含文字)
        // 放大标题，居中显示
        const titleY = 150;
        const title = this.add.image(this.scale.width / 2, titleY, 'ui_title');
        title.setScale(1.2); 
        
        // 凡喵展示 (放大)
        // 位置在标题下方，按钮上方
        // 16:9 画布高度 720. TitleY ~150. ButtonY ~600. CatY ~380.
        const cat = this.add.image(this.scale.width / 2, 380, 'ui_cat');
        // cat.setScale(1.2); // 之前放大了，现在缩小一点 (恢复原比例或更小)
        cat.setScale(0.8);
        
        // 浮动动画
        this.tweens.add({
            targets: cat,
            y: cat.y - 20,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // 按钮容器位置 (Y=600)
        const btnY = 600;
        // 间距
        const btnSpacing = 300; 

        // === 识海入口按钮 (左) - 使用原有按钮图片 ===
        const btnMentalSea = this.add.image(this.scale.width / 2 - btnSpacing / 2, btnY, 'ui_button_break');
        btnMentalSea.setInteractive({ useHandCursor: true });
        btnMentalSea.setScale(1.2);
        
        btnMentalSea.on('pointerdown', () => {
            this.scene.start('MentalSeaScene');
        });
        
        btnMentalSea.on('pointerover', () => {
            btnMentalSea.setScale(1.3);
            btnMentalSea.setTint(0xdddddd);
        });
        
        btnMentalSea.on('pointerout', () => {
            btnMentalSea.setScale(1.2);
            btnMentalSea.clearTint();
        });

        // === 开始历练按钮 (右) - 图片已包含文字 ===
        const btnStart = this.add.image(this.scale.width / 2 + btnSpacing / 2, btnY, 'ui_button_start');
        btnStart.setInteractive({ useHandCursor: true });
        btnStart.setScale(1.2);
        
        btnStart.on('pointerdown', () => {
            // 使用淡出效果过渡到Loading场景
            this.cameras.main.fadeOut(300, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('LoadingScene');
            });
        });
        
        btnStart.on('pointerover', () => {
            btnStart.setScale(1.3);
            btnStart.setTint(0xdddddd);
        });
        
        btnStart.on('pointerout', () => {
            btnStart.setScale(1.2);
            btnStart.clearTint();
        });

        // === 灵石显示 (右上角) - 使用图标+文字 ===
        const stoneDisplayX = this.scale.width - 130;
        const stoneDisplayY = 50;
        
        // 灵石图标
        const stoneIcon = this.add.image(stoneDisplayX - 55, stoneDisplayY, 'sprite_stone');
        stoneIcon.setScale(0.08);  // 根据图片大小调整缩放
        
        // 灵石文字
        this.add.text(stoneDisplayX - 25, stoneDisplayY, `灵石`, {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '18px',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0, 0.5);
        
        // 灵石数量
        this.stonesText = this.add.text(stoneDisplayX + 25, stoneDisplayY, `${realmManager.spiritStones}`, {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0, 0.5);


        // --- Demo Cheat ---
        // Press 'C' to add 10000 Spirit Stones
        this.input.keyboard.on('keydown-C', () => {
            realmManager.addSpiritStones(10000);
            this.showToast("Cheat Activated: +10,000 Spirit Stones", '#00ff00');
            // Refresh button state immediately
            this.scene.restart();
        });

        // Press 'D' to Clear Save (Delete)
        this.input.keyboard.on('keydown-D', () => {
            if (window.clearSave) {
                this.showToast("Clearing Save Data...", '#ff0000');
                this.time.delayedCall(500, () => {
                    window.clearSave();
                });
            }
        });
    }

    // 移除了 createImageButton 方法，因为现在直接用 Image 即可

    showBreakthroughSuccess(message) {
        // 创建半透明遮罩
        const overlay = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.7)
            .setOrigin(0, 0)
            .setDepth(100);

        // 显示金色大字
        const text = this.add.text(this.scale.width / 2, this.scale.height / 2, message, {
            fontSize: '48px',
            fontFamily: '"Microsoft YaHei", sans-serif',
            color: '#FFD700',
            stroke: '#ffffff',
            strokeThickness: 2,
            align: 'center'
        }).setOrigin(0.5).setDepth(101).setScale(0);

        // 动画效果
        this.tweens.add({
            targets: text,
            scale: 1.5,
            duration: 500,
            ease: 'Back.out',
            onComplete: () => {
                this.tweens.add({
                    targets: text,
                    scale: 1.2,
                    duration: 1000,
                    yoyo: true,
                    repeat: -1
                });
            }
        });
        
        // 粒子特效 (简单的金光)
        // ...
    }

    showToast(message, color = '#ffffff') {
        const text = this.add.text(this.scale.width / 2, this.scale.height - 100, message, {
            fontSize: '24px',
            fontFamily: '"Microsoft YaHei", sans-serif',
            color: color,
            stroke: '#000000',
            strokeThickness: 2,
            backgroundColor: '#00000088',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setDepth(200);

        // 向上漂浮并消失
        this.tweens.add({
            targets: text,
            y: text.y - 50,
            alpha: 0,
            duration: 2000,
            onComplete: () => text.destroy()
        });
    }
}