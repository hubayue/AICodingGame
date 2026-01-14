export class BackgroundSystem {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene) {
    this.scene = scene;
    
    // Create a procedural grid texture if it doesn't exist
    if (!scene.textures.exists('background')) {
        this.createGridTexture();
    }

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
    .setDepth(-100); // Ensure it's behind everything
  }

  createGridTexture() {
      const graphics = this.scene.make.graphics({ x: 0, y: 0, add: false });
      
      // Draw grass color background
      graphics.fillStyle(0x2d5016); // Deep green from config
      graphics.fillRect(0, 0, 512, 512);

      // Draw grid lines
      graphics.lineStyle(2, 0x3d6026, 1.0); // Lighter green
      
      // Vertical lines
      for (let x = 0; x <= 512; x += 64) {
          graphics.moveTo(x, 0);
          graphics.lineTo(x, 512);
      }
      
      // Horizontal lines
      for (let y = 0; y <= 512; y += 64) {
          graphics.moveTo(0, y);
          graphics.lineTo(512, y);
      }
      
      graphics.strokePath();
      
      graphics.generateTexture('background', 512, 512);
  }

  update() {
    // Update tile position based on camera scroll to simulate movement
    this.tileSprite.tilePositionX = this.scene.cameras.main.scrollX;
    this.tileSprite.tilePositionY = this.scene.cameras.main.scrollY;
  }
}
