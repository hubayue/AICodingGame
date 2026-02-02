/**
 * LoadingScene - 游戏加载场景
 * 
 * 在进入游戏战场前显示加载画面和进度条
 * 预加载 GameScene 所需的所有资源
 */

import { GameConfig } from '../config.js';

export class LoadingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LoadingScene' });
    }

    preload() {
        const width = GameConfig.CANVAS_WIDTH;
        const height = GameConfig.CANVAS_HEIGHT;

        // ========== 创建加载界面 ==========
        
        // 使用预加载的背景图片（在 MainMenuScene 中已加载）
        if (this.textures.exists('loading_bg')) {
            const bg = this.add.image(width / 2, height / 2, 'loading_bg');
            bg.setDisplaySize(width, height);
        } else {
            // 后备：深色背景
            this.add.rectangle(0, 0, width, height, 0x0a0a1a).setOrigin(0, 0);
        }

        // 加载提示文字 - 屏幕中央偏上
        const loadingText = this.add.text(width / 2, height / 2 - 50, '传送中...', {
            fontFamily: '"Microsoft YaHei", "SimHei", sans-serif',
            fontSize: '32px',
            fontStyle: 'bold',
            color: '#ffd700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // 添加文字呼吸动画
        this.tweens.add({
            targets: loadingText,
            alpha: 0.5,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // 进度条配置 - 屏幕中央
        const barWidth = 500;
        const barHeight = 20;
        const barX = width / 2 - barWidth / 2;
        const barY = height / 2 + 20;
        
        // 进度条外框（金色边框）
        const progressBorder = this.add.graphics();
        progressBorder.lineStyle(3, 0xffd700, 1);
        progressBorder.strokeRoundedRect(barX - 3, barY - 3, barWidth + 6, barHeight + 6, 8);

        // 进度条背景（半透明暗色）
        const bgRect = this.add.rectangle(barX, barY, barWidth, barHeight, 0x000000, 0.6).setOrigin(0, 0);

        // 进度条填充
        const progressBar = this.add.graphics();

        // 进度百分比文字
        const percentText = this.add.text(width / 2, barY + barHeight + 25, '0%', {
            fontFamily: '"Microsoft YaHei", sans-serif',
            fontSize: '18px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);

        // ========== 加载进度事件 ==========
        
        this.load.on('progress', (value) => {
            // 更新进度条
            progressBar.clear();
            
            // 渐变色填充 (从青色到金色)
            const fillWidth = (barWidth - 4) * value;
            if (fillWidth > 0) {
                progressBar.fillStyle(0x1abc9c, 1);  // 青色
                progressBar.fillRoundedRect(barX + 2, barY + 2, fillWidth, barHeight - 4, 4);
                
                // 高光效果
                progressBar.fillStyle(0xffffff, 0.3);
                progressBar.fillRect(barX + 2, barY + 2, fillWidth, (barHeight - 4) / 3);
            }
            
            // 更新百分比
            percentText.setText(`${Math.floor(value * 100)}%`);
        });

        this.load.on('complete', () => {
            // 加载完成后短暂延迟再切换场景
            this.time.delayedCall(300, () => {
                this.cameras.main.fadeOut(300, 0, 0, 0);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('GameScene');
                });
            });
        });

        // ========== 预加载 GameScene 资源 ==========
        
        // 玩家动画 (序列帧 - 保留作为后备)
        this.load.spritesheet('player_attack', 'assets/images/player_attack.png', { frameWidth: 128, frameHeight: 83 });
        this.load.spritesheet('player_dead', 'assets/images/player_dead.png', { frameWidth: 128, frameHeight: 99 });
        this.load.spritesheet('player_run', 'assets/images/player_run.png', { frameWidth: 128, frameHeight: 104 });
        this.load.spritesheet('player_walk', 'assets/images/player_walk.png', { frameWidth: 128, frameHeight: 134 });
        
        // 玩家 Spine 动画 (Phaser 3.55.2 SpinePlugin 语法) - 使用 Heilongjun 角色
        this.load.spine('hero_spine', 'assets/Spine/Hero/Heilongjun.json', 'assets/Spine/Hero/Heilongjun.atlas', true);
        
        // 技能特效 Spine 动画 (用于子弹视觉)
        // Effect One: 普攻(fly_2), 飞剑术(fly_37), 毒镖术(fly_46)
        this.load.spine('effect_one', 'assets/Spine/Effect/One/fly1.json', 'assets/Spine/Effect/One/fly1.atlas', true);
        // Effect Two: 火球术(fly_22)
        this.load.spine('effect_two', 'assets/Spine/Effect/Two/fly2.json', 'assets/Spine/Effect/Two/fly2.atlas', true);
        
        // 怪物 Spine 动画
        this.load.spine('monster_spine', 'assets/Spine/NormalMonster/Lang2.json', 'assets/Spine/NormalMonster/Lang2.atlas', true);
        
        // 精英怪 Spine 动画 (白虎)
        this.load.spine('elite_monster_spine', 'assets/Spine/EliteMonster/baihu.json', 'assets/Spine/EliteMonster/baihu.atlas', true);
        
        // NPC 灵猫分身 Spine 动画
        this.load.spine('npc_cat', 'assets/Spine/NPC/cha_3114.json', 'assets/Spine/NPC/cha_3114.atlas', true);
        
        // Boss 龙形 Spine 动画 (青龙)
        this.load.spine('boss_dragon', 'assets/Spine/Boss/qinglongD.json', 'assets/Spine/Boss/qinglongD.atlas', true);
        
        // 出生特效
        this.load.spritesheet('spawn_effect', 'assets/images/spawn_effect.png', {
            frameWidth: 200,
            frameHeight: 571
        });

        // 弹幕图片
        this.load.image('proj_metal', 'assets/images/proj_metal.png');
        this.load.image('proj_fire', 'assets/images/proj_fire.png');

        // 敌人动画
        this.load.spritesheet('enemy_run', 'assets/images/run.png', { frameWidth: 800, frameHeight: 516 });
        this.load.spritesheet('enemy_die', 'assets/images/die.png', { frameWidth: 800, frameHeight: 470 });

        // 背景
        this.load.image('background', 'assets/images/bg_new.png');

        // 技能素材
        this.load.spritesheet('flying_sword', 'assets/images/flying_sword.png', { frameWidth: 148, frameHeight: 440 });
        this.load.spritesheet('poison_dart', 'assets/images/Du.png', { frameWidth: 512, frameHeight: 214 });
        this.load.spritesheet('fireball', 'assets/images/huoqiu.png', { frameWidth: 512, frameHeight: 358 });
        
        // HUD UI 资源
        this.load.image('spirit_stone_slot', 'assets/images/battle_SpriteStone1.png');
        
        // 技能图标
        this.load.image('skill_metal', 'assets/images/TalentIcon1.png');  // 飞剑术
        this.load.image('skill_wood', 'assets/images/TalentIcon2.png');   // 毒镖
        this.load.image('skill_fire', 'assets/images/TalentIcon3.png');   // 火球术
        
        // 天赋卡片素材 (用于升级选择界面)
        this.load.image('Talent1', 'assets/images/Talent1.png');  // 飞剑 - 猫影剑
        this.load.image('Talent2', 'assets/images/Talent2.png');  // 毒镖 - 鱼骨毒刺
        this.load.image('Talent3', 'assets/images/Talent3.png');  // 火球术 - 爆裂喵弹
        this.load.image('Talent4', 'assets/images/Talent4.png');  // 灵猫分身
    }

    create() {
        // 如果资源已经缓存，preload 会很快完成，create 会立即执行
        // 此时加载完成事件已经触发过了，这里不需要额外处理
    }
}
