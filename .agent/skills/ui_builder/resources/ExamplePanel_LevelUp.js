/**
 * LevelUpPanel - Example implementation of a Panel subclass.
 * 
 * Displays skill upgrade options when the player levels up.
 * 
 * This file demonstrates the recommended pattern for building modal panels.
 */

import { Panel } from '../core/Panel.js';
import { UITheme } from '../core/UITheme.js';
import { UIFactory } from '../core/UIFactory.js';
import { GameConfig } from '../../config.js';

export class LevelUpPanel extends Panel {
    /**
     * @param {Phaser.Scene} scene 
     * @param {object} [config={}]
     * @param {Array} [config.options=[]] - Array of skill options { id, name, description, color }.
     * @param {Function} [config.onSelect] - Callback when a skill is selected.
     */
    constructor(scene, config = {}) {
        super(scene, {
            width: 500,
            height: 500,
            pauseGame: true,
            ...config
        });

        this.options = config.options || [];
        this.onSelect = config.onSelect || (() => {});
    }

    /**
     * Build the panel content.
     * @override
     */
    buildContent() {
        const startY = -this.panelHeight / 2 + UITheme.SPACING.PADDING_LG;

        // --- Title ---
        const title = UIFactory.createLabel(
            this.scene,
            0,
            startY + 20,
            'LEVEL UP!',
            'TITLE',
            { fill: UITheme.COLORS.PRIMARY }
        );
        this.contentContainer.add(title);

        // --- Subtitle ---
        const subtitle = UIFactory.createLabel(
            this.scene,
            0,
            startY + 70,
            'Choose a reward',
            'BODY'
        );
        this.contentContainer.add(subtitle);

        // --- Skill Option Cards ---
        this._buildOptionCards(startY + 120);
    }

    _buildOptionCards(startY) {
        const cardHeight = UITheme.SIZES.CARD_HEIGHT;
        const cardGap = UITheme.SPACING.CARD_GAP;

        this.options.forEach((option, index) => {
            const cardY = startY + index * (cardHeight + cardGap);
            this._createOptionCard(option, cardY);
        });
    }

    _createOptionCard(option, y) {
        const cardWidth = UITheme.SIZES.CARD_WIDTH;
        const cardHeight = UITheme.SIZES.CARD_HEIGHT;

        // Card Background
        const cardBg = this.scene.add.rectangle(0, y, cardWidth, cardHeight, UITheme.COLORS.BACKGROUND_DARK_HEX);
        cardBg.setStrokeStyle(3, option.color || UITheme.COLORS.PRIMARY_HEX);
        cardBg.setInteractive({ useHandCursor: true });

        this.contentContainer.add(cardBg);

        // Skill Name
        const nameLabel = this.scene.add.text(
            -cardWidth / 2 + UITheme.SPACING.PADDING_MD,
            y - 15,
            option.name,
            {
                ...UITheme.FONTS.SUBTITLE,
                fill: UITheme.COLORS.TEXT_LIGHT
            }
        ).setOrigin(0, 0.5);
        this.contentContainer.add(nameLabel);

        // Skill Description
        const descLabel = this.scene.add.text(
            -cardWidth / 2 + UITheme.SPACING.PADDING_MD,
            y + 15,
            option.description,
            {
                ...UITheme.FONTS.CAPTION,
                fill: UITheme.COLORS.TEXT_MUTED
            }
        ).setOrigin(0, 0.5);
        this.contentContainer.add(descLabel);

        // Hover effects
        cardBg.on('pointerover', () => {
            cardBg.setFillStyle(UITheme.COLORS.BACKGROUND_PANEL_HEX);
            this.scene.tweens.add({
                targets: [cardBg, nameLabel, descLabel],
                x: '+=5',
                duration: 100
            });
        });

        cardBg.on('pointerout', () => {
            cardBg.setFillStyle(UITheme.COLORS.BACKGROUND_DARK_HEX);
            this.scene.tweens.add({
                targets: [cardBg, nameLabel, descLabel],
                x: '-=5',
                duration: 100
            });
        });

        // Click handler
        cardBg.on('pointerdown', () => {
            this.hide();
            this.onSelect(option.id);
        });
    }

    /**
     * Set the skill options dynamically.
     * @param {Array} options 
     */
    setOptions(options) {
        // Clear existing cards (simplified - in real code, track elements for cleanup)
        this.contentContainer.removeAll(true);
        this.options = options;
        this.buildContent();
    }
}
