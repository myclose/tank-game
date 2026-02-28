/**
 * 关卡类
 * 实现关卡的加载、管理和切换逻辑
 * 关卡难度公式：
 * - 敌人数量 = 3 + 关卡等级
 * - 敌人速度加成 = 关卡等级 × 0.5
 * - 敌人生命值加成 = 关卡等级 × 10
 */
class Level {
  constructor(levelNumber) {
    this.levelNumber = levelNumber;
    // 敌人数量 = 3 + 关卡等级（第1关4个）
    this.enemyCount = 3 + levelNumber;
    this.enemyTypes = this.getEnemyTypes();
    this.mapLayout = this.generateMapLayout();
  }
  
  /**
   * 获取敌人类型
   * @returns {Array} - 敌人类型数组
   */
  getEnemyTypes() {
    const types = [];
    // 根据关卡确定敌人类型
    // 第1-2关：基础敌人
    // 第3-4关：基础+快速敌人
    // 第5关及以上：基础+快速+重型敌人
    for (let i = 0; i < this.enemyCount; i++) {
      if (this.levelNumber <= 2) {
        types.push('basic'); // 基础敌人
      } else if (this.levelNumber <= 4) {
        types.push(Math.random() > 0.4 ? 'basic' : 'fast'); // 40%概率生成快速敌人
      } else {
        // 第5关及以上，各种类型敌人
        const rand = Math.random();
        if (rand > 0.6) {
          types.push('fast'); // 快速敌人
        } else if (rand > 0.3) {
          types.push('tank'); // 重型敌人
        } else {
          types.push('basic'); // 基础敌人
        }
      }
    }
    return types;
  }
  
  /**
   * 生成地图布局
   * @returns {Array} - 地图布局数组
   */
  generateMapLayout() {
    const layout = [];
    const width = 20;
    const height = 15;
    
    for (let y = 0; y < height; y++) {
      const row = [];
      for (let x = 0; x < width; x++) {
        // 边缘为墙
        if (x === 0 || x === width - 1 || y === 0 || y === height - 1) {
          row.push('wall');
        } else if (y < 5) {
          // 上方为敌人区域
          row.push('empty');
        } else if (y > height - 4) {
          // 下方为玩家区域
          row.push('empty');
        } else {
          // 中间区域随机生成障碍物
          row.push(Math.random() > 0.7 ? 'wall' : 'empty');
        }
      }
      layout.push(row);
    }
    
    return layout;
  }
  
  /**
   * 获取敌人配置
   * @param {number} index - 敌人索引
   * @returns {Object} - 敌人配置
   */
  getEnemyConfig(index) {
    const type = this.enemyTypes[index];
    const x = 50 + (index % 5) * 150;
    const y = 50 + Math.floor(index / 5) * 100;
    
    // 计算关卡加成
    // 敌人速度加成 = 关卡等级 × 0.5
    const speedBonus = this.levelNumber * 0.5;
    // 敌人生命值加成 = 关卡等级 × 10
    const healthBonus = this.levelNumber * 10;
    
    // 所有敌人初始生命值统一设定为6点
    const baseHealth = 6;
    
    switch(type) {
      case 'basic':
        // 基础敌人：生命值6，速度3，火力1，分值100×关卡等级
        return {
          x, y,
          angle: Math.PI,
          speed: 3 + speedBonus,
          firepower: 1,
          health: baseHealth + healthBonus,
          type: 'basic',
          points: 100 * this.levelNumber
        };
      case 'fast':
        // 快速敌人：生命值6，速度5，火力1，分值150×关卡等级
        return {
          x, y,
          angle: Math.PI,
          speed: 5 + speedBonus,
          firepower: 1,
          health: baseHealth + healthBonus,
          type: 'fast',
          points: 150 * this.levelNumber
        };
      case 'tank':
        // 重型敌人：生命值6，速度2，火力2，分值200×关卡等级
        return {
          x, y,
          angle: Math.PI,
          speed: 2 + speedBonus,
          firepower: 2,
          health: baseHealth + healthBonus,
          type: 'tank',
          points: 200 * this.levelNumber
        };
      default:
        return {
          x, y,
          angle: Math.PI,
          speed: 3 + speedBonus,
          firepower: 1,
          health: baseHealth + healthBonus,
          type: 'basic',
          points: 100 * this.levelNumber
        };
    }
  }
  
  /**
   * 检查关卡是否完成
   * @param {Array} enemies - 敌人数组
   * @returns {boolean} - 是否完成
   */
  isLevelComplete(enemies) {
    return enemies.length === 0;
  }
  
  /**
   * 获取下一关
   * @returns {Level} - 下一关实例
   */
  getNextLevel() {
    return new Level(this.levelNumber + 1);
  }
}

export default Level;