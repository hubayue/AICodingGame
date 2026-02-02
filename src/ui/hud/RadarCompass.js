/**
 * RadarCompass - 雷达指示器组件
 * 
 * 位于界面左上角，显示玩家相对于目标的方位和距离。
 * 包含：
 * 1. 玩家中心点 (白点)
 * 2. 指向目标的箭头 (红色，旋转)
 * 3. 距离文本
 */
export class RadarCompass extends Phaser.GameObjects.Container {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 此组件在屏幕上的X坐标
     * @param {number} y 此组件在屏幕上的Y坐标
     */
    constructor(scene, x, y) {
        super(scene, x, y);
        this.scene = scene;
        this.target = null; // {x, y}
        this.player = null; // 玩家引用

        this._createUI();
        this.setVisible(false); // 默认隐藏
        
        // 关键修复：HUD 必须固定在屏幕上，不随摄像机移动
        this.setScrollFactor(0);
        // 确保显示在最上层
        this.setDepth(2000);

        scene.add.existing(this);
    }

    _createUI() {
        // 1. 背景底板 (半透明黑色圆形，增强对比度)
        this.bg = this.scene.add.graphics();
        this.bg.fillStyle(0x000000, 0.4);
        this.bg.fillCircle(0, 0, 40);
        this.add(this.bg);

        // 2. 玩家点 (中心白点)
        this.playerDot = this.scene.add.graphics();
        this.playerDot.fillStyle(0xFFFFFF, 1.0);
        this.playerDot.fillCircle(0, 0, 4);
        this.add(this.playerDot);

        // 3. 指针 (红色箭头)
        // 使用 Graphics 绘制一个简单的三角形箭头
        this.pointer = this.scene.add.graphics();
        this.pointer.fillStyle(0xFF0000, 1.0);
        // 箭头形状：底边长10，高15，中心点在(0,0)以便旋转
        // 绘制时向右指向 (0度)，这样 rotation = 0 就是向右
        const triangle = new Phaser.Geom.Triangle(15, 0, -5, -6, -5, 6);
        this.pointer.fillTriangleShape(triangle);
        // 将指针稍微移出中心一点，看起来像围绕着玩家转
        this.pointer.x = 20; 
        
        // 创建一个容器来承载指针，用于旋转
        this.pointerContainer = this.scene.add.container(0, 0);
        this.pointerContainer.add(this.pointer);
        this.add(this.pointerContainer);

        // 4. 距离文本
        this.distanceText = this.scene.add.text(0, 50, '距离: 0m', {
            fontSize: '16px',
            fontFamily: '"Outfit", sans-serif',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        this.add(this.distanceText);
    }

    /**
     * 设置追踪目标
     * @param {number} x 目标世界坐标X
     * @param {number} y 目标世界坐标Y
     * @param {Player} player 玩家对象引用
     */
    setTarget(x, y, player) {
        this.target = { x, y };
        this.player = player;
        this.setVisible(true);
    }

    /**
     * 停止追踪并隐藏
     */
    clearTarget() {
        this.target = null;
        this.setVisible(false);
    }

    /**
     * 每帧更新
     */
    update() {
        if (!this.visible || !this.target || !this.player) return;

        const px = this.player.physicsContainer.x;
        const py = this.player.physicsContainer.y;

        // 1. 计算角度 (从玩家指向目标)
        const angle = Phaser.Math.Angle.Between(px, py, this.target.x, this.target.y);
        
        // 旋转指针容器
        this.pointerContainer.rotation = angle;
        
        // 保持距离文本不旋转 (虽然它不在 pointerContainer 里，但以防万一后续改动)
        // this.distanceText.rotation = 0; 

        // 2. 计算距离 (像素)
        const distPixels = Phaser.Math.Distance.Between(px, py, this.target.x, this.target.y);
        
        // 3. 转换为米 (假设 50px = 1米，或者直接显示像素/10)
        // 游戏通常比例：一米大概是身高的位置。Player半径16，高32。
        // 设 32px = 1米。
        const distMeters = Math.floor(distPixels / 32);

        this.distanceText.setText(`距离目标: ${distMeters} m`);
    }
}
