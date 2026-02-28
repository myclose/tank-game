/**
 * 敌人类
 * 实现敌人坦克的AI、移动和射击
 */
import Projectile from './Projectile.js';

class Enemy {
  constructor(x, y, angle, speed, firepower, health, level, points = 100) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = speed;
    this.firepower = firepower;
    this.health = health;
    this.maxHealth = health;
    this.width = 40;
    this.height = 40;
    this.lastShotTime = 0;
    this.shotCooldown = 1.0;
    this.level = level;
    this.points = points;
    this.moveTimer = 0;
    this.moveInterval = 2.0;
    this.direction = Math.floor(Math.random() * 4);
  }
  
  /**
   * 更新敌人状态
   * @param {Object} game - 游戏实例
   */
  update(game) {
    const currentTime = performance.now() / 1000;
    
    // 移动逻辑
    this.moveTimer += 1/60; // 假设60fps
    if (this.moveTimer > this.moveInterval) {
      this.moveTimer = 0;
      this.direction = Math.floor(Math.random() * 4);
    }
    
    // 根据方向移动
    let moveX = 0;
    let moveY = 0;
    
    switch(this.direction) {
      case 0: // 上
        moveY = -this.speed;
        this.angle = 0;
        break;
      case 1: // 右
        moveX = this.speed;
        this.angle = Math.PI * 0.5;
        break;
      case 2: // 下
        moveY = this.speed;
        this.angle = Math.PI;
        break;
      case 3: // 左
        moveX = -this.speed;
        this.angle = Math.PI * 1.5;
        break;
    }
    
    // 更新位置
    this.x += moveX;
    this.y += moveY;
    
    // 边界检查
    this.x = Math.max(0, Math.min(game.width - this.width, this.x));
    this.y = Math.max(0, Math.min(game.height - this.height, this.y));
    
    // 射击逻辑
    if (currentTime - this.lastShotTime > this.shotCooldown) {
      this.shoot(game);
      this.lastShotTime = currentTime;
    }
    
    // 简单的AI：如果玩家在视野范围内，朝向玩家
    if (game.player) {
      const dx = game.player.x + game.player.width / 2 - (this.x + this.width / 2);
      const dy = game.player.y + game.player.height / 2 - (this.y + this.height / 2);
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // 如果玩家在200像素范围内，朝向玩家
      if (distance < 200) {
        if (Math.abs(dx) > Math.abs(dy)) {
          // 左右方向
          if (dx > 0) {
            this.angle = Math.PI * 0.5; // 右
          } else {
            this.angle = Math.PI * 1.5; // 左
          }
        } else {
          // 上下方向
          if (dy > 0) {
            this.angle = Math.PI; // 下
          } else {
            this.angle = 0; // 上
          }
        }
      }
    }
  }
  
  /**
   * 射击
   * @param {Object} game - 游戏实例
   */
  shoot(game) {
    const projectile = new Projectile(
      this.x + this.width / 2 - 2.5,
      this.y + this.height / 2 - 2.5,
      this.angle,
      8,
      this.firepower,
      'enemy'
    );
    game.addProjectile(projectile);
  }
  
  /**
   * 渲染敌人
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    ctx.save();
    
    // 移动到敌人中心
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    
    // 旋转敌人
    ctx.rotate(this.angle);
    
    // 绘制敌人车身
    ctx.fillStyle = '#f00';
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    
    // 绘制敌人炮管
    ctx.fillStyle = '#333';
    ctx.fillRect(-5, -2.5, 20, 5);
    
    // 绘制敌人轮子
    ctx.fillStyle = '#666';
    ctx.fillRect(-20, -15, 5, 30);
    ctx.fillRect(15, -15, 5, 30);
    
    // 绘制生命值条
    ctx.restore();
    ctx.fillStyle = '#444';
    ctx.fillRect(this.x, this.y - 10, this.width, 5);
    ctx.fillStyle = '#f00';
    ctx.fillRect(this.x, this.y - 10, (this.health / this.maxHealth) * this.width, 5);
  }
  
  /**
   * 受到伤害
   * @param {number} damage - 伤害值
   */
  takeDamage(damage) {
    this.health = Math.max(0, this.health - damage);
  }
}

export default Enemy;