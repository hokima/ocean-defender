class Jellyfish extends Enemy {
  constructor(scene, x, y, level) {
    const hp = 20 + level * 5;
    const speed = 45 + level * 3;
    super(scene, x, y, 'fish_enemy', hp, speed, 80 * level);

    this.setDisplaySize(55, 45);
    this.dropChance = 0.25;

    this._level = level;
    this._shootTimer = 0;
    this._shootInterval = 2500;
    this._waveOffset = Math.random() * Math.PI * 2;
  }

  update(delta, target) {
    this._time += delta;
    this._shootTimer += delta;

    // גל סינוסוידי איטי — נע שמאלה
    const vx = -this.speed;
    const vy = Math.sin(this._time * 0.002 + this._waveOffset) * this.speed * 0.6;
    this.setVelocity(vx, vy);

    // ירי לכיוון השחקן כל 2.5 שניות
    if (this._shootTimer >= this._shootInterval && target && target.active) {
      this._shootTimer = 0;
      this._fireAtTarget(target);
    }

    if (this.x < -80) {
      this.emit('died', 0);
      this.destroy();
    }
  }

  _fireAtTarget(target) {
    const angle = Phaser.Math.Angle.Between(this.x, this.y, target.x, target.y);
    const speed = 180;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    const bullet = this.scene.physics.add.image(this.x, this.y, 'jellyfish_bullet');
    bullet.setDepth(8);
    bullet.setVelocity(vx, vy);
    bullet.damage = 10;

    if (this.scene.enemyBullets) {
      this.scene.enemyBullets.add(bullet);
    }

    this.scene.time.delayedCall(2500, () => {
      if (bullet.active) bullet.destroy();
    });

    // הבהוב כחול
    this.setTint(0x44aaff);
    this.scene.time.delayedCall(120, () => {
      if (this.active) this.clearTint();
    });
  }
}
