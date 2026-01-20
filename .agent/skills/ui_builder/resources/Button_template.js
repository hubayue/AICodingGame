/**
 * Button - A reusable interactive button component.
 * 
 * Supports:
 * - Text or Image-based buttons
 * - Hover, pressed, and disabled states
 * - Click callback
 * - Enable/disable toggle
 * 
 * @example
 * const btn = new Button(scene, 400, 300, {
 *     text: 'Start Game',
 *     onClick: () => this.scene.start('GameScene')
 * });
 */

import { UIComponent } from './UIComponent.js';
import { UITheme } from './UITheme.js';

export class Button extends UIComponent {
    /**
     * @param {Phaser.Scene} scene 
     * @param {number} x 
     * @param {number} y 
     * @param {object} config
     * @param {string} [config.text] - Button label (for text buttons).
     * @param {string} [config.imageKey] - Texture key (for image buttons).
     * @param {Function} config.onClick - Click handler.
     * @param {number} [config.width=200] - Button width.
     * @param {number} [config.height=50] - Button height.
     * @param {boolean} [config.disabled=false] - Initial disabled state.
     */
    constructor(scene, x, y, config) {
        super(scene, x, y, config);
    }

    build() {
        const {
            text,
            imageKey,
            onClick,
            width = UITheme.SIZES.BUTTON_WIDTH,
            height = UITheme.SIZES.BUTTON_HEIGHT,
            disabled = false
        } = this.config;

        this.width = width;
        this.height = height;
        this.onClick = onClick;
        this._disabled = disabled;

        if (imageKey) {
            // Image-based button
            this.bg = this.scene.add.image(0, 0, imageKey);
            this.bg.setDisplaySize(width, height);
        } else {
            // Rectangle-based button
            this.bg = this.scene.add.rectangle(
                0, 0, width, height,
                disabled ? UITheme.COLORS.BUTTON_DISABLED_HEX : UITheme.COLORS.BUTTON_NORMAL_HEX
            );
            this.bg.setStrokeStyle(2, UITheme.STROKE.COLOR_HEX);
        }

        this.container.add(this.bg);

        // Add text label if provided
        if (text) {
            this.label = this.scene.add.text(0, 0, text, UITheme.getTextStyle('BUTTON'));
            this.label.setOrigin(0.5);
            this.container.add(this.label);
        }

        // Setup interaction
        this._setupInteraction();
    }

    _setupInteraction() {
        this.bg.setInteractive({ useHandCursor: !this._disabled });

        this.bg.on('pointerover', () => {
            if (this._disabled) return;
            this._onHover();
        });

        this.bg.on('pointerout', () => {
            if (this._disabled) return;
            this._onOut();
        });

        this.bg.on('pointerdown', () => {
            if (this._disabled) return;
            this._onPress();
        });

        this.bg.on('pointerup', () => {
            if (this._disabled) return;
            this._onRelease();
            if (this.onClick) this.onClick();
        });
    }

    _onHover() {
        if (this.bg.setFillStyle) {
            this.bg.setFillStyle(UITheme.COLORS.BUTTON_HOVER_HEX);
        } else {
            this.bg.setTint(0xdddddd);
        }
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 80,
            ease: 'Sine.easeOut'
        });
    }

    _onOut() {
        if (this.bg.setFillStyle) {
            this.bg.setFillStyle(UITheme.COLORS.BUTTON_NORMAL_HEX);
        } else {
            this.bg.clearTint();
        }
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1,
            scaleY: 1,
            duration: 80,
            ease: 'Sine.easeOut'
        });
    }

    _onPress() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 0.95,
            scaleY: 0.95,
            duration: 50
        });
    }

    _onRelease() {
        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 50
        });
    }

    /**
     * Enable the button.
     */
    enable() {
        this._disabled = false;
        this.bg.setInteractive({ useHandCursor: true });
        if (this.bg.setFillStyle) {
            this.bg.setFillStyle(UITheme.COLORS.BUTTON_NORMAL_HEX);
        } else {
            this.bg.clearTint();
        }
        if (this.label) {
            this.label.setAlpha(1);
        }
    }

    /**
     * Disable the button.
     */
    disable() {
        this._disabled = true;
        this.bg.disableInteractive();
        if (this.bg.setFillStyle) {
            this.bg.setFillStyle(UITheme.COLORS.BUTTON_DISABLED_HEX);
        } else {
            this.bg.setTint(UITheme.COLORS.BUTTON_DISABLED_HEX);
        }
        if (this.label) {
            this.label.setAlpha(0.5);
        }
    }

    /**
     * Update the button text.
     * @param {string} newText 
     */
    setText(newText) {
        if (this.label) {
            this.label.setText(newText);
        }
    }
}
