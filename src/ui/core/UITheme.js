/**
 * UITheme - Centralized style definitions for all UI.
 * 
 * IMPORTANT: All UI components should reference this file for colors, fonts, and spacing.
 * This ensures visual consistency and makes global style changes easy.
 */

export const UITheme = {
    // ==================== COLORS ====================
    COLORS: {
        // Primary accent colors
        PRIMARY: '#FFD700',       // Gold - for titles, highlights
        PRIMARY_HEX: 0xFFD700,
        
        SECONDARY: '#4A90D9',     // Blue - for secondary actions
        SECONDARY_HEX: 0x4A90D9,

        // Backgrounds
        BACKGROUND_DARK: '#1A1A2E',   // Dark purple - main bg
        BACKGROUND_DARK_HEX: 0x1A1A2E,
        
        BACKGROUND_PANEL: '#2D2D44',  // Slightly lighter - panels
        BACKGROUND_PANEL_HEX: 0x2D2D44,

        // Text
        TEXT_LIGHT: '#FFFFFF',
        TEXT_LIGHT_HEX: 0xFFFFFF,
        
        TEXT_MUTED: '#AAAAAA',
        TEXT_MUTED_HEX: 0xAAAAAA,
        
        TEXT_DARK: '#333333',
        TEXT_DARK_HEX: 0x333333,

        // Semantic colors
        SUCCESS: '#2ECC71',
        SUCCESS_HEX: 0x2ECC71,
        
        DANGER: '#E74C3C',
        DANGER_HEX: 0xE74C3C,
        
        WARNING: '#F39C12',
        WARNING_HEX: 0xF39C12,

        // Button states
        BUTTON_NORMAL: '#4CAF50',
        BUTTON_NORMAL_HEX: 0x4CAF50,
        
        BUTTON_HOVER: '#66BB6A',
        BUTTON_HOVER_HEX: 0x66BB6A,
        
        BUTTON_DISABLED: '#888888',
        BUTTON_DISABLED_HEX: 0x888888,

        // Overlay
        OVERLAY: 'rgba(0, 0, 0, 0.7)',
        OVERLAY_HEX: 0x000000,
        OVERLAY_ALPHA: 0.7,
    },

    // ==================== FONTS ====================
    FONTS: {
        // For main titles
        TITLE: {
            fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
            fontSize: '36px',
            fontStyle: 'bold',
        },

        // For subtitles and section headers
        SUBTITLE: {
            fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
            fontSize: '24px',
            fontStyle: 'bold',
        },

        // For body text and descriptions
        BODY: {
            fontFamily: 'Arial, sans-serif',
            fontSize: '18px',
        },

        // For button text
        BUTTON: {
            fontFamily: 'Arial, sans-serif',
            fontSize: '22px',
            fontStyle: 'bold',
        },

        // For small labels and captions
        CAPTION: {
            fontFamily: 'Arial, sans-serif',
            fontSize: '14px',
        },

        // For HUD numbers (health, score)
        HUD: {
            fontFamily: 'Arial, sans-serif',
            fontSize: '20px',
            fontStyle: 'bold',
        }
    },

    // ==================== SPACING ====================
    SPACING: {
        PADDING_SM: 8,
        PADDING_MD: 16,
        PADDING_LG: 24,

        MARGIN_SM: 12,
        MARGIN_MD: 20,
        MARGIN_LG: 32,

        BUTTON_GAP: 20,
        CARD_GAP: 16,
    },

    // ==================== SIZES ====================
    SIZES: {
        BUTTON_WIDTH: 200,
        BUTTON_HEIGHT: 50,

        PANEL_BORDER_RADIUS: 12,
        CARD_WIDTH: 400,
        CARD_HEIGHT: 100,

        ICON_SM: 24,
        ICON_MD: 32,
        ICON_LG: 48,
    },

    // ==================== TALENT CARD (升级选择界面) ====================
    TALENT_CARD: {
        WIDTH: 200,                   // 卡片宽度 (加大)
        HEIGHT: 320,                  // 卡片高度 (加大)
        IMAGE_RATIO: 0.78,            // 图片占比 (78%)
        DESC_RATIO: 0.22,             // 描述区占比 (22%)
        GAP: 40,                      // 卡片间距
        NORMAL_SCALE: 0.9,            // 普通状态缩放
        HOVER_SCALE: 1.05,            // 悬停状态缩放
        SELECTED_SCALE: 1.2,          // 选中状态缩放
        GLOW_COLOR: 0xFFD700,         // 呼吸光颜色 (金色)
        GLOW_MIN_ALPHA: 0.2,          // 呼吸光最小透明度
        GLOW_MAX_ALPHA: 0.7,          // 呼吸光最大透明度
        GLOW_DURATION: 1500,          // 呼吸周期 (ms)
        DESC_BG_ALPHA: 0.85,          // 描述区背景透明度
        DESC_BG_COLOR: 0x1A1A2E,      // 描述区背景颜色
    },

    // ==================== DEPTH LAYERS ====================
    DEPTH: {
        BACKGROUND: 0,
        ENTITIES: 100,
        HUD: 1000,
        PANEL_OVERLAY: 2000,
        PANEL_CONTENT: 2001,
        MODAL: 2500,
        TOOLTIP: 3000,
        DEBUG: 9999,
    },

    // ==================== ANIMATION ====================
    ANIMATION: {
        FADE_DURATION: 200,
        SLIDE_DURATION: 300,
        BOUNCE_DURATION: 400,
        EASE_OUT: 'Sine.easeOut',
        EASE_IN: 'Sine.easeIn',
        EASE_BOUNCE: 'Back.out',
    },

    // ==================== STROKE / BORDER ====================
    STROKE: {
        WIDTH: 3,
        COLOR: '#000000',
        COLOR_HEX: 0x000000,
    },

    // ==================== HELPER FUNCTIONS ====================
    /**
     * Get a complete text style object for Phaser.
     * @param {'TITLE'|'SUBTITLE'|'BODY'|'BUTTON'|'CAPTION'|'HUD'} fontKey 
     * @param {string} [color] - Optional color override.
     * @returns {object} Phaser text style config.
     */
    getTextStyle(fontKey, color = null) {
        const baseFont = this.FONTS[fontKey] || this.FONTS.BODY;
        return {
            ...baseFont,
            fill: color || this.COLORS.TEXT_LIGHT,
            stroke: this.STROKE.COLOR,
            strokeThickness: this.STROKE.WIDTH,
        };
    }
};
