/**
 * UIFactory - Factory utility for creating common UI elements.
 * 
 * Use this to create standardized buttons, labels, panels, etc.
 * All elements created here automatically use UITheme styles.
 */

import { UITheme } from './UITheme.js';

export const UIFactory = {
    /**
     * Create a styled text label.
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {string} text 
     * @param {'TITLE'|'SUBTITLE'|'BODY'|'BUTTON'|'CAPTION'|'HUD'} [styleKey='BODY']
     * @param {object} [overrides={}] - Optional style overrides.
     * @returns {Phaser.GameObjects.Text}
     */
    createLabel(scene, x, y, text, styleKey = 'BODY', overrides = {}) {
        const style = {
            ...UITheme.getTextStyle(styleKey),
            ...overrides
        };
        const label = scene.add.text(x, y, text, style);
        label.setOrigin(0.5);
        return label;
    },

    /**
     * Create an interactive button with text.
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} config 
     * @param {string} config.text - Button label.
     * @param {Function} config.onClick - Click handler.
     * @param {number} [config.width] - Button width.
     * @param {number} [config.height] - Button height.
     * @param {boolean} [config.disabled=false] - Is the button disabled?
     * @returns {{ container: Phaser.GameObjects.Container, bg: Phaser.GameObjects.Rectangle, label: Phaser.GameObjects.Text }}
     */
    createButton(scene, x, y, config) {
        const {
            text,
            onClick,
            width = UITheme.SIZES.BUTTON_WIDTH,
            height = UITheme.SIZES.BUTTON_HEIGHT,
            disabled = false
        } = config;

        const container = scene.add.container(x, y);

        // Background
        const bgColor = disabled ? UITheme.COLORS.BUTTON_DISABLED_HEX : UITheme.COLORS.BUTTON_NORMAL_HEX;
        const bg = scene.add.rectangle(0, 0, width, height, bgColor);
        bg.setStrokeStyle(2, UITheme.STROKE.COLOR_HEX);

        // Label
        const label = scene.add.text(0, 0, text, UITheme.getTextStyle('BUTTON'));
        label.setOrigin(0.5);

        container.add([bg, label]);

        if (!disabled) {
            bg.setInteractive({ useHandCursor: true });
            // CRITICAL: Set scrollFactor to 0 so input is calculated in screen space, not world space
            bg.setScrollFactor(0);

            bg.on('pointerover', () => {
                bg.setFillStyle(UITheme.COLORS.BUTTON_HOVER_HEX);
                scene.tweens.add({
                    targets: container,
                    scaleX: 1.05,
                    scaleY: 1.05,
                    duration: 100
                });
            });

            bg.on('pointerout', () => {
                bg.setFillStyle(UITheme.COLORS.BUTTON_NORMAL_HEX);
                scene.tweens.add({
                    targets: container,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 100
                });
            });

            bg.on('pointerdown', () => {
                if (onClick) onClick();
            });
        }

        return { container, bg, label };
    },

    /**
     * Create a rectangular panel background.
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {number} width 
     * @param {number} height 
     * @param {object} [options={}]
     * @param {number} [options.fillColor] - Background color.
     * @param {number} [options.fillAlpha] - Background alpha.
     * @param {number} [options.strokeColor] - Border color.
     * @param {number} [options.strokeWidth] - Border width.
     * @returns {Phaser.GameObjects.Rectangle}
     */
    createPanel(scene, x, y, width, height, options = {}) {
        const {
            fillColor = UITheme.COLORS.BACKGROUND_PANEL_HEX,
            fillAlpha = 0.95,
            strokeColor = UITheme.COLORS.PRIMARY_HEX,
            strokeWidth = 2
        } = options;

        const panel = scene.add.rectangle(x, y, width, height, fillColor, fillAlpha);
        panel.setStrokeStyle(strokeWidth, strokeColor);
        return panel;
    },

    /**
     * Create a full-screen overlay (for modals).
     * @param {Phaser.Scene} scene 
     * @param {number} width - Canvas width.
     * @param {number} height - Canvas height.
     * @param {object} [options={}]
     * @param {number} [options.alpha] - Overlay transparency.
     * @param {boolean} [options.interactive] - Block clicks?
     * @returns {Phaser.GameObjects.Rectangle}
     */
    createOverlay(scene, width, height, options = {}) {
        const {
            alpha = UITheme.COLORS.OVERLAY_ALPHA,
            interactive = true
        } = options;

        const overlay = scene.add.rectangle(width / 2, height / 2, width, height, UITheme.COLORS.OVERLAY_HEX, alpha);
        overlay.setDepth(UITheme.DEPTH.PANEL_OVERLAY);

        if (interactive) {
            overlay.setInteractive(); // Blocks clicks to elements below
        }

        return overlay;
    },

    /**
     * Create a horizontal progress bar.
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} config 
     * @param {number} config.width - Total bar width.
     * @param {number} config.height - Bar height.
     * @param {number} [config.value=1] - Current value (0-1).
     * @param {number} [config.bgColor] - Background color.
     * @param {number} [config.fillColor] - Fill color.
     * @returns {{ container: Phaser.GameObjects.Container, bg: Phaser.GameObjects.Rectangle, fill: Phaser.GameObjects.Rectangle, setValue: Function }}
     */
    createProgressBar(scene, x, y, config) {
        const {
            width,
            height,
            value = 1,
            bgColor = UITheme.COLORS.BACKGROUND_DARK_HEX,
            fillColor = UITheme.COLORS.SUCCESS_HEX
        } = config;

        const container = scene.add.container(x, y);

        // Background
        const bg = scene.add.rectangle(0, 0, width, height, bgColor);
        bg.setOrigin(0, 0.5);
        bg.setStrokeStyle(1, UITheme.STROKE.COLOR_HEX);

        // Fill
        const fill = scene.add.rectangle(0, 0, width * value, height - 4, fillColor);
        fill.setOrigin(0, 0.5);

        container.add([bg, fill]);

        // Utility function to update value
        const setValue = (newValue) => {
            const clampedValue = Phaser.Math.Clamp(newValue, 0, 1);
            scene.tweens.add({
                targets: fill,
                width: width * clampedValue,
                duration: 150,
                ease: 'Sine.easeOut'
            });
        };

        return { container, bg, fill, setValue };
    }
};
