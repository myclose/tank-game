/**
 * 道具类
 * 实现道具的生成、效果和生命周期管理
 */
class Prop {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; // 'health', 'speed', 'firepower'
    this.width = 30;
    this.height = 30;
    this.lifetime = 10.0; // 道具生命周期（秒）
    this.animationTimer = 0;
  }
  
  /**
   * 更新道具状态
   * @param {number} deltaTime - 时间增量
   */
  update(deltaTime) {
    // 减少生命周期
    this.lifetime -= deltaTime;
    
    // 动画效果
    this.animationTimer += deltaTime;
  }
  
  /**
   * 应用道具效果
   * @param {Object} tank - 坦克对象
   */
  applyEffect(tank) {
    switch(this.type) {
      case 'health':
        tank.heal(50);
        break;
      case 'speed':
        tank.increaseSpeed(2);
        break;
      case 'firepower':
        tank.increaseFirepower(1);
        break;
    }
  }
  
  /**
   * 渲染道具
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    // 计算动画偏移
    const offset = Math.sin(this.animationTimer * 10) * 2;
    
    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2 + offset);
    
    // 根据类型绘制不同颜色的道具
    switch(this.type) {
      case 'health':
        ctx.fillStyle = '#0f0';
        break;
      case 'speed':
        ctx.fillStyle = '#0ff';
        break;
      case 'firepower':
        ctx.fillStyle = '#ff0';
        break;
    }
    
    // 绘制道具形状
    ctx.beginPath();
    ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制道具图标
    ctx.fillStyle = '#000';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    switch(this.type) {
      case 'health':
        ctx.fillText('+', 0, 2);
        break;
      case 'speed':
        ctx.fillText('S', 0, 2);
        break;
      case 'firepower':
        ctx.fillText('F', 0, 2);
        break;
    }
    
    ctx.restore();
  }
  
  /**
   * 检查道具是否过期
   * @returns {boolean} - 是否过期
   */
  isExpired() {
    return this.lifetime <= 0;
  }
}

export default Prop;