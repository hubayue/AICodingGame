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
