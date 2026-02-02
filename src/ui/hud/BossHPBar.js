/**
 * BossHPBar - 顶置的大血条组件
 */
export class BossHPBar extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x, y);
        this.scene = scene;
        
        // 配置
        this.barWidth = 600;
        this.barHeight = 24;
        
        this._createUI();
        
        this.setScrollFactor(0);
        this.setDepth(2000);
        this.setVisible(false);
        
        scene.add.existing(this);
    }
    
    _createUI() {
        // 1. 背景底框 (装饰性)
        this.bg = this.scene.add.graphics();
        // 黑色底
        this.bg.fillStyle(0x000000, 0.7);
        this.bg.fillRoundedRect(-this.barWidth / 2 - 5, -this.barHeight / 2 - 5, this.barWidth + 10, this.barHeight + 10, 8);
        
        // 2. 血条背景 (深红色)
        this.bg.fillStyle(0x330000, 1);
        this.bg.fillRect(-this.barWidth / 2, -this.barHeight / 2, this.barWidth, this.barHeight);
        
        this.add(this.bg);
        
        // 3. 血条填充 (亮红色)
        this.fill = this.scene.add.graphics();
        this.add(this.fill);
        
        // 4. 装饰边框
        this.border = this.scene.add.graphics();
        this.border.lineStyle(3, 0xffd700, 1); // 金色边框
        this.border.strokeRoundedRect(-this.barWidth / 2 - 2, -this.barHeight / 2 - 2, this.barWidth + 4, this.barHeight + 4, 4);
        this.add(this.border);
        
        // 5. Boss 名字
        this.bossName = this.scene.add.text(0, -this.barHeight - 15, 'BOSS NAME', {
            fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
            fontSize: '24px',
            fontStyle: 'bold',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);
        this.add(this.bossName);
        
        // 6. 血量百分比文字
        this.hpText = this.scene.add.text(0, 0, '100%', {
            fontFamily: '"Outfit", sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#ffffff'
        }).setOrigin(0.5);
        this.add(this.hpText);
    }
    
    /**
     * 更新血条
     * @param {number} current 
     * @param {number} max 
     * @param {string} name 
     */
    updateHP(current, max, name) {
        const percent = Math.max(0, current / max);
        
        // 更新填充
        this.fill.clear();
        this.fill.fillStyle(0xff0000, 1);
        
        // 血量低于 50% 变橙，低于 25% 变紫（狂暴感）
        if (percent < 0.25) {
            this.fill.fillStyle(0x9400d3, 1);
        } else if (percent < 0.5) {
            this.fill.fillStyle(0xff4500, 1);
        }
        
        this.fill.fillRect(-this.barWidth / 2, -this.barHeight / 2, this.barWidth * percent, this.barHeight);
        
        // 更新文字
        this.hpText.setText(`${Math.ceil(percent * 100)}%`);
        if (name) this.bossName.setText(name);
        
        this.setVisible(true);
    }
}
