/**
 * UIComponent - Abstract Base Class for all UI elements.
 * 
 * All UI elements should extend this class to ensure consistent behavior.
 * 
 * @abstract
 */

import { UITheme } from './UITheme.js';

export class UIComponent {
    /**
     * @param {Phaser.Scene} scene - The Phaser scene this component belongs to.
     * @param {number} x - X position.
     * @param {number} y - Y position.
     * @param {object} [config={}] - Optional configuration.
     */
    constructor(scene, x, y, config = {}) {
        if (new.target === UIComponent) {
            throw new Error('UIComponent is abstract and cannot be instantiated directly.');
        }

        this.scene = scene;
        this.x = x;
        this.y = y;
        this.config = config;

        // Create a container to hold all child elements.
        // This makes it easy to move, hide, or destroy the entire component.
        this.container = scene.add.container(x, y);
        this.container.setDepth(config.depth || UITheme.DEPTH.HUD);

        // Track visibility state.
        this.isVisible = true;

        // Call the abstract build method (implemented by subclasses).
        this.build();
    }

    /**
     * Abstract method - Subclasses MUST implement this.
     * Build the visual elements of the component here.
     * @abstract
     */
    build() {
        throw new Error('Subclasses must implement the build() method.');
    }

    /**
     * Show the component with an optional animation.
     * @param {boolean} [animate=true] - Whether to animate the show.
     */
    show(animate = true) {
        if (this.isVisible) return;
        this.isVisible = true;
        this.container.setVisible(true);

        if (animate) {
            this.container.setAlpha(0);
            this.scene.tweens.add({
                targets: this.container,
                alpha: 1,
                duration: UITheme.ANIMATION.FADE_DURATION,
                ease: 'Sine.easeOut'
            });
        } else {
            this.container.setAlpha(1);
        }
    }

    /**
     * Hide the component with an optional animation.
     * @param {boolean} [animate=true] - Whether to animate the hide.
     */
    hide(animate = true) {
        if (!this.isVisible) return;
        this.isVisible = false;

        if (animate) {
            this.scene.tweens.add({
                targets: this.container,
                alpha: 0,
                duration: UITheme.ANIMATION.FADE_DURATION,
                ease: 'Sine.easeIn',
                onComplete: () => {
                    this.container.setVisible(false);
                }
            });
        } else {
            this.container.setAlpha(0);
            this.container.setVisible(false);
        }
    }

    /**
     * Set the position of the component.
     * @param {number} x 
     * @param {number} y 
     */
    setPosition(x, y) {
        this.x = x;
        this.y = y;
        this.container.setPosition(x, y);
    }

    /**
     * Set the depth (z-order) of the component.
     * @param {number} depth 
     */
    setDepth(depth) {
        this.container.setDepth(depth);
    }

    /**
     * Update method - Called every frame if needed.
     * Override in subclasses for dynamic updates.
     * @param {number} [time] - Current time.
     * @param {number} [delta] - Delta time since last frame.
     */
    update(time, delta) {
        // Default: no-op. Override in subclasses.
    }

    /**
     * Destroy the component and all its children.
     * IMPORTANT: Always call this when removing a UI element to prevent memory leaks.
     */
    destroy() {
        if (this.container) {
            this.container.destroy(true); // true = destroy children as well
            this.container = null;
        }
    }
}
