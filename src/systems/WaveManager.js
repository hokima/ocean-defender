class WaveManager {
  constructor(scene) {
    this.scene = scene;
    this.level = 1;
    this.wave = 0;
    this.wavesPerLevel = 3;    // 3 גלים לפני בוס
    this.enemiesAlive = 0;
    this.waveActive = false;
    this._onWaveComplete = null;
    this._onLevelComplete = null;
  }

  startNextWave(enemies, onComplete) {
    this._onWaveComplete = onComplete;
    this.wave++;
    this.waveActive = true;

    const isBossWave = (this.wave % (this.wavesPerLevel + 1)) === 0;

    if (isBossWave) {
      this._spawnBoss(enemies);
    } else {
      this._spawnWave(enemies);
    }
  }

  _pickEnemyType() {
    const r = Math.random();
    const lv = this.level;
    if (lv <= 1) return 'Shark';
    if (lv <= 2) return r < 0.6 ? 'Shark' : 'Jellyfish';
    if (lv <= 3) return r < 0.4 ? 'Shark' : r < 0.7 ? 'Jellyfish' : 'Stingray';
    return r < 0.25 ? 'Shark' : r < 0.5 ? 'Jellyfish' : r < 0.75 ? 'Stingray' : 'PufferFish';
  }

  _createEnemy(x, y) {
    const type = this._pickEnemyType();
    if (type === 'Jellyfish')  return new Jellyfish(this.scene, x, y, this.level);
    if (type === 'Stingray')   return new Stingray(this.scene, x, y, this.level);
    if (type === 'PufferFish') return new PufferFish(this.scene, x, y, this.level);
    return new Shark(this.scene, x, y, this.level);
  }

  _spawnWave(enemyGroup) {
    const count = 4 + this.wave * 2;
    const spawnDelay = 500;
    this.enemiesAlive = count;

    for (let i = 0; i < count; i++) {
      this.scene.time.delayedCall(i * spawnDelay, () => {
        if (!this.scene.scene.isActive('GameScene')) return;
        const y = Phaser.Math.Between(60, 540);
        const enemy = this._createEnemy(850, y);
        enemyGroup.add(enemy);

        enemy.on('died', (score) => {
          this.enemiesAlive--;
          if (score > 0) this.scene._addScore(score);
          if (this.enemiesAlive <= 0 && this.waveActive) {
            this.waveActive = false;
            this.scene.time.delayedCall(1500, () => {
              if (this._onWaveComplete) this._onWaveComplete(false);
            });
          }
        });

        enemy.on('drop', (x, y) => {
          this.scene.dropSystem.spawnDrop(x, y);
        });
      });
    }
  }

  _spawnBoss(enemyGroup) {
    this.enemiesAlive = 1;
    this.scene.time.delayedCall(500, () => {
      let boss;
      if (this.level <= 3) {
        // Boss = כריש ענק חזק
        boss = new Shark(this.scene, 850, 300, this.level * 3);
        boss.setDisplaySize(220, 90);
        boss.hp = 300 * this.level;
        boss.maxHp = boss.hp;
      } else if (this.level <= 5) {
        boss = new OctopusBoss(this.scene, 850, 300, this.level);
      } else {
        boss = new WhaleBoss(this.scene, 850, 300, this.level);
      }
      boss.scoreValue = 2000 * this.level;
      boss.dropChance = 1.0; // בוס תמיד משאיר דרופ

      // צליל בוס
      this.scene.sound.play('sfx_boss', { volume: 0.7 });

      // הצג "BOSS!" על המסך
      const bossText = this.scene.add.text(400, 200, '⚠ BOSS ⚠', {
        fontSize: '42px',
        fontFamily: 'Arial Black',
        color: '#ff0000',
        stroke: '#440000',
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(30);

      this.scene.tweens.add({
        targets: bossText,
        alpha: 0,
        scaleX: 1.5,
        scaleY: 1.5,
        duration: 1500,
        onComplete: () => bossText.destroy()
      });

      enemyGroup.add(boss);

      boss.on('died', (score) => {
        if (score > 0) this.scene._addScore(score);
        this.enemiesAlive = 0;
        this.level++;
        this.waveActive = false;
        this.scene.time.delayedCall(2000, () => {
          if (this._onWaveComplete) this._onWaveComplete(true); // true = was boss
        });
      });

      boss.on('drop', (x, y) => {
        this.scene.dropSystem.spawnDrop(x, y);
        this.scene.dropSystem.spawnDrop(x + 20, y - 20);
        this.scene.dropSystem.spawnDrop(x - 20, y + 20);
      });
    });
  }

  getWaveInfo() {
    return { level: this.level, wave: this.wave };
  }

  isBossWave() {
    return (this.wave % (this.wavesPerLevel + 1)) === 0;
  }
}
