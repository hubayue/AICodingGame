/**
 * GameOverPanel - Displays game over stats and restart button.
 * 
 * Built using the new UI component system.
 */

import { Panel } from '../core/Panel.js';
import { UITheme } from '../core/UITheme.js';
import { UIFactory } from '../core/UIFactory.js';

export class GameOverPanel extends Panel {
    /**
     * @param {Phaser.Scene} scene 
     * @param {object} [config={}]
     */
    constructor(scene, config = {}) {
        super(scene, {
            width: 450,
            height: 350,
            pauseGame: true,
            ...config
        });

        this.survivalTime = 0;
        this.kills = 0;
        this.restartCallback = null;
    }

    /**
     * Build the static panel content.
     * @override
     */
    buildContent() {
        const startY = -this.panelHeight / 2 + UITheme.SPACING.PADDING_LG;

        // --- Title ---
        this.titleText = UIFactory.createLabel(
            this.scene,
            0,
            startY + 40,
            '游戏结束',
            'TITLE',
            { fill: UITheme.COLORS.DANGER }
        );
        this.contentContainer.add(this.titleText);

        // --- Survival Time ---
        this.timeText = UIFactory.createLabel(
            this.scene,
            0,
            startY + 110,
            '生存时间: 0秒',
            'SUBTITLE'
        );
        this.contentContainer.add(this.timeText);

        // --- Kills ---
        this.killsText = UIFactory.createLabel(
            this.scene,
            0,
            startY + 160,
            '击杀数量: 0',
            'SUBTITLE'
        );
        this.contentContainer.add(this.killsText);

        // --- Restart Button ---
        const buttonY = startY + 250;
        this.restartButton = UIFactory.createButton(this.scene, 0, buttonY, {
            text: '重新开始',
            width: 220,
            height: 55,
            onClick: () => {
                if (this.restartCallback) {
                    this.restartCallback();
                }
            }
        });
        this.contentContainer.add(this.restartButton.container);
    }

    /**
     * Show the panel with game over stats.
     * @param {number} survivalTime - Survival time in milliseconds.
     * @param {number} kills - Total kills.
     * @param {Function} restartCallback - Callback to restart the game.
     */
    showWithStats(survivalTime, kills, restartCallback) {
        this.survivalTime = survivalTime;
        this.kills = kills;
        this.restartCallback = restartCallback;

        // Update text
        const seconds = Math.floor(survivalTime / 1000);
        this.timeText.setText(`生存时间: ${seconds}秒`);
        this.killsText.setText(`击杀数量: ${kills}`);

        // Show the panel
        this.show();
    }
}
