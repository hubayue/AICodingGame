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
        this.load.image('ui_cat', 'assets/images/ui_cat.png'); // 新增 Cat 图片
        this.load.spritesheet('player_anim', 'assets/images/player_anim.png', {
            frameWidth: 80,
            frameHeight: 64
        });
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
        // 间距加大
        const btnSpacing = 300; 

        // 获取境界数据
        const currentRealm = realmManager.getCurrentRealm();
        const nextRealm = realmManager.getNextRealm();

        // 淬体破境按钮 (左) - 图片已包含文字
        if (nextRealm) {
            const canBreak = realmManager.spiritStones >= nextRealm.cost;
            // 修复 Tint 问题：之前逻辑是 canBreak ? 0xffffff : 0x888888
            // Phaser 的 setTint(0xffffff) 实际上不会清除 tint，clearTint() 才是。
            // 而且如果原图本身颜色正常，0xffffff 混合也是正常的。
            // 看起来蒙了一层 Mask 可能是因为 tint 导致的变暗。
            // 逻辑修改：只有不能突破时才变灰，能突破时清除 tint。
            
            // 使用 Image 作为按钮，不需要再添加 Text
            const btnBreak = this.add.image(this.scale.width / 2 - btnSpacing / 2, btnY, 'ui_button_break');
            btnBreak.setInteractive({ useHandCursor: true });
            btnBreak.setScale(1.2);
            
            if (!canBreak) {
                btnBreak.setTint(0x888888); // 变灰
            } else {
                btnBreak.clearTint(); // 确保正常颜色
            }
            
            btnBreak.on('pointerdown', () => {
                const result = realmManager.attemptBreakthrough();
                if (result.success) {
                    this.scene.restart();
                } else {
                    alert(result.message);
                }
            });
            
            // 简单的悬停效果 (保持 tint 状态)
            btnBreak.on('pointerover', () => {
                btnBreak.setScale(1.3);
                if (!canBreak) btnBreak.setTint(0xaaaaaa); // 悬停稍微亮一点
                else btnBreak.setTint(0xdddddd); // 正常按钮悬停变亮? 或者不变
            });
            
            btnBreak.on('pointerout', () => {
                btnBreak.setScale(1.2);
                if (!canBreak) btnBreak.setTint(0x888888);
                else btnBreak.clearTint();
            });
            
        } else {
            // 已满级
             this.add.text(this.scale.width / 2 - btnSpacing / 2, btnY, '已臻化境', {
                fontSize: '32px', color: '#ffd700', stroke: '#000000', strokeThickness: 4
            }).setOrigin(0.5);
        }

        // 开始历练按钮 (右) - 图片已包含文字
        const btnStart = this.add.image(this.scale.width / 2 + btnSpacing / 2, btnY, 'ui_button_start');
        btnStart.setInteractive({ useHandCursor: true });
        btnStart.setScale(1.2);
        
        btnStart.on('pointerdown', () => {
            this.scene.start('GameScene');
        });
        
        btnStart.on('pointerover', () => {
            btnStart.setScale(1.3);
            btnStart.setTint(0xdddddd); // 悬停变色反馈
        });
        
        btnStart.on('pointerout', () => {
            btnStart.setScale(1.2);
            btnStart.clearTint();
        });

        // 隐藏境界和灵石文本 (需求：不需要在主页展示)
        // this.add.text(...) 
        // this.stonesText = ...
    }

    // 移除了 createImageButton 方法，因为现在直接用 Image 即可

}