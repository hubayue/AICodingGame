/**
 * WaveManager - 波次管理器
 * 
 * 管理游戏的波次进度、敌人生成和难度递增
 */

import { GameConfig } from '../config.js';
import { BossSpawnPoint } from '../entities/BossSpawnPoint.js';

export class WaveManager {
    /**
     * @param {Phaser.Scene} scene 
     * @param {EnemyManager} enemyManager
     */
    constructor(scene, enemyManager) {
        this.scene = scene;
        this.enemyManager = enemyManager;
        
        // 波次状态
        this.currentWave = 0;
        this.isWaveActive = false;
        this.waveCompleted = false;
        
        // 当前波次的敌人计数
        this.enemiesSpawned = 0;
        this.enemiesKilled = 0;
        this.enemiesRequired = 0;
        
        // 波次配置
        this.waveConfig = {
            baseEnemyCount: 5,      // 基础敌人数量
            enemyIncrement: 3,      // 每波增加的敌人数
            spawnInterval: 1500,    // 生成间隔（毫秒）
            minSpawnInterval: 500,  // 最小生成间隔
            intervalDecay: 0.9,     // 每波间隔衰减系数
            eliteWaveInterval: 3,   // 每N波出现精英怪
            maxConcurrentEnemies: 15, // 场上最大敌人数
        };
        
        // 生成计时器
        this.spawnTimer = null;
        this.currentSpawnInterval = this.waveConfig.spawnInterval;
        
        // 波次开始前的倒计时
        this.countdownTimer = null;
        this.countdownValue = 3;
        
        // UI 引用
        this.waveText = null;
        this.countdownText = null;
        this.progressText = null;
        
        this.createUI();
    }
    
    /**
     * 创建波次UI
     */
    createUI() {
        const centerX = GameConfig.CANVAS_WIDTH / 2;
        
        // 波次标题（顶部中央）
        this.waveText = this.scene.add.text(centerX, 50, '', {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '28px',
            fontStyle: 'bold',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(1000);
        
        // 进度文本（波次标题下方）
        this.progressText = this.scene.add.text(centerX, 85, '', {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '18px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setDepth(1000);
        
        // 倒计时文本（屏幕中央，大字）
        this.countdownText = this.scene.add.text(centerX, GameConfig.CANVAS_HEIGHT / 2 - 50, '', {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '72px',
            fontStyle: 'bold',
            color: '#FF4500',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0).setDepth(1001).setVisible(false);
    }
    
    /**
     * 开始新的波次
     */
    startWave() {
        
        // 在新波次开始前，确保清除所有残留敌人（双重保障）
        this.clearRemainingEnemies();
        
        this.currentWave++;
        this.waveCompleted = false;
        this.enemiesSpawned = 0;
        this.enemiesKilled = 0;
        
        // 计算本波敌人数量
        this.enemiesRequired = this.waveConfig.baseEnemyCount + 
            (this.currentWave - 1) * this.waveConfig.enemyIncrement;
        
        // 计算生成间隔（随波次递减）
        this.currentSpawnInterval = Math.max(
            this.waveConfig.minSpawnInterval,
            this.waveConfig.spawnInterval * Math.pow(this.waveConfig.intervalDecay, this.currentWave - 1)
        );
        
        // 显示波次开始
        this.showWaveStart();
    }
    
    /**
     * 显示波次开始动画
     */
    showWaveStart() {
        this.waveText.setText(`第 ${this.currentWave} 波`);
        this.progressText.setText(`0 / ${this.enemiesRequired}`);
        
        // 倒计时
        this.countdownValue = 3;
        this.countdownText.setVisible(true);
        this.countdownText.setText(this.countdownValue.toString());
        
        // 倒计时动画
        this.countdownTimer = this.scene.time.addEvent({
            delay: 1000,
            callback: () => {
                this.countdownValue--;
                if (this.countdownValue > 0) {
                    this.countdownText.setText(this.countdownValue.toString());
                    // 脉冲动画
                    this.scene.tweens.add({
                        targets: this.countdownText,
                        scale: { from: 1.2, to: 1 },
                        duration: 300,
                        ease: 'Back.easeOut'
                    });
                } else {
                    this.countdownText.setText('开始!');
                    this.scene.tweens.add({
                        targets: this.countdownText,
                        alpha: 0,
                        scale: 1.5,
                        duration: 500,
                        onComplete: () => {
                            this.countdownText.setVisible(false);
                            this.countdownText.setAlpha(1);
                            this.countdownText.setScale(1);
                        }
                    });
                    
                    // 开始生成敌人
                    this.isWaveActive = true;
                    this.startSpawning();
                }
            },
            repeat: 3
        });
    }

    /**
     * 开启 Boss 寻找阶段 (Wave 10)
     */
    startBossHuntPhase() {
        // 1. 设置 UI 文本
        this.waveText.setText(`第 ${this.currentWave} 波 - 决战`);
        this.progressText.setText(`寻找 Boss 巢穴!`);
        this.countdownText.setVisible(false);

        // 2. 生成 Boss 召唤点
        // 计算生成位置：玩家当前位置 + 随机角度 * 距离(1500-2500)
        const player = this.scene.player;
        const radius = Phaser.Math.Between(1500, 2500);
        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        
        const targetX = player.sprite.x + Math.cos(angle) * radius;
        const targetY = player.sprite.y + Math.sin(angle) * radius;

        // 创建实体
        this.bossSpawnPoint = new BossSpawnPoint(this.scene, targetX, targetY);
        
        // 3. 激活雷达
        if (this.scene.uiManager) {
            this.scene.uiManager.showRadar(targetX, targetY, player);
        }

        // 4. 发送提示
        if (this.scene.floatingTextManager) {
            this.scene.floatingTextManager.showText(
                player.sprite.x, player.sprite.y - 100,
                "寻找红色反应!", '#FF0000', 30
            );
        }
    }

    /**
     * 玩家到达 Boss 召唤点
     */
    onBossSpawnPointReached() {
        if (!this.bossSpawnPoint) return;

        // 1. 先获取 BossSpawnPoint 位置用于生成 Boss（在调用 trigger 之前，因为 trigger 会销毁对象）
        const bossX = this.bossSpawnPoint.x;
        const bossY = this.bossSpawnPoint.y;
        
        // 2. 触发点特效（这会销毁 bossSpawnPoint）
        this.bossSpawnPoint.trigger();
        this.bossSpawnPoint = null;

        // 3. 隐藏雷达
        if (this.scene.uiManager) {
            this.scene.uiManager.hideRadar();
        }

        // 4. 调用 BossManager 生成 Boss
        if (this.scene.bossManager) {
            this.scene.bossManager.spawnBoss(bossX, bossY);
        }
        
        // 5. 监听 Boss 击杀事件
        this.scene.events.once('boss-killed', () => {
            this.onBossDefeated();
        });
    }
    
    /**
     * Boss 被击败后的处理
     */
    onBossDefeated() {
        const centerX = GameConfig.CANVAS_WIDTH / 2;
        const centerY = GameConfig.CANVAS_HEIGHT / 2;
        
        // 1. 清除全场敌人
        this.clearRemainingEnemies();
        
        // 2. 显示胜利信息
        const victoryText = this.scene.add.text(centerX, centerY - 80, 
            '🎊 功德圆满 🎊', {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '56px',
            fontStyle: 'bold',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0).setDepth(2000);
        
        const subText = this.scene.add.text(centerX, centerY + 20,
            `你已击败守护神兽，修为大进！`, {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setScrollFactor(0).setDepth(2000);
        
        // 动画效果
        this.scene.tweens.add({
            targets: [victoryText, subText],
            scale: { from: 0.5, to: 1 },
            alpha: { from: 0, to: 1 },
            duration: 1000,
            ease: 'Bounce.out'
        });
        
        // 更新 UI
        this.waveText.setText('已通关');
        this.progressText.setText('');

        // 3. 弹出通关结算界面 (复用 GameOverPanel，但修改标题)
        this.scene.time.delayedCall(2000, () => {
            if (this.scene.uiManager) {
                // 修改标题为通关
                if (this.scene.uiManager.gameOverPanel && this.scene.uiManager.gameOverPanel.titleText) {
                    this.scene.uiManager.gameOverPanel.titleText.setText('大获全胜');
                    this.scene.uiManager.gameOverPanel.titleText.setFill('#FFD700'); // 金色
                }
                
                this.scene.uiManager.showGameOver(
                    this.scene.gameState.getElapsedTime(),
                    this.scene.gameState.kills,
                    () => this.scene.restart()
                );
            }
        });
    }

    /**
     * 开始生成敌人
    
    /**
     * 开始生成敌人
     */
    startSpawning() {
        if (this.spawnTimer) {
            this.spawnTimer.remove();
        }
        
        this.spawnTimer = this.scene.time.addEvent({
            delay: this.currentSpawnInterval,
            callback: () => this.spawnEnemy(),
            loop: true
        });
        
        // 立即生成第一只
        this.spawnEnemy();
    }
    
    /**
     * 生成一只敌人
     */
    spawnEnemy() {
        if (!this.isWaveActive) return;
        if (this.enemiesSpawned >= this.enemiesRequired) {
            // 已生成足够数量，停止生成
            if (this.spawnTimer) {
                this.spawnTimer.remove();
                this.spawnTimer = null;
            }
            return;
        }
        
        // 检查场上敌人数量
        const currentEnemies = this.enemyManager.getEnemies().length;
        if (currentEnemies >= this.waveConfig.maxConcurrentEnemies) {
            return; // 场上敌人太多，等待
        }
        
        // 是否精英波次 (3, 6, 9...)
        const isEliteWave = this.currentWave % this.waveConfig.eliteWaveInterval === 0;
        
        if (isEliteWave) {
            // 计算本波精英怪总数：第3波1只，第6波2只，第9波3只...
            const eliteCount = Math.floor(this.currentWave / this.waveConfig.eliteWaveInterval);
            
            // 计算生成精英怪的间隔 (将总敌人数均匀分割)
            // 例如：总需20个怪，精英数2。间隔 = 20 / (2 + 1) = 6.66 -> 6
            // 则在第 6 和 12 个怪时生成精英
            const spawnStep = Math.floor(this.enemiesRequired / (eliteCount + 1));
            
            // 检查当前进度是否是生成节点 (排除0，且不超过eliteCount)
            // 使用取模检查是否是 spawnStep 的倍数
            // 注意：enemiesSpawned 从 0 开始，所以这里判断 (enemiesSpawned + 1) % spawnStep === 0
            // 并且我们要限制生成的总数不超过 eliteCount
            
            // 简单的计数check：
            // 我们希望在 enemiesSpawned + 1 为 spawnStep, 2*spawnStep, ... 时生成
            const nextCount = this.enemiesSpawned + 1;
            
            // 判断是否是触发点
            // 1. 是 step 的倍数
            // 2. 不是最后一个点(或者是，取决于是否整除)
            // 3. 生成的精英数量还未超标 (虽然公式控制了，但双重保险)
            
            // 为了更稳健，我们直接判断当前生成的数量进度
            // 如果 nextCount 是 spawnStep 的倍数，且生成的精英怪数量没超标
            // 由于我们没有存储"本波已生成精英数"，我们可以用数学推算
            
            const isEliteSpawnPoint = (nextCount % spawnStep === 0) && 
                                      (nextCount / spawnStep <= eliteCount);
                                      
            if (isEliteSpawnPoint) {
                this.enemyManager.spawnEliteEnemy();
            } else {
                this.enemyManager.spawnNormalEnemy();
            }
        } else {
            // 非精英波次，只生成普通怪
            this.enemyManager.spawnNormalEnemy();
        }
        
        this.enemiesSpawned++;
    }
    
    /**
     * 记录敌人死亡
     */
    onEnemyKilled() {
        if (!this.isWaveActive) return;
        
        this.enemiesKilled++;
        this.progressText.setText(`${this.enemiesKilled} / ${this.enemiesRequired}`);
        
        // 检查是否完成波次
        if (this.enemiesKilled >= this.enemiesRequired) {
            this.completeWave();
        }
    }
    
    /**
     * 完成当前波次
     */
    completeWave() {
       
        this.isWaveActive = false;
        this.waveCompleted = true;
        
        if (this.spawnTimer) {
            this.spawnTimer.remove();
            this.spawnTimer = null;
        }
        
        // 清除场上所有剩余敌人
        this.clearRemainingEnemies();
        
        // 显示波次完成
        this.showWaveComplete();
    }
    
    /**
     * 清除场上所有剩余敌人（波次完成时调用）
     */
    clearRemainingEnemies() {
        
        // 清除普通敌人
        const normalEnemies = [...this.enemyManager.enemies];
        
        for (let i = normalEnemies.length - 1; i >= 0; i--) {
            const enemy = normalEnemies[i];
            if (enemy) {
                // 获取坐标（在销毁前）
                const x = enemy.sprite ? enemy.sprite.x : (enemy.physicsContainer ? enemy.physicsContainer.x : 0);
                const y = enemy.sprite ? enemy.sprite.y : (enemy.physicsContainer ? enemy.physicsContainer.y : 0);
                
                // 播放消失特效
                if (x && y) {
                    this.playEnemyVanishEffect(x, y);
                }
                
                // 销毁敌人
                enemy.destroy();
            }
        }
        // 直接清空数组
        this.enemyManager.enemies.length = 0;
        
        // 清除精英怪
        const eliteEnemies = [...this.enemyManager.eliteEnemies];
        
        for (let i = eliteEnemies.length - 1; i >= 0; i--) {
            const enemy = eliteEnemies[i];
            if (enemy) {
                const x = enemy.sprite ? enemy.sprite.x : (enemy.physicsContainer ? enemy.physicsContainer.x : 0);
                const y = enemy.sprite ? enemy.sprite.y : (enemy.physicsContainer ? enemy.physicsContainer.y : 0);
                
                if (x && y) {
                    this.playEnemyVanishEffect(x, y);
                }
                
                enemy.destroy();
            }
        }
        // 直接清空数组
        this.enemyManager.eliteEnemies.length = 0;
    }
    
    /**
     * 播放敌人消失特效
     */
    playEnemyVanishEffect(x, y) {
        // 创建一个简单的消散效果
        const effect = this.scene.add.circle(x, y, 20, 0xffffff, 0.6);
        effect.setDepth(y + 10);
        
        this.scene.tweens.add({
            targets: effect,
            scale: 2,
            alpha: 0,
            duration: 300,
            ease: 'Power2',
            onComplete: () => effect.destroy()
        });
    }
    
    /**
     * 显示波次完成动画
     */
    showWaveComplete() {
        const centerX = GameConfig.CANVAS_WIDTH / 2;
        const centerY = GameConfig.CANVAS_HEIGHT / 2;
        
        // 创建完成文本
        const completeText = this.scene.add.text(centerX, centerY - 50, 
            `第 ${this.currentWave} 波 完成!`, {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#00FF00',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5).setScrollFactor(0).setDepth(1002);
        
        // 动画
        this.scene.tweens.add({
            targets: completeText,
            scale: { from: 0.5, to: 1.2 },
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.scene.time.delayedCall(1000, () => {
                    this.scene.tweens.add({
                        targets: completeText,
                        alpha: 0,
                        y: centerY - 100,
                        duration: 500,
                        onComplete: () => {
                            completeText.destroy();
                            // 触发天赋选择
                            this.triggerTalentSelection();
                        }
                    });
                });
            }
        });
    }
    
    /**
     * 触发天赋选择
     */
    triggerTalentSelection() {
        // 调用 GameScene 的升级处理（复用升级面板）
        // 第二个参数 true 表示这是波次完成触发的，不是经验升级触发的
        if (this.scene.handleLevelUp) {
            this.scene.handleLevelUp(this.currentWave, true);
        }
        
        // 选择完成后会调用 onTalentSelected
    }
    
    /**
     * 天赋选择完成后调用
     */
    onTalentSelected() {
        // 短暂延迟后开始下一波
        this.scene.time.delayedCall(500, () => {
            this.startWave();
        });
    }
    
    /**
     * 获取当前波次
     */
    getCurrentWave() {
        return this.currentWave;
    }
    
    /**
     * 获取波次进度信息
     */
    getProgress() {
        return {
            wave: this.currentWave,
            killed: this.enemiesKilled,
            required: this.enemiesRequired,
            isActive: this.isWaveActive,
            isCompleted: this.waveCompleted
        };
    }
    
    /**
     * 获取当前难度系数
     */
    getDifficultyMultiplier() {
        // 每波难度增加 10%
        return 1 + (this.currentWave - 1) * 0.1;
    }
    
    /**
     * 更新方法
     */
    update(time) {
        // 波次管理器的更新逻辑（如果需要）
    }
    
    /**
     * 调试方法：直接跳到 Boss 关卡
     */
    debugSkipToBoss() {
        console.log("【Cheat】跳过当前波次，直接进入 BOSS 战！");
        
        // 1. 结束当前波次逻辑
        if (this.spawnTimer) this.spawnTimer.remove();
        this.isWaveActive = false;
        this.clearRemainingEnemies();

        // 2. 也是最重要的，模拟进入第10波
        this.currentWave = 10;
        
        // 3. 启动 Boss 阶段
        this.startBossHuntPhase();
    }

    /**
     * 销毁
     */
    destroy() {
        if (this.spawnTimer) {
            this.spawnTimer.remove();
        }
        if (this.countdownTimer) {
            this.countdownTimer.remove();
        }
        if (this.waveText) {
            this.waveText.destroy();
        }
        if (this.progressText) {
            this.progressText.destroy();
        }
        if (this.countdownText) {
            this.countdownText.destroy();
        }
    }
}
