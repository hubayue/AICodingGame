/**
 * CollisionManager 类
 * 管理游戏中所有的碰撞检测和碰撞响应
 */

import { GameConfig } from '../config.js';
import { realmManager } from './RealmManager.js';

export class CollisionManager {
  /**
   * 构造函数
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {Player} player - 玩家实例
   * @param {EnemyManager} enemyManager - 敌人管理器
   * @param {ProjectileManager} projectileManager - 弹幕管理器
   * @param {GameStateManager} gameStateManager - 游戏状态管理器
   * @param {DropManager} dropManager - 掉落物管理器
   * @param {FloatingTextManager} floatingTextManager - 漂浮文字管理器
   */
  constructor(scene, player, enemyManager, projectileManager, gameStateManager, dropManager, floatingTextManager) {
    this.scene = scene;
    this.player = player;
    this.enemyManager = enemyManager;
    this.projectileManager = projectileManager;
    this.gameStateManager = gameStateManager;
    this.dropManager = dropManager;
    this.floatingTextManager = floatingTextManager;
    
    // 设置碰撞检测
    this.setupCollisions();
  }
  
  /**
   * 设置 Phaser 物理碰撞检测
   * 注意：由于敌人和弹幕是动态创建的，我们在 update 方法中手动处理碰撞检测
   */
  setupCollisions() {
    // 碰撞检测在 update 方法中手动处理
  }
  
  /**
   * 更新碰撞检测（每帧调用）
   * @param {number} time - 当前游戏时间
   */
  update(time) {
    // 检测弹幕与敌人的碰撞
    this.checkProjectileEnemyCollisions(time);
    
    // 检测玩家与敌人的碰撞
    this.checkPlayerEnemyCollisions(time);
    
    // 检测敌人与召唤物的碰撞 (敌人攻击召唤物)
    this.checkSummonEnemyCollisions(time);

    // 检测玩家与掉落物的碰撞 (收集)
    this.checkPlayerDropCollisions();

    // 检测 BOSS 召唤点 (Wave 10)
    this.checkPlayerBossSpawnPointCollision();
    
    // 检测 Boss 子弹与玩家的碰撞
    this.checkBossProjectilePlayerCollisions(time);
    
    // 检测玩家投射物与 Boss 的碰撞
    this.checkProjectileBossCollisions(time);
  }
  
  /**
   * 检测弹幕与敌人的碰撞
   * @param {number} time - 当前游戏时间
   */
  checkProjectileEnemyCollisions(time) {
    const projectiles = this.projectileManager.projectiles;
    // 获取所有敌人（包括精英怪）
    const enemies = this.enemyManager.getEnemies();
    
    // 遍历所有弹幕和敌人，检测碰撞
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const projectile = projectiles[i];
      
      if (projectile.isDestroyed) {
        continue;
      }
      
      for (let j = enemies.length - 1; j >= 0; j--) {
        const enemy = enemies[j];
        
        if (!enemy.active) continue;
        
        // 使用 Phaser 的碰撞检测
        if (this.scene.physics.overlap(projectile.sprite, enemy.sprite)) {
          this.handleProjectileEnemyCollision(projectile, enemy, time);
          break; // 弹幕已销毁，跳出内层循环
        }
      }
    }
  }
  
  /**
   * 检测玩家与敌人的碰撞（基于攻击范围和攻击状态）
   * @param {number} time - 当前游戏时间
   */
  checkPlayerEnemyCollisions(time) {
    // 获取所有敌人（包括精英怪）
    const enemies = this.enemyManager.getEnemies();
    
    // 遍历所有敌人，检测攻击伤害
    for (const enemy of enemies) {
      if (!enemy.active) continue;
      
      // 计算与玩家的距离
      const distanceToPlayer = Phaser.Math.Distance.Between(
        enemy.sprite.x, enemy.sprite.y,
        this.player.sprite.x, this.player.sprite.y
      );
      
      // 判定条件：
      // 1. 怪物正在攻击中
      // 2. 玩家在怪物的攻击范围内
      // 3. 本次攻击尚未造成伤害（防止单次攻击多次伤害）
      if (enemy.isAttacking && 
          distanceToPlayer <= enemy.attackRange && 
          !enemy.hasDealtDamageThisAttack) {
        this.handlePlayerEnemyCollision(this.player, enemy, time);
        enemy.hasDealtDamageThisAttack = true; // 标记本次攻击已造成伤害
      }
    }
  }
  
  /**
   * 检测敌人与召唤物的碰撞（敌人攻击召唤物）
   * @param {number} time - 当前游戏时间
   */
  checkSummonEnemyCollisions(time) {
    // 检查是否有召唤管理器
    if (!this.scene.summonManager) return;
    
    const summons = this.scene.summonManager.getAliveSummons();
    if (summons.length === 0) return;
    
    const enemies = this.enemyManager.getEnemies();
    
    for (const enemy of enemies) {
      if (!enemy.active || !enemy.isAttacking) continue;
      
      // 检查敌人当前攻击目标是否为召唤物
      const targetSummon = enemy.currentAttackTarget;
      if (!targetSummon || !targetSummon.isAlive) continue;
      
      // 计算与目标召唤物的距离
      const distanceToSummon = Phaser.Math.Distance.Between(
        enemy.sprite.x, enemy.sprite.y,
        targetSummon.sprite.x, targetSummon.sprite.y
      );
      
      // 判定条件：在攻击范围内且尚未造成伤害
      if (distanceToSummon <= enemy.attackRange && !enemy.hasDealtDamageThisAttack) {
        // 对召唤物造成伤害
        const damage = GameConfig.ENEMY.DAMAGE || 10;
        targetSummon.takeDamage(damage);
        enemy.hasDealtDamageThisAttack = true;
        
        // console.log(`[CollisionManager] 敌人攻击召唤物, 造成 ${damage} 伤害`);
      }
    }
  }
  
  /**
   * 处理敌人死亡逻辑 (击杀统计、掉落、移除)
   * @param {Enemy|EliteEnemy} enemy 
   */
  handleEnemyDeath(enemy) {
      if (this.gameStateManager) {
          this.gameStateManager.addKill();
      }
      
      // 根据敌人类型决定掉落
      const isElite = enemy.isElite;
      const expValue = isElite ? 50 : 10; // 精英怪5倍经验
      const stoneValue = isElite ? 30 : 10; // 精英怪3倍灵石
      const stoneDropChance = isElite ? 1.0 : 0.5; // 精英怪100%掉落灵石
      
      // 生成经验球
      if (this.dropManager) {
          this.dropManager.spawnExpOrb(enemy.sprite.x, enemy.sprite.y, expValue);
          
          // 掉落灵石
          if (Math.random() < stoneDropChance) {
              this.dropManager.spawnSpiritStone(enemy.sprite.x, enemy.sprite.y, stoneValue);
          }
          
          // 精英怪额外掉落多个经验球（散开效果）
          if (isElite) {
              for (let i = 0; i < 3; i++) {
                  const offsetX = (Math.random() - 0.5) * 60;
                  const offsetY = (Math.random() - 0.5) * 60;
                  this.dropManager.spawnExpOrb(
                      enemy.sprite.x + offsetX, 
                      enemy.sprite.y + offsetY, 
                      20
                  );
              }
          }
      }

      this.enemyManager.removeEnemy(enemy);
      
      // 通知波次管理器
      if (this.scene.waveManager) {
          this.scene.waveManager.onEnemyKilled();
      }
  }

  /**
   * 处理弹幕与敌人的碰撞
   * @param {Projectile} projectile - 弹幕实例
   * @param {Enemy} enemy - 敌人实例
   * @param {number} time - 当前游戏时间
   */
  handleProjectileEnemyCollision(projectile, enemy, time) {
    // 检查是否是 Boss 发射的投射物，Boss 子弹不伤怪物
    if (projectile.isBossProjectile) {
        return;
    }

    // 检查弹幕配置的特殊效果
    const config = projectile.config;

    // 处理持续伤害 (DOT) 逻辑
    if (config && config.TICK_RATE) {
        const lastHitTime = projectile.hitTracker.get(enemy) || 0;
        if (time - lastHitTime < config.TICK_RATE) {
            return; // 尚未到达下一次伤害时间
        }
        // 更新上次伤害时间
        projectile.hitTracker.set(enemy, time);
    }

    // 对敌人造成伤害
    // 注意: 伤害已在弹幕创建时根据境界属性计算好，这里直接使用
    const finalDamage = projectile.damage;
    const isKilled = enemy.takeDamage(finalDamage);
    
    // 伤害飘字
    if (this.floatingTextManager) {
        // 模拟暴击 (20% 几率)
        const isCrit = Math.random() < 0.2;
        const displayDamage = isCrit ? Math.floor(finalDamage * 1.5) : finalDamage;
        const color = isCrit ? '#ff0000' : '#ffffff';
        const size = isCrit ? 30 : 20;
        
        this.floatingTextManager.showText(
            enemy.sprite.x, 
            enemy.sprite.y - 20, 
            displayDamage.toString(), 
            color,
            size
        );
    }

    // 销毁弹幕逻辑（支持穿透）
    // 如果是持续伤害类型 (TICK_RATE)，则不销毁，除非生命周期结束 (由 Projectile update 处理)
    if (config && config.TICK_RATE) {
        // Do nothing, keep alive
    } else {
        if (projectile.pierceCount > 0) {
            projectile.pierceCount--;
        } else {
            projectile.destroy();
            this.projectileManager.removeProjectile(projectile);
        }
    }
    
    // 如果敌人被击杀，增加击杀数并从管理器中移除
    if (isKilled) {
      this.handleEnemyDeath(enemy);
      return; // 敌人已死，后续效果不再触发
    }

    // 触发其他特殊效果（如火球爆炸）
    if (config) {
        if (config.ID === GameConfig.SKILLS.FIRE.ID) {
            // 火球爆炸：对周围敌人造成伤害
            this.handleFireballExplosion(projectile, time);
        }
    }
  }

  handleFireballExplosion(projectile, time) {
      const config = projectile.config;
      const radius = config.EXPLOSION_RADIUS || 60;
      
      // 屏幕震动 (支持从 Config 中读取震动参数，例如融合技增强)
      const shakeIntensity = config.SHAKE_INTENSITY || 0.01;
      const shakeDuration = config.SHAKE_DURATION || 200;
      this.scene.cameras.main.shake(shakeDuration, shakeIntensity);

      // 简单的爆炸视觉效果 (可选)
      const explosion = this.scene.add.circle(projectile.sprite.x, projectile.sprite.y, radius, 0xFF4500, 0.5);
      this.scene.tweens.add({
          targets: explosion,
          alpha: 0,
          scale: 1.5,
          duration: 200,
          onComplete: () => explosion.destroy()
      });

      // 检测爆炸范围内的敌人
      const enemies = this.enemyManager.enemies;
      for (let i = enemies.length - 1; i >= 0; i--) {
          const enemy = enemies[i];
          const dist = Phaser.Math.Distance.Between(projectile.sprite.x, projectile.sprite.y, enemy.sprite.x, enemy.sprite.y);
          
          if (dist <= radius) {
              const isKilled = enemy.takeDamage(projectile.damage); // 爆炸造成等额伤害? 或者系数
              if (isKilled) {
                  this.handleEnemyDeath(enemy);
              }
          }
      }
  }

  checkPlayerDropCollisions() {
      if (!this.dropManager) return;

      const drops = this.dropManager.getDrops();
      
      // 使用倒序遍历，因为收集时会修改 drop 状态
      // 但这里我们不直接从数组移除，只是标记收集
      for (let i = drops.length - 1; i >= 0; i--) {
          const drop = drops[i];
          if (drop.isCollected) continue;

          // 使用物理重叠或者距离
          if (this.scene.physics.overlap(this.player.sprite, drop.sprite)) {
              drop.collect();
              
              // 处理不同类型的掉落物
              if (drop.constructor.name === 'ExpOrb') {
                  if (this.gameStateManager) {
                      this.gameStateManager.addExp(drop.value);
                  }
              } else if (drop.constructor.name === 'SpiritStone') {
                  // 收集灵石，直接存入全局管理器
                  realmManager.addSpiritStones(drop.value);
                  
                  // 触发 UI 灵石飞行动画
                  if (this.scene.uiManager) {
                      // 将世界坐标转换为屏幕坐标
                      const camera = this.scene.cameras.main;
                      const screenX = drop.sprite.x - camera.scrollX;
                      const screenY = drop.sprite.y - camera.scrollY;
                      this.scene.uiManager.addSpiritStones(drop.value, screenX, screenY);
                  }
                  
                  // 飘字提示
                  if (this.floatingTextManager) {
                      this.floatingTextManager.showText(
                          this.player.sprite.x, 
                          this.player.sprite.y - 40, 
                          `+${drop.value} 灵石`, 
                          '#FFD700', 
                          16
                      );
                  }
              }
          }
      }
  }

  /**
   * 检测玩家与 Boss 召唤点的碰撞
   */
  checkPlayerBossSpawnPointCollision() {
      const waveManager = this.scene.waveManager;
      if (!waveManager || !waveManager.bossSpawnPoint) return;

      const point = waveManager.bossSpawnPoint;
      
      // 使用物理重叠检测
      // BossSpawnPoint 是一个 Container，且开启了 Arcade Physics
      if (this.scene.physics.overlap(this.player.sprite, point)) {
          waveManager.onBossSpawnPointReached();
      }
  }

  
  /**
   * 处理玩家与敌人的碰撞
   * @param {Player} player - 玩家实例
   * @param {Enemy|EliteEnemy} enemy - 敌人实例
   * @param {number} time - 当前游戏时间
   */
  handlePlayerEnemyCollision(player, enemy, time) {
    // 检查玩家是否处于无敌状态
    if (player.isInvincible) {
      return;
    }
    
    // 播放怪物攻击动画
    if (enemy.playAttackAnimation) {
      enemy.playAttackAnimation();
    }
    
    // 根据敌人类型决定伤害值
    const damage = enemy.isElite 
      ? GameConfig.ELITE_ENEMY.DAMAGE 
      : GameConfig.ENEMY.DAMAGE;
    
    // 对玩家造成伤害
    player.takeDamage(damage, time);
    
    // 击退敌人
    enemy.knockback(player.sprite.x, player.sprite.y, time);
  }
  
  /**
   * 检测 Boss 子弹与玩家的碰撞
   * @param {number} time - 当前游戏时间
   */
  checkBossProjectilePlayerCollisions(time) {
    // 检查是否有 BossManager
    if (!this.scene.bossManager) return;
    
    const bossProjectiles = this.scene.bossManager.getBossProjectiles();
    if (!bossProjectiles || bossProjectiles.length === 0) return;
    
    // 检查玩家是否无敌或死亡
    if (this.player.isInvincible || this.player.isDead) return;
    
    for (let i = bossProjectiles.length - 1; i >= 0; i--) {
      const projectile = bossProjectiles[i];
      
      // 注意：SpineProjectile 类没有 .active 属性，只有 .isDestroyed
      // 我们已经给 SpineProjectile 增加了 .active getter，但为了保险也检查 .isDestroyed
      if (!projectile || projectile.isDestroyed) continue;
      
      // 获取投射物位置
      const projX = projectile.x;
      const projY = projectile.y;
      const projRadius = projectile.radius || 30;
      
      // 计算与玩家的距离
      const dist = Phaser.Math.Distance.Between(
        projX, projY,
        this.player.sprite.x, this.player.sprite.y
      );
      
      const playerRadius = GameConfig.PLAYER.RADIUS || 20;
      
      if (dist < projRadius + playerRadius) {
        this.handleBossProjectileHit(projectile, time);
      }
    }
  }
  
  /**
   * 处理 Boss 子弹命中玩家
   * @param {*} projectile - Boss 子弹
   * @param {number} time - 当前时间
   */
  handleBossProjectileHit(projectile, time) {
    // 获取伤害值
    const damage = (projectile.config && projectile.config.damage) 
      ? projectile.config.damage 
      : GameConfig.BOSS.DRAGON.DRAGON_BREATH.DAMAGE;
    
    // 对玩家造成伤害
    this.player.takeDamage(damage, time);
    
    // 显示伤害数字
    if (this.floatingTextManager) {
      this.floatingTextManager.showText(
        this.player.sprite.x,
        this.player.sprite.y - 40,
        damage.toString(),
        '#ff4444',
        26
      );
    }
    
    // 销毁子弹
    if (projectile.destroy) {
      projectile.destroy();
    }
    
    // 从 BossManager 移除
    if (this.scene.bossManager) {
      this.scene.bossManager.removeBossProjectile(projectile);
    }
  }
  
  /**
   * 检测玩家投射物与 Boss 的碰撞
   * @param {number} time - 当前游戏时间
   */
  checkProjectileBossCollisions(time) {
    // 检查是否有 BossManager 和活跃的 Boss
    if (!this.scene.bossManager) return;
    
    const boss = this.scene.bossManager.getActiveBoss();
    if (!boss || !boss.active) return;
    
    // 检查所有玩家投射物
    const projectiles = this.projectileManager.projectiles;
    const spineProjectiles = this.projectileManager.spineProjectiles || [];
    const allProjectiles = [...projectiles, ...spineProjectiles];
    
    for (let i = allProjectiles.length - 1; i >= 0; i--) {
      const projectile = allProjectiles[i];
      
      if (!projectile || projectile.isDestroyed) continue;
      
      // 跳过 Boss 自己的子弹
      if (projectile.isBossProjectile) continue;
      
      // 获取投射物位置
      let projX, projY, projRadius;
      
      if (projectile.sprite) {
        projX = projectile.sprite.x;
        projY = projectile.sprite.y;
        projRadius = projectile.radius || 15;
      } else {
        projX = projectile.x;
        projY = projectile.y;
        projRadius = projectile.radius || 15;
      }
      
      // 计算与 Boss 的距离
      const dist = Phaser.Math.Distance.Between(
        projX, projY,
        boss.x, boss.y
      );
      
      if (dist < projRadius + boss.radius) {
        this.handleProjectileBossCollision(projectile, boss, time);
      }
    }
  }
  
  /**
   * 处理玩家投射物与 Boss 的碰撞
   * @param {*} projectile - 玩家投射物
   * @param {Boss} boss - Boss 实例
   * @param {number} time - 当前时间
   */
  handleProjectileBossCollision(projectile, boss, time) {
    // 对 Boss 造成伤害
    const damage = projectile.damage || 10;
    const isKilled = boss.takeDamage(damage);
    
    // 处理弹幕穿透或销毁
    if (projectile.config && projectile.config.TICK_RATE) {
      // 持续伤害类型，不销毁
    } else {
      if (projectile.pierceCount && projectile.pierceCount > 0) {
        projectile.pierceCount--;
      } else {
        projectile.destroy();
        this.projectileManager.removeProjectile(projectile);
      }
    }
    
    // 如果 Boss 被击杀，触发击除事件
    if (isKilled) {
      // Boss 死亡处理已在 Boss.die() 和 BossManager.onBossKilled() 中处理
      this.gameStateManager.addKill();
    }
    
    // 火球爆炸效果
    if (projectile.config && projectile.config.ID === GameConfig.SKILLS.FIRE.ID) {
      this.handleFireballExplosionOnBoss(projectile, boss, time);
    }
  }
  
  /**
   * 处理火球在 Boss 身上爆炸
   * @param {*} projectile 
   * @param {Boss} boss 
   * @param {number} time 
   */
  handleFireballExplosionOnBoss(projectile, boss, time) {
    const config = projectile.config;
    const radius = config.EXPLOSION_RADIUS || 60;
    
    // 屏幕震动
    const shakeIntensity = config.SHAKE_INTENSITY || 0.01;
    const shakeDuration = config.SHAKE_DURATION || 200;
    this.scene.cameras.main.shake(shakeDuration, shakeIntensity);
    
    // 爆炸视觉效果
    const projX = projectile.sprite ? projectile.sprite.x : projectile.x;
    const projY = projectile.sprite ? projectile.sprite.y : projectile.y;
    
    const explosion = this.scene.add.circle(projX, projY, radius, 0xFF4500, 0.5);
    this.scene.tweens.add({
      targets: explosion,
      alpha: 0,
      scale: 1.5,
      duration: 200,
      onComplete: () => explosion.destroy()
    });
  }
}
