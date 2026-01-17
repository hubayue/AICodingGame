/**
 * 灵石实体类 (Spirit Stone)
 * 稀有掉落物，用于局外境界提升
 */
export class SpiritStone {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {number} value 灵石数量
     */
    constructor(scene, x, y, value = 1) {
        this.scene = scene;
        this.value = value;
        this.isCollected = false;
        
        // 视觉表现：金色菱形 (使用 Graphics 绘制，后续可替换为 Sprite)
        // 为了区分经验球，使用菱形或方形
        this.sprite = scene.add.rectangle(x, y, 10, 10, 0xFFD700); // 金色
        
        // 旋转动画，让它看起来像个宝石
        this.scene.tweens.add({
            targets: this.sprite,
            angle: 360,
            duration: 2000,
            repeat: -1,
            ease: 'Linear'
        });

        // 启用物理
        scene.physics.add.existing(this.sprite);
        this.sprite.body.setCircle(8); // 设置碰撞半径
        
        // 确保深度正确 (防止被怪物尸体遮挡)
        this.sprite.setDepth(y + 10);
    }

    /**
     * 磁吸效果更新 (灵石的磁吸范围可以稍小一点，或者一样)
     */
    update(playerX, playerY, magnetRange = 100, speed = 500) {
        if (this.isCollected) return;

        const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, playerX, playerY);

        if (dist < magnetRange) {
            // 飞向玩家 (速度比经验球快一点，增加获得感)
            const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, playerX, playerY);
            this.sprite.body.setVelocity(
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            );
        } else {
            this.sprite.body.setVelocity(0, 0);
        }
    }

    collect() {
        if (this.isCollected) return;
        this.isCollected = true;
        if (this.sprite) this.sprite.destroy();
    }
}