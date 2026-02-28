<template>
  <div class="game-container">
    <canvas ref="gameCanvas" class="game-canvas" width="800" height="600"></canvas>
    <div class="game-info">
      <div>分数: {{ score }}</div>
      <div>生命值: {{ playerHealth }}/10</div>
      <div>命数: {{ lives }}</div>
      <div>关卡: {{ level }}</div>
      <div class="game-controls">
        <button v-if="!showStartScreen && !gameOver && !isPaused" @click="pauseGame">暂停</button>
        <button v-if="!showStartScreen && !gameOver && isPaused" @click="resumeGame">继续</button>
        <button v-if="!showStartScreen && !gameOver" @click="endGame">结束游戏</button>
      </div>
    </div>
    <div v-if="gameOver" class="game-over">
      <div>游戏结束</div>
      <div>最终分数: {{ score }}</div>
      <div>到达关卡: {{ level }}</div>
      <button @click="restartGame">重新开始</button>
    </div>
    <div v-if="levelComplete" class="level-complete">
      <div>过关成功!</div>
      <div>准备进入第 {{ level + 1 }} 关...</div>
    </div>
    <div v-if="showStartScreen" class="start-screen">
      <h1>坦克大战</h1>
      <button @click="startGame">开始游戏</button>
      <button @click="showInstructions = true">游戏说明</button>
      <div v-if="showInstructions" class="instructions">
        <h2>游戏说明</h2>
        <p>使用WASD或方向键控制坦克移动</p>
        <p>使用空格键射击</p>
        <p>击败所有敌人进入下一关</p>
        <p>被击中一次生命值减2</p>
        <p>生命值归零后失去一条命</p>
        <p>命数为0时游戏结束</p>
        <button @click="showInstructions = false">返回</button>
      </div>
    </div>
  </div>
</template>

<script>
import Game from './core/Game.js';

export default {
  name: 'App',
  data() {
    return {
      game: null,
      score: 0,
      lives: 3,
      playerHealth: 10,
      level: 1,
      gameOver: false,
      showStartScreen: true,
      showInstructions: false,
      isPaused: false,
      levelComplete: false
    };
  },
  mounted() {
    this.game = new Game(this.$refs.gameCanvas, this.updateGameState.bind(this));
  },
  methods: {
    startGame() {
      this.showStartScreen = false;
      this.game.start();
    },
    restartGame() {
      this.score = 0;
      this.lives = 3;
      this.playerHealth = 10;
      this.level = 1;
      this.gameOver = false;
      this.levelComplete = false;
      this.game.restart();
    },
    updateGameState(state) {
      this.score = state.score;
      this.lives = state.lives;
      this.playerHealth = state.playerHealth;
      this.level = state.level;
      this.gameOver = state.gameOver;
      this.levelComplete = state.levelComplete;
    },
    pauseGame() {
      this.isPaused = true;
      if (this.game && this.game.pause) {
        this.game.pause();
      }
    },
    resumeGame() {
      this.isPaused = false;
      if (this.game && this.game.resume) {
        this.game.resume();
      }
    },
    endGame() {
      this.gameOver = true;
      if (this.game && this.game.end) {
        this.game.end();
      }
    }
  }
};
</script>

<style scoped>
.game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.game-canvas {
  border: 2px solid #333;
}

.game-info {
  display: flex;
  justify-content: space-between;
  width: 800px;
  padding: 10px;
  background-color: #222;
  color: #fff;
  font-size: 18px;
}

.game-controls button {
  margin-left: 10px;
  padding: 5px 15px;
  font-size: 16px;
  cursor: pointer;
}

.start-screen, .game-over, .level-complete {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.9);
  padding: 40px;
  border-radius: 10px;
  text-align: center;
  color: #fff;
}

.start-screen h1 {
  font-size: 48px;
  margin-bottom: 30px;
  color: #0f0;
}

.start-screen button, .game-over button {
  display: block;
  width: 200px;
  margin: 20px auto;
  padding: 15px 30px;
  font-size: 20px;
  cursor: pointer;
  background-color: #0f0;
  border: none;
  border-radius: 5px;
}

.start-screen button:hover, .game-over button:hover {
  background-color: #0c0;
}

.game-over {
  color: #f00;
}

.game-over div:first-child {
  font-size: 48px;
  margin-bottom: 20px;
}

.game-over div:nth-child(2) {
  font-size: 24px;
  margin-bottom: 10px;
}

.game-over div:nth-child(3) {
  font-size: 18px;
  margin-bottom: 30px;
}

.level-complete {
  color: #0f0;
}

.level-complete div:first-child {
  font-size: 48px;
  margin-bottom: 20px;
}

.level-complete div:nth-child(2) {
  font-size: 24px;
}

.instructions {
  margin-top: 20px;
  padding: 20px;
  background-color: rgba(0, 0, 0, 0.6);
  border-radius: 10px;
  text-align: left;
}

.instructions h2 {
  margin-top: 0;
  color: #fff;
}

.instructions p {
  margin: 10px 0;
  color: #fff;
}
</style>