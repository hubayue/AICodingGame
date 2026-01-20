/**
 * Panel - Base class for modal/overlay UI screens.
 * 
 * Extends UIComponent with modal-specific features:
 * - Full-screen overlay backdrop
 * - Centered content container
 * - Show/hide with animation
 * - Pause game while visible (optional)
 * 
 * Subclasses should override `buildContent()` to add their specific UI.
 */

import { UIComponent } from './UIComponent.js';
import { UITheme } from './UITheme.js';
import { UIFactory } from './UIFactory.js';
import { GameConfig } from '../../config.js';

export class Panel extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {object} [config={}]
     * @param {number} [config.width] - Panel width.
     * @param {number} [config.height] - Panel height.
     * @param {boolean} [config.pauseGame=true] - Pause game while panel is open?
     * @param {boolean} [config.closeOnOverlayClick=false] - Close when clicking overlay?
     */
    constructor(scene, config = {}) {
        // Extract dimensions BEFORE calling super because build() needs them
        const panelWidth = config.width || 600;
        const panelHeight = config.height || 400;
        
        // Store in config so they can be retrieved in build()
        // This is a workaround for the super() -> build() call order issue
        config._panelWidth = panelWidth;
        config._panelHeight = panelHeight;

        // Panels are always centered
        const x = GameConfig.CANVAS_WIDTH / 2;
        const y = GameConfig.CANVAS_HEIGHT / 2;

        super(scene, x, y, {
            ...config,
            depth: UITheme.DEPTH.PANEL_CONTENT
        });

        // Re-assign for external access (already used in build via config)
        this.panelWidth = panelWidth;
        this.panelHeight = panelHeight;
        this.pauseGame = config.pauseGame !== false;
        this.closeOnOverlayClick = config.closeOnOverlayClick || false;
    }

    /**
     * Build the panel structure.
     * Subclasses should NOT override this. Override `buildContent()` instead.
     */
    build() {
        // Get dimensions from config (set before super() call)
        const panelWidth = this.config._panelWidth;
        const panelHeight = this.config._panelHeight;
        
        // Store on this for use in buildContent() and elsewhere
        this.panelWidth = panelWidth;
        this.panelHeight = panelHeight;

        // 1. Create overlay (outside the main container for proper depth)
        this.overlay = UIFactory.createOverlay(
            this.scene,
            GameConfig.CANVAS_WIDTH,
            GameConfig.CANVAS_HEIGHT
        );
        this.overlay.setDepth(UITheme.DEPTH.PANEL_OVERLAY);
        this.overlay.setScrollFactor(0);

        if (this.config.closeOnOverlayClick) {
            this.overlay.on('pointerdown', () => this.hide());
        }

        // 2. Create panel background
        this.panelBg = UIFactory.createPanel(
            this.scene,
            0, 0,
            panelWidth,
            panelHeight
        );
        this.container.add(this.panelBg);

        // 3. Create a sub-container for content (for easier layout)
        this.contentContainer = this.scene.add.container(0, 0);
        this.container.add(this.contentContainer);

        // Ensure panel is fixed to camera
        this.container.setScrollFactor(0);

        // 4. Call subclass content builder
        this.buildContent();

        // 5. Initially hidden
        this.container.setVisible(false);
        this.overlay.setVisible(false);
        this.isVisible = false;
    }

    /**
     * Abstract method - Subclasses MUST implement this.
     * Add panel-specific content to `this.contentContainer`.
     * @abstract
     */
    buildContent() {
        // Default: empty. Subclasses override this.
    }

    /**
     * Show the panel with animation.
     * @override
     */
    show(animate = true) {
        if (this.isVisible) return;
        this.isVisible = true;

        // Show overlay
        this.overlay.setVisible(true);
        this.overlay.setAlpha(0);

        // Show container
        this.container.setVisible(true);
        this.container.setAlpha(0);
        this.container.setScale(0.8);

        if (animate) {
            // Overlay fade in
            this.scene.tweens.add({
                targets: this.overlay,
                alpha: UITheme.COLORS.OVERLAY_ALPHA,
                duration: UITheme.ANIMATION.FADE_DURATION,
                ease: UITheme.ANIMATION.EASE_OUT
            });

            // Panel zoom in
            this.scene.tweens.add({
                targets: this.container,
                alpha: 1,
                scaleX: 1,
                scaleY: 1,
                duration: UITheme.ANIMATION.BOUNCE_DURATION,
                ease: UITheme.ANIMATION.EASE_BOUNCE
            });
        } else {
            this.overlay.setAlpha(UITheme.COLORS.OVERLAY_ALPHA);
            this.container.setAlpha(1);
            this.container.setScale(1);
        }

        // Pause game if configured
        if (this.pauseGame && this.scene.physics) {
            this.scene.physics.pause();
        }
    }

    /**
     * Hide the panel with animation.
     * @override
     */
    hide(animate = true) {
        if (!this.isVisible) return;
        this.isVisible = false;

        if (animate) {
            // Overlay fade out
            this.scene.tweens.add({
                targets: this.overlay,
                alpha: 0,
                duration: UITheme.ANIMATION.FADE_DURATION,
                ease: UITheme.ANIMATION.EASE_IN,
                onComplete: () => {
                    this.overlay.setVisible(false);
                }
            });

            // Panel zoom out
            this.scene.tweens.add({
                targets: this.container,
                alpha: 0,
                scaleX: 0.8,
                scaleY: 0.8,
                duration: UITheme.ANIMATION.FADE_DURATION,
                ease: UITheme.ANIMATION.EASE_IN,
                onComplete: () => {
                    this.container.setVisible(false);
                }
            });
        } else {
            this.overlay.setVisible(false);
            this.container.setVisible(false);
        }

        // Resume game if configured
        if (this.pauseGame && this.scene.physics) {
            this.scene.physics.resume();
        }
    }

    /**
     * Destroy the panel and overlay.
     * @override
     */
    destroy() {
        if (this.overlay) {
            this.overlay.destroy();
            this.overlay = null;
        }
        super.destroy();
    }
}
