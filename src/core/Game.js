/**
 * 游戏核心类
 * 负责游戏主循环、画布管理、碰撞检测和游戏状态管理
 */
import Tank from './Tank.js';
import Enemy from './Enemy.js';
import Projectile from './Projectile.js';
import Prop from './Prop.js';
import Level from './Level.js';

class Game {
  constructor(canvas, updateCallback) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.updateCallback = updateCallback;
    this.width = canvas.width;
    this.height = canvas.height;
    
    // 游戏状态
    this.score = 0;
    this.lives = 3;
    this.playerHealth = 10; // 玩家生命值
    this.level = 1;
    this.gameOver = false;
    this.isPaused = false;
    this.levelComplete = false; // 过关状态
    
    // 游戏元素
    this.player = null;
    this.enemies = [];
    this.projectiles = [];
    this.props = [];
    this.currentLevel = null;
    
    // 分数变化动画
    this.scorePopups = [];
    
    // 键盘状态
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false,
      space: false
    };
    
    // 游戏循环
    this.lastTime = 0;
    this.animationId = null;
    
    // 初始化键盘事件监听
    this.initKeyboardListeners();
  }
  
  /**
   * 初始化键盘事件监听
   */
  initKeyboardListeners() {
    document.addEventListener('keydown', (e) => {
      switch(e.key) {
        case 'w':
        case 'W':
        case 'ArrowUp':
          this.keys.up = true;
          break;
        case 's':
        case 'S':
        case 'ArrowDown':
          this.keys.down = true;
          break;
        case 'a':
        case 'A':
        case 'ArrowLeft':
          this.keys.left = true;
          break;
        case 'd':
        case 'D':
        case 'ArrowRight':
          this.keys.right = true;
          break;
        case ' ': // 空格键
          this.keys.space = true;
          break;
      }
    });
    
    document.addEventListener('keyup', (e) => {
      switch(e.key) {
        case 'w':
        case 'W':
        case 'ArrowUp':
          this.keys.up = false;
          break;
        case 's':
        case 'S':
        case 'ArrowDown':
          this.keys.down = false;
          break;
        case 'a':
        case 'A':
        case 'ArrowLeft':
          this.keys.left = false;
          break;
        case 'd':
        case 'D':
        case 'ArrowRight':
          this.keys.right = false;
          break;
        case ' ': // 空格键
          this.keys.space = false;
          break;
      }
    });
  }
  
  /**
   * 开始游戏
   */
  start() {
    this.gameOver = false;
    this.lastTime = performance.now();
    
    // 初始化当前关卡
    this.currentLevel = new Level(this.level);
    
    // 初始化玩家
    this.initPlayer();
    
    // 生成初始敌人
    this.spawnEnemies();
    
    this.animationId = requestAnimationFrame(this.gameLoop.bind(this));
  }
  
  /**
   * 重新开始游戏
   */
  restart() {
    this.score = 0;
    this.lives = 3;
    this.playerHealth = 10;
    this.level = 1;
    this.gameOver = false;
    this.isPaused = false;
    this.levelComplete = false;
    this.enemies = [];
    this.projectiles = [];
    this.props = [];
    this.scorePopups = [];
    
    // 重新初始化玩家
    this.initPlayer();
    
    // 重新开始游戏循环
    this.start();
  }
  
  /**
   * 初始化玩家
   */
  initPlayer() {
    this.player = new Tank(this.width / 2, this.height - 50, 0, 5, 1, this.playerHealth);
  }
  
  /**
   * 游戏主循环
   * @param {number} currentTime - 当前时间
   */
  gameLoop(currentTime) {
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    
    // 检查是否暂停
    if (!this.isPaused) {
      // 更新游戏状态
      this.update(deltaTime);
      
      // 渲染游戏
      this.render();
    }
    
    // 检查游戏是否结束
    if (!this.gameOver) {
      this.animationId = requestAnimationFrame(this.gameLoop.bind(this));
    }
  }
  
  /**
   * 暂停游戏
   */
  pause() {
    this.isPaused = true;
  }
  
  /**
   * 继续游戏
   */
  resume() {
    this.isPaused = false;
    this.lastTime = performance.now();
  }
  
  /**
   * 结束游戏
   */
  end() {
    this.gameOver = true;
  }
  
  /**
   * 更新游戏状态
   * @param {number} deltaTime - 时间增量
   */
  update(deltaTime) {
    // 更新玩家
    if (this.player) {
      this.player.update(this.keys, this);
    }
    
    // 更新敌人
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(this);
    }
    
    // 更新子弹
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const projectile = this.projectiles[i];
      projectile.update(deltaTime);
      
      // 检查子弹是否超出边界
      if (projectile.x < 0 || projectile.x > this.width || projectile.y < 0 || projectile.y > this.height) {
        this.projectiles.splice(i, 1);
        continue;
      }
      
      // 检查子弹是否击中玩家
      if (this.player && projectile.owner !== 'player' && this.checkCollision(projectile, this.player)) {
        // 被击中一次生命值减2
        this.player.health -= 2;
        this.playerHealth = this.player.health;
        this.projectiles.splice(i, 1);
        
        // 生命值归零，失去一条命
        if (this.player.health <= 0) {
          this.lives--;
          if (this.lives <= 0) {
            this.gameOver = true;
          } else {
            // 失去一条命后，生命值重置为10
            this.playerHealth = 10;
            this.initPlayer();
          }
        }
      }
      
      // 检查子弹是否击中敌人
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const enemy = this.enemies[j];
        if (projectile.owner === 'player' && this.checkCollision(projectile, enemy)) {
          // 敌方坦克每被击中一次，生命值固定减少2点
          enemy.health -= 2;
          // 玩家坦克每成功击中一次敌方坦克，游戏分数增加2分
          this.score += 2;
          // 检查是否触发生命奖励（分数累计达到或超过10分）
          this.checkLifeReward();
          this.projectiles.splice(i, 1);
          break;
        }
      }
    }
    
    // 检测坦克碰撞系统
    // 1. 玩家坦克与敌方坦克之间的碰撞
    // 2. 敌方坦克之间的相互碰撞
    this.handleTankCollisions();
    
    // 检查敌人是否死亡并处理
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      // 生命值减少至0时，触发炸毁动画效果
      if (enemy.health <= 0) {
        // 添加分数变化动画
        this.scorePopups.push({
          x: enemy.x + enemy.width / 2,
          y: enemy.y,
          value: enemy.points,
          opacity: 1,
          startTime: performance.now()
        });
        this.score += enemy.points;
        // 炸毁动画效果（创建爆炸粒子）
        this.createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
        // 生成道具
        this.spawnProp(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
        // 敌人从游戏场景中彻底移除
        this.enemies.splice(i, 1);
      }
    }
    
    // 检查是否所有敌人都被消灭 - 过关
    if (this.enemies.length === 0 && !this.levelComplete) {
      this.levelComplete = true;
      // 延迟一下再进入下一关，让玩家看到过关提示
      setTimeout(() => {
        this.level++;
        this.levelComplete = false;
        // 加载下一关
        import('./Level.js').then(({ default: Level }) => {
          this.currentLevel = new Level(this.level);
          this.spawnEnemies();
        });
      }, 2000);
    }
    
    // 更新道具
    for (let i = this.props.length - 1; i >= 0; i--) {
      const prop = this.props[i];
      prop.update(deltaTime);
      
      // 检查道具是否被玩家拾取
      if (this.player && this.checkCollision(prop, this.player)) {
        prop.applyEffect(this.player);
        this.props.splice(i, 1);
      }
      
      // 检查道具是否过期
      if (prop.lifetime <= 0) {
        this.props.splice(i, 1);
      }
    }
    
    // 更新游戏状态回调
    if (this.updateCallback) {
      this.updateCallback({
        score: this.score,
        lives: this.lives,
        playerHealth: this.playerHealth,
        level: this.level,
        gameOver: this.gameOver,
        levelComplete: this.levelComplete
      });
    }
  }
  
  /**
   * 渲染游戏
   */
  render() {
    // 清空画布
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // 渲染玩家
    if (this.player) {
      this.player.render(this.ctx);
    }
    
    // 渲染敌人
    this.enemies.forEach(enemy => {
      enemy.render(this.ctx);
    });
    
    // 渲染子弹
    this.projectiles.forEach(projectile => {
      projectile.render(this.ctx);
    });
    
    // 渲染道具
    this.props.forEach(prop => {
      prop.render(this.ctx);
    });
    
    // 渲染分数变化动画
    this.renderScorePopups();
    
    // 渲染敌人生命值显示
    this.renderEnemyHealth();
    
    // 渲染爆炸效果
    this.renderExplosions();
    
    // 渲染过关提示
    if (this.levelComplete) {
      this.renderLevelComplete();
    }
  }
  
  /**
   * 渲染分数变化动画
   */
  renderScorePopups() {
    const currentTime = performance.now();
    for (let i = this.scorePopups.length - 1; i >= 0; i--) {
      const popup = this.scorePopups[i];
      const elapsed = (currentTime - popup.startTime) / 1000;
      
      // 动画持续1秒
      if (elapsed > 1) {
        this.scorePopups.splice(i, 1);
        continue;
      }
      
      // 计算透明度（1秒内从1到0）
      popup.opacity = 1 - elapsed;
      
      // 向上移动
      const y = popup.y - elapsed * 30;
      
      // 绘制分数
      this.ctx.save();
      this.ctx.font = 'bold 20px Arial';
      this.ctx.fillStyle = `rgba(255, 255, 0, ${popup.opacity})`;
      this.ctx.textAlign = 'center';
      this.ctx.fillText('+' + popup.value, popup.x, y);
      this.ctx.restore();
    }
  }
  
  /**
   * 渲染过关提示
   */
  renderLevelComplete() {
    this.ctx.save();
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    this.ctx.font = 'bold 48px Arial';
    this.ctx.fillStyle = '#0f0';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('过关成功!', this.width / 2, this.height / 2);
    
    this.ctx.font = '24px Arial';
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText('准备进入第 ' + (this.level + 1) + ' 关...', this.width / 2, this.height / 2 + 50);
    this.ctx.restore();
  }
  
  /**
   * 检查碰撞
   * @param {Object} obj1 - 第一个对象
   * @param {Object} obj2 - 第二个对象
   * @returns {boolean} - 是否碰撞
   */
  checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
  }
  
  /**
   * 生成敌人
   */
  spawnEnemies() {
    if (this.currentLevel) {
      for (let i = 0; i < this.currentLevel.enemyCount; i++) {
        const config = this.currentLevel.getEnemyConfig(i);
        const enemy = new Enemy(
          config.x, 
          config.y, 
          config.angle, 
          config.speed, 
          config.firepower, 
          config.health, 
          this.level,
          config.points
        );
        this.enemies.push(enemy);
      }
    } else {
      // 后备方案，当Level类未加载时使用默认敌人
      const enemyCount = 3 + this.level;
      for (let i = 0; i < enemyCount; i++) {
        const x = 50 + (i % 5) * 150;
        const y = 50 + Math.floor(i / 5) * 100;
        const enemy = new Enemy(x, y, Math.PI, 3, 1, 50, this.level);
        this.enemies.push(enemy);
      }
    }
  }
  
  /**
   * 添加子弹
   * @param {Object} projectile - 子弹对象
   */
  addProjectile(projectile) {
    this.projectiles.push(projectile);
  }
  
  /**
   * 添加道具
   * @param {Object} prop - 道具对象
   */
  addProp(prop) {
    this.props.push(prop);
  }
  
  /**
   * 生成道具
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   */
  spawnProp(x, y) {
    const propTypes = ['health', 'speed', 'firepower'];
    const type = propTypes[Math.floor(Math.random() * propTypes.length)];
    const prop = new Prop(x, y, type);
    this.addProp(prop);
  }
  
  /**
   * 检测坦克碰撞系统
   * 1. 玩家坦克与敌方坦克之间的碰撞
   * 2. 敌方坦克之间的相互碰撞
   */
  handleTankCollisions() {
    if (!this.player) return;
    
    // 检测玩家坦克与敌方坦克之间的碰撞
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (this.checkCollision(this.player, enemy)) {
        // 碰撞发生后坦克立即从游戏场景中移除
        // 敌方坦克被碰撞销毁后，其剩余生命值全额累加到玩家分数
        this.score += enemy.health;
        // 碰撞发生时玩家生命值减少1点
        this.player.health -= 1;
        this.playerHealth = this.player.health;
        // 炸毁动画效果
        this.createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
        // 移除敌方坦克
        this.enemies.splice(i, 1);
        
        // 检查玩家生命值
        if (this.player.health <= 0) {
          this.lives--;
          if (this.lives <= 0) {
            this.gameOver = true;
          } else {
            this.playerHealth = 10;
            this.initPlayer();
          }
        }
      }
    }
    
    // 检测敌方坦克之间的相互碰撞
    for (let i = 0; i < this.enemies.length; i++) {
      for (let j = i + 1; j < this.enemies.length; j++) {
        if (this.checkCollision(this.enemies[i], this.enemies[j])) {
          // 碰撞发生后坦克立即从游戏场景中移除
          // 剩余生命值全额累加到玩家分数
          this.score += this.enemies[i].health + this.enemies[j].health;
          // 炸毁动画效果
          this.createExplosion(this.enemies[i].x + this.enemies[i].width / 2, this.enemies[i].y + this.enemies[i].height / 2);
          this.createExplosion(this.enemies[j].x + this.enemies[j].width / 2, this.enemies[j].y + this.enemies[j].height / 2);
          // 移除两个碰撞的坦克
          this.enemies.splice(j, 1);
          this.enemies.splice(i, 1);
          // 调整索引
          i--;
          break;
        }
      }
    }
  }
  
  /**
   * 检查生命奖励
   * 当玩家分数累计达到或超过10分时，自动触发生命奖励机制
   * 消耗10分游戏分数，为玩家增加1点生命值
   */
  checkLifeReward() {
    if (this.score >= 10) {
      this.score -= 10;
      this.lives++;
      // 播放生命奖励提示音效（暂未实现）
    }
  }
  
  /**
   * 创建爆炸效果
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   */
  createExplosion(x, y) {
    // 简单的爆炸效果 - 可以在后续扩展为粒子系统
    // 这里添加一个临时的爆炸效果对象
    if (!this.explosions) {
      this.explosions = [];
    }
    this.explosions.push({
      x, y,
      radius: 5,
      maxRadius: 30,
      alpha: 1,
      startTime: performance.now()
    });
  }
  
  /**
   * 渲染爆炸效果
   */
  renderExplosions() {
    if (!this.explosions) return;
    
    const currentTime = performance.now();
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const explosion = this.explosions[i];
      const elapsed = (currentTime - explosion.startTime) / 1000;
      
      if (elapsed > 0.5) {
        this.explosions.splice(i, 1);
        continue;
      }
      
      // 更新爆炸效果
      explosion.radius = explosion.maxRadius * (elapsed / 0.5);
      explosion.alpha = 1 - (elapsed / 0.5);
      
      // 绘制爆炸效果
      this.ctx.beginPath();
      this.ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255, 100, 0, ${explosion.alpha})`;
      this.ctx.fill();
      this.ctx.closePath();
    }
  }
  
  /**
   * 渲染敌人生命值显示
   * 在每个敌方坦克模型正上方显示生命值
   * 采用白色粗体数字，字体大小不小于24px
   */
  renderEnemyHealth() {
    this.ctx.font = 'bold 24px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#fff';
    
    this.enemies.forEach(enemy => {
      // 在敌方坦克正上方显示生命值
      const textX = enemy.x + enemy.width / 2;
      const textY = enemy.y - 10;
      this.ctx.fillText(enemy.health, textX, textY);
    });
  }
}

export default Game;