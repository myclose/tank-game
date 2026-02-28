/**
 * 坦克类
 * 实现玩家坦克的移动、射击和生命值管理
 */
import Projectile from './Projectile.js';

class Tank {
  constructor(x, y, angle, speed, firepower, health) {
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
    this.shotCooldown = 0.3;
  }
  
  /**
   * 更新坦克状态
   * @param {Object} keys - 键盘状态
   * @param {Object} game - 游戏实例
   */
  update(keys, game) {
    // 处理移动
    const currentTime = performance.now() / 1000;
    
    // 计算移动方向
    let moveX = 0;
    let moveY = 0;
    
    if (keys.up) {
      moveY = -this.speed;
      this.angle = 0; // 向上
    } else if (keys.down) {
      moveY = this.speed;
      this.angle = Math.PI; // 向下
    } else if (keys.left) {
      moveX = -this.speed;
      this.angle = Math.PI * 1.5; // 向左
    } else if (keys.right) {
      moveX = this.speed;
      this.angle = Math.PI * 0.5; // 向右
    }
    
    // 更新位置
    this.x += moveX;
    this.y += moveY;
    
    // 边界检查
    this.x = Math.max(0, Math.min(game.width - this.width, this.x));
    this.y = Math.max(0, Math.min(game.height - this.height, this.y));
    
    // 处理射击
    if (keys.space && currentTime - this.lastShotTime > this.shotCooldown) {
      this.shoot(game);
      this.lastShotTime = currentTime;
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
      10,
      this.firepower,
      'player'
    );
    game.addProjectile(projectile);
  }
  
  /**
   * 渲染坦克
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    ctx.save();
    
    // 移动到坦克中心
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    
    // 旋转坦克
    ctx.rotate(this.angle);
    
    // 绘制坦克车身
    ctx.fillStyle = '#00f';
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    
    // 绘制坦克炮管
    ctx.fillStyle = '#333';
    ctx.fillRect(-5, -2.5, 20, 5);
    
    // 绘制坦克轮子
    ctx.fillStyle = '#666';
    ctx.fillRect(-20, -15, 5, 30);
    ctx.fillRect(15, -15, 5, 30);
    
    // 绘制生命值条
    ctx.restore();
    ctx.fillStyle = '#444';
    ctx.fillRect(this.x, this.y - 10, this.width, 5);
    ctx.fillStyle = '#0f0';
    ctx.fillRect(this.x, this.y - 10, (this.health / this.maxHealth) * this.width, 5);
  }
  
  /**
   * 受到伤害
   * @param {number} damage - 伤害值
   */
  takeDamage(damage) {
    this.health = Math.max(0, this.health - damage);
  }
  
  /**
   * 恢复生命值
   * @param {number} amount - 恢复量
   */
  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }
  
  /**
   * 提升速度
   * @param {number} amount - 提升量
   */
  increaseSpeed(amount) {
    this.speed += amount;
  }
  
  /**
   * 提升火力
   * @param {number} amount - 提升量
   */
  increaseFirepower(amount) {
    this.firepower += amount;
  }
}

export default Tank;