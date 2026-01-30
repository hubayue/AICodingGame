/**
 * BossSpawnPoint - Boss召唤点实体
 * 
 * 这是一个静态的触发器实体，用于 Wave 10 的寻找阶段。
 * 玩家到达此位置触发 Boss 战。
 */
export class BossSpawnPoint extends Phaser.GameObjects.Container {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     */
    constructor(scene, x, y) {
        super(scene, x, y);
        this.scene = scene;
        
        // 1. 物理组件 (用于检测重叠)
        // 启用物理系统
        this.scene.physics.add.existing(this, true); // true = 静态物体
        // 设置感应半径 (100px)
        this.body.setCircle(100);
        this.body.setOffset(-100, -100); // 调整圆心偏移以匹配 Container 中心

        // 2. 视觉组件
        this._createVisuals();

        // 添加到场景
        this.scene.add.existing(this);
        this.setDepth(5); // 地面之上，玩家之下
    }

    _createVisuals() {
        // --- 地面法阵 ---
        
        // 外圈 (旋转)
        this.outerRing = this.scene.add.graphics();
        this.outerRing.lineStyle(4, 0xFF0000, 0.7);
        this.outerRing.strokeCircle(0, 0, 80);
        this.outerRing.strokeRect(-60, -60, 120, 120); // 内嵌矩形增加复杂度
        this.add(this.outerRing);

        // 内圈 (脉冲)
        this.innerCore = this.scene.add.graphics();
        this.innerCore.fillStyle(0x800000, 0.8);
        this.innerCore.fillCircle(0, 0, 30);
        this.add(this.innerCore);

        // 光柱 (半透明逐渐变淡，模拟光柱)
        this.beam = this.scene.add.graphics();
        this.beam.fillStyle(0xFF0000, 0.2);
        this.beam.fillRect(-10, -50, 20, 100); // 简易光柱
        this.add(this.beam); // 光柱好像在顶视视角不太好表现，暂时保留做个中心标记

        // --- 动画 ---
        
        // 1. 外圈旋转
        this.scene.tweens.add({
            targets: this.outerRing,
            angle: 360,
            duration: 3000,
            repeat: -1,
            ease: 'Linear'
        });

        // 2. 内核脉冲
        this.scene.tweens.add({
            targets: this.innerCore,
            scale: { from: 0.8, to: 1.2 },
            alpha: { from: 0.5, to: 1.0 },
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * 触发时的特效
     */
    trigger() {
        // 播放一个爆发特效
        const burst = this.scene.add.circle(this.x, this.y, 10, 0xFF0000, 1);
        this.scene.tweens.add({
            targets: burst,
            scale: 20,
            alpha: 0,
            duration: 500,
            onComplete: () => burst.destroy()
        });

        // 销毁自身
        this.destroy();
    }
}
