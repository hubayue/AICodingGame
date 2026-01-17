import { ExpOrb } from '../entities/ExpOrb.js';
import { SpiritStone } from '../entities/SpiritStone.js';

export class DropManager {
    constructor(scene) {
        this.scene = scene;
        this.drops = []; // Stores all active drops (Orbs, Stones)
    }

    spawnExpOrb(x, y, value) {
        console.log(`[DropManager] Spawning ExpOrb at (${x}, ${y})`);
        const orb = new ExpOrb(this.scene, x, y, value);
        this.drops.push(orb);
        return orb;
    }

    spawnSpiritStone(x, y, value) {
        console.log(`[DropManager] Spawning SpiritStone at (${x}, ${y})`);
        const stone = new SpiritStone(this.scene, x, y, value);
        this.drops.push(stone);
        return stone;
    }

    update(playerX, playerY) {
        // Update all drops (check magnet)
        for (let i = this.drops.length - 1; i >= 0; i--) {
            const drop = this.drops[i];
            
            // Clean up collected/destroyed drops
            if (drop.isCollected) {
                this.drops.splice(i, 1);
                continue;
            }

            // Magnet logic
            // Default magnet range 200 (increased from 150), speed 600
            drop.update(playerX, playerY, 200, 600);
        }
    }

    getDrops() {
        return this.drops;
    }
}
