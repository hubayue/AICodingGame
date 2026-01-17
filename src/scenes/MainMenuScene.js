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
                    // 播放成功特效或弹窗
                    this.showBreakthroughSuccess(result.message);
                    // 延迟重启场景以显示更新后的状态 (延长到 4000ms)
                    this.time.delayedCall(3000, () => {
                        this.scene.restart();
                    });
                } else {
                    // 显示失败/不足提示
                    this.showToast(result.message, '#ff4444');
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