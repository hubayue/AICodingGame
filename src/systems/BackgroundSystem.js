export class BackgroundSystem {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene) {
    this.scene = scene;
    
    // Create a procedural grid texture if it doesn't exist
    // if (!scene.textures.exists('background')) {
    //     this.createGridTexture();
    // }

    // Create the TileSprite
    // It covers the entire viewport and stays fixed relative to the camera
    this.tileSprite = scene.add.tileSprite(
      0, 
      0, 
      scene.scale.width, 
      scene.scale.height, 
      'background'
    )
    .setOrigin(0, 0)
    .setScrollFactor(0)
    .setDepth(-2000000); // Ensure it's behind everything
    
    // 缩放背景纹理：0.5 表示缩小一半，使纹理看起来更密集
    // 可以根据实际图片大小调整，比如图片是 1024x1024 但想显示为 512x512 的密度
    this.tileSprite.setTileScale(0.25, 0.25);
    
    // 如果图片加载成功，打印尺寸
    if (scene.textures.exists('background')) {
        const tex = scene.textures.get('background');
        console.log(`[BackgroundSystem] Background texture size: ${tex.source[0].width}x${tex.source[0].height}`);
    } else {
        console.warn('[BackgroundSystem] Background texture not found!');
    }
  }

  // createGridTexture() {
  //     const graphics = this.scene.make.graphics({ x: 0, y: 0, add: false });
  //     ...
  //     graphics.generateTexture('background', 512, 512);
  // }

  update() {
    // Update tile position based on camera scroll to simulate movement
    this.tileSprite.tilePositionX = this.scene.cameras.main.scrollX;
    this.tileSprite.tilePositionY = this.scene.cameras.main.scrollY;
  }
}
