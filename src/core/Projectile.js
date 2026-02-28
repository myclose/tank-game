/**
 * 子弹类
 * 实现子弹的飞行、碰撞检测和生命周期管理
 */
class Projectile {
  constructor(x, y, angle, speed, damage, owner) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = speed;
    this.damage = damage;
    this.owner = owner; // 'player' or 'enemy'
    this.width = 5;
    this.height = 5;
    this.lifetime = 3.0; // 子弹生命周期（秒）
  }
  
  /**
   * 更新子弹状态
   * @param {number} deltaTime - 时间增量
   */
  update(deltaTime) {
    // 更新位置
    this.x += Math.sin(this.angle) * this.speed;
    this.y -= Math.cos(this.angle) * this.speed;
    
    // 减少生命周期
    this.lifetime -= deltaTime;
  }
  
  /**
   * 渲染子弹
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    ctx.fillStyle = this.owner === 'player' ? '#0f0' : '#f00';
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
  
  /**
   * 检查子弹是否过期
   * @returns {boolean} - 是否过期
   */
  isExpired() {
    return this.lifetime <= 0;
  }
}

export default Projectile;