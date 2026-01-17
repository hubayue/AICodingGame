/**
 * 经验球实体类
 */
export class ExpOrb {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {number} value 经验值
     */
    constructor(scene, x, y, value = 10) {
        this.scene = scene;
        this.value = value;
        this.isCollected = false;
        
        // 视觉表现：小发光圆点
        this.sprite = scene.add.circle(x, y, 4, 0x00FF00); // 绿色
        
        // 启用物理
        scene.physics.add.existing(this.sprite);
        
        // 经验球不需要碰撞反弹，只需要重叠检测
        this.sprite.body.setCircle(4);
        
        // 确保深度正确 (防止被怪物尸体遮挡)
        this.sprite.setDepth(y + 10);
        
        // 简单的呼吸动画效果 (Tween)
        this.tween = scene.tweens.add({
            targets: this.sprite,
            scale: 1.2,
            alpha: 0.8,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    /**
     * 磁吸效果更新
     * @param {number} playerX 
     * @param {number} playerY 
     * @param {number} magnetRange 磁吸范围
     * @param {number} speed 飞行速度
     */
    update(playerX, playerY, magnetRange = 100, speed = 400) {
        if (this.isCollected) return;

        const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, playerX, playerY);

        if (dist < magnetRange) {
            // 飞向玩家
            const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, playerX, playerY);
            const velocityX = Math.cos(angle) * speed;
            const velocityY = Math.sin(angle) * speed;
            
            this.sprite.body.setVelocity(velocityX, velocityY);
        } else {
            // 停止移动 (摩擦力效果)
            this.sprite.body.setVelocity(0, 0);
        }
    }

    collect() {
        if (this.isCollected) return; // Prevent double collection
        this.isCollected = true;
        if (this.tween) this.tween.stop();
        if (this.sprite) this.sprite.destroy();
    }
}
