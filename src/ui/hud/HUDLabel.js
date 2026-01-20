/**
 * HUDComponent - A single HUD text element (health, kills, time, level).
 * 
 * Lightweight component for displaying real-time game stats.
 */

import { UIComponent } from '../core/UIComponent.js';
import { UITheme } from '../core/UITheme.js';

export class HUDLabel extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} config
     * @param {string} [config.prefix=''] - Label prefix (e.g., '生命: ').
     * @param {string} [config.initialValue=''] - Initial value.
     * @param {'left'|'center'|'right'} [config.align='left'] - Text alignment.
     */
    constructor(scene, x, y, config = {}) {
        super(scene, x, y, {
            depth: UITheme.DEPTH.HUD,
            ...config
        });
    }

    build() {
        const { prefix = '', initialValue = '', align = 'left' } = this.config;

        this.prefix = prefix;

        // Determine origin based on alignment
        let originX = 0;
        if (align === 'center') originX = 0.5;
        if (align === 'right') originX = 1;

        // Create the text element
        this.text = this.scene.add.text(0, 0, `${prefix}${initialValue}`, {
            ...UITheme.FONTS.HUD,
            fill: UITheme.COLORS.TEXT_LIGHT,
            stroke: UITheme.STROKE.COLOR,
            strokeThickness: UITheme.STROKE.WIDTH
        });
        this.text.setOrigin(originX, 0);

        this.container.add(this.text);

        // Fixed to camera
        this.container.setScrollFactor(0);
    }

    /**
     * Update the displayed value.
     * @param {string|number} value 
     */
    setValue(value) {
        this.text.setText(`${this.prefix}${value}`);
    }

    /**
     * Set the text color.
     * @param {string} color - Hex color string.
     */
    setColor(color) {
        this.text.setFill(color);
    }
}
