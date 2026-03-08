class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture, hp, speed, scoreValue) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(5);
    this.hp = hp;
    this.maxHp = hp;
    this.speed = speed;
    this.scoreValue = scoreValue;
    this.dropChance = 0.25; // 25% סיכוי לדרופ

    this._startX = x;
    this._startY = y;
    this._time = 0;
  }

  update(delta, target) {
    this._time += delta;
    this._move(target);
  }

  _move(target) {
    // override בclass הנגזרות
  }

  takeDamage(amount) {
    this.hp -= amount;

    // flash אדום
    this.setTint(0xff4444);
    this.scene.time.delayedCall(80, () => {
      if (this.active) this.clearTint();
    });

    if (this.hp <= 0) {
      this._die();
      return true;
    }
    return false;
  }

  _die() {
    // פיצוץ
    this.scene.sound.play('sfx_explosion', { volume: 0.35 });
    const exp = this.scene.add.image(this.x, this.y, 'explosion').setDepth(15);
    this.scene.tweens.add({
      targets: exp,
      scaleX: 2.5,
      scaleY: 2.5,
      alpha: 0,
      duration: 400,
      onComplete: () => exp.destroy()
    });

    // drop
    if (Math.random() < this.dropChance) {
      this.emit('drop', this.x, this.y);
    }

    this.emit('died', this.scoreValue);
    this.destroy();
  }

  // סרגל חיים מעל האויב
  drawHealthBar(graphics) {
    if (!this.active) return;
    const barWidth = 40;
    const barHeight = 5;
    const x = this.x - barWidth / 2;
    const y = this.y - this.displayHeight / 2 - 10;
    const pct = this.hp / this.maxHp;

    graphics.fillStyle(0x440000, 0.8);
    graphics.fillRect(x, y, barWidth, barHeight);
    graphics.fillStyle(pct > 0.5 ? 0x00cc44 : pct > 0.25 ? 0xffaa00 : 0xff2200, 0.9);
    graphics.fillRect(x, y, barWidth * pct, barHeight);
  }
}
