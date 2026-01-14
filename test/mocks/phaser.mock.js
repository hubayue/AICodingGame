/**
 * Phaser Mock for Testing
 * Provides minimal mock implementations of Phaser classes needed for testing
 */

// Mock GameObject
class MockGameObject {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
    this.alpha = 1;
    this.visible = true;
    this.active = true;
    this.body = null;
  }
  
  destroy() {
    this.active = false;
  }
  
  setPosition(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }
  
  setRotation(angle) {
    this.rotation = angle;
    return this;
  }
}

// Mock Physics Body
class MockBody {
  constructor() {
    this.velocity = { x: 0, y: 0 };
    this.x = 0;
    this.y = 0;
  }
  
  setVelocity(x, y) {
    this.velocity.x = x;
    this.velocity.y = y;
  }
  
  setCollideWorldBounds(value) {
    this.collideWorldBounds = value;
  }
  
  setCircle(radius) {
    this.radius = radius;
  }
}

// Mock Scene
class MockScene {
  constructor() {
    this.add = {
      circle: (x, y, radius, color) => {
        const obj = new MockGameObject(x, y);
        obj.radius = radius;
        obj.fillColor = color;
        return obj;
      },
      triangle: (x, y, x1, y1, x2, y2, x3, y3, color) => {
        const obj = new MockGameObject(x, y);
        obj.fillColor = color;
        return obj;
      }
    };
    
    this.physics = {
      world: {
        bounds: {
          x: 0,
          y: 0,
          width: 800,
          height: 600
        }
      },
      add: {
        existing: (obj) => {
          obj.body = new MockBody();
          obj.body.x = obj.x;
          obj.body.y = obj.y;
          return obj;
        }
      }
    };
    
    this.tweens = {
      add: (config) => {
        // Mock tween - immediately execute onComplete callback
        if (config.onComplete) {
          config.onComplete();
        }
      }
    };
  }
}

// Mock Phaser namespace
const Phaser = {
  Math: {
    Angle: {
      Between: (x1, y1, x2, y2) => {
        return Math.atan2(y2 - y1, x2 - x1);
      }
    },
    Between: (min, max) => {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }
  },
  Scene: MockScene
};

export default Phaser;
export { MockScene, MockGameObject, MockBody };
