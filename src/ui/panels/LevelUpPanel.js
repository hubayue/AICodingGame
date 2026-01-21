/**
 * LevelUpPanel - Displays skill upgrade options when the player levels up.
 * 
 * Refactored to use the new UI component system.
 */

import { Panel } from '../core/Panel.js';
import { UITheme } from '../core/UITheme.js';
import { UIFactory } from '../core/UIFactory.js';

export class LevelUpPanel extends Panel {
    /**
     * @param {Phaser.Scene} scene 
     * @param {object} [config={}]
     */
    constructor(scene, config = {}) {
        super(scene, {
            width: 500,
            height: 520, // Increased to fit title + subtitle + 3 cards with proper spacing
            pauseGame: true,
            ...config
        });

        this.options = [];
        this.onSelectCallback = null;
        this.cardElements = [];
    }

    /**
     * Build the static panel content (title, subtitle).
     * @override
     */
    buildContent() {
        const startY = -this.panelHeight / 2 + UITheme.SPACING.PADDING_LG;

        // --- Title ---
        this.titleText = UIFactory.createLabel(
            this.scene,
            0,
            startY + 30,
            '升级!',
            'TITLE',
            { fill: UITheme.COLORS.PRIMARY }
        );
        this.contentContainer.add(this.titleText);

        // --- Subtitle ---
        this.subtitleText = UIFactory.createLabel(
            this.scene,
            0,
            startY + 80,
            '选择一个技能提升',
            'BODY'
        );
        this.contentContainer.add(this.subtitleText);
    }

    /**
     * Show the panel with skill options.
     * @param {Array} options - Array of { id, name, description, color }.
     * @param {Function} onSelect - Callback when a skill is selected: (skillId) => void.
     */
    showWithOptions(options, onSelect) {
        this.options = options || [];
        this.onSelectCallback = onSelect;

        // Clear previous cards
        this._clearCards();

        // Build new cards
        this._buildOptionCards();

        // Show the panel
        this.show();
    }

    _buildOptionCards() {
        // Cards start below the title+subtitle area
        // StartY is calculated the same way as in buildContent for consistency
        const baseY = -this.panelHeight / 2 + UITheme.SPACING.PADDING_LG;
        // Title at baseY+30, Subtitle at baseY+80, cards should start at baseY+160
        const cardsStartY = baseY + 160;
        
        const cardHeight = UITheme.SIZES.CARD_HEIGHT;
        const cardGap = UITheme.SPACING.CARD_GAP;

        this.options.forEach((option, index) => {
            const cardY = cardsStartY + index * (cardHeight + cardGap);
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
        // CRITICAL: Set scrollFactor to 0 so input is calculated in screen space, not world space
        cardBg.setScrollFactor(0);
        this.contentContainer.add(cardBg);

        // Skill Name
        const nameLabel = this.scene.add.text(
            -cardWidth / 2 + UITheme.SPACING.PADDING_MD,
            y - 18,
            option.name,
            {
                ...UITheme.FONTS.SUBTITLE,
                fill: UITheme.COLORS.TEXT_LIGHT,
                stroke: UITheme.STROKE.COLOR,
                strokeThickness: 2
            }
        ).setOrigin(0, 0.5);
        this.contentContainer.add(nameLabel);

        // Skill Description
        const descLabel = this.scene.add.text(
            -cardWidth / 2 + UITheme.SPACING.PADDING_MD,
            y + 18,
            option.description,
            {
                ...UITheme.FONTS.CAPTION,
                fill: UITheme.COLORS.TEXT_MUTED
            }
        ).setOrigin(0, 0.5);
        this.contentContainer.add(descLabel);

        // Store references for cleanup
        this.cardElements.push(cardBg, nameLabel, descLabel);

        // Store original positions for hover animation (use absolute positioning to prevent drift)
        const originalCardX = cardBg.x;
        const originalNameX = nameLabel.x;
        const originalDescX = descLabel.x;
        const hoverOffset = 8;

        // Hover effects
        cardBg.on('pointerover', () => {
            // Stop any existing tweens on these objects to prevent position drift
            this.scene.tweens.killTweensOf([cardBg, nameLabel, descLabel]);
            
            cardBg.setFillStyle(UITheme.COLORS.BACKGROUND_PANEL_HEX);
            this.scene.tweens.add({
                targets: cardBg,
                x: originalCardX + hoverOffset,
                duration: 100,
                ease: 'Sine.easeOut'
            });
            this.scene.tweens.add({
                targets: nameLabel,
                x: originalNameX + hoverOffset,
                duration: 100,
                ease: 'Sine.easeOut'
            });
            this.scene.tweens.add({
                targets: descLabel,
                x: originalDescX + hoverOffset,
                duration: 100,
                ease: 'Sine.easeOut'
            });
        });

        cardBg.on('pointerout', () => {
            // Stop any existing tweens on these objects to prevent position drift
            this.scene.tweens.killTweensOf([cardBg, nameLabel, descLabel]);
            
            cardBg.setFillStyle(UITheme.COLORS.BACKGROUND_DARK_HEX);
            this.scene.tweens.add({
                targets: cardBg,
                x: originalCardX,
                duration: 100,
                ease: 'Sine.easeOut'
            });
            this.scene.tweens.add({
                targets: nameLabel,
                x: originalNameX,
                duration: 100,
                ease: 'Sine.easeOut'
            });
            this.scene.tweens.add({
                targets: descLabel,
                x: originalDescX,
                duration: 100,
                ease: 'Sine.easeOut'
            });
        });

        // Click handler
        cardBg.on('pointerdown', () => {
            this.hide();
            if (this.onSelectCallback) {
                this.onSelectCallback(option.id);
            }
        });
    }

    _clearCards() {
        this.cardElements.forEach(el => {
            if (el && el.destroy) {
                el.destroy();
            }
        });
        this.cardElements = [];
    }

    /**
     * Destroy and clean up.
     * @override
     */
    destroy() {
        this._clearCards();
        super.destroy();
    }
}
