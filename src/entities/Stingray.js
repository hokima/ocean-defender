class Stingray extends Enemy {
  constructor(scene, x, y, level) {
    const hp = 40 + level * 8;
    const speed = 115 + level * 5;
    super(scene, x, y, 'stingray', hp, speed, 150 * level);

    this.setDisplaySize(75, 40);
    this.dropChance = 0.30;

    this._level = level;
    this._shootTimer = 0;
    this._shootInterval = 3000;
    this._zigzagDir = Math.random() < 0.5 ? 1 : -1;
    this._zigzagTimer = 0;
    this._zigzagInterval = Phaser.Math.Between(800, 1400);
  }

  update(delta, target) {
    this._time += delta;
    this._shootTimer += delta;
    this._zigzagTimer += delta;

    // Zigzag — מחליף כיוון אנכי מדי פעם
    if (this._zigzagTimer >= this._zigzagInterval) {
      this._zigzagTimer = 0;
      this._zigzagDir *= -1;
      this._zigzagInterval = Phaser.Math.Between(800, 1400);
    }

    const vx = -this.speed;
    const vy = this._zigzagDir * this.speed * 0.7;
    this.setVelocity(vx, vy);

    // ירי spread כל 3 שניות
    if (this._shootTimer >= this._shootInterval && target && target.active) {
      this._shootTimer = 0;
      this._fireSpread(target);
    }

    if (this.x < -80) {
      this.emit('died', 0);
      this.destroy();
    }
  }

  _fireSpread(target) {
    const baseAngle = Phaser.Math.Angle.Between(this.x, this.y, target.x, target.y);
    const spreadAngles = [baseAngle - 0.44, baseAngle, baseAngle + 0.44]; // ±25°
    const speed = 220;

    spreadAngles.forEach(angle => {
      const bullet = this.scene.physics.add.image(this.x, this.y, 'stingray_bullet');
      bullet.setDepth(8);
      bullet.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      bullet.damage = 12;

      if (this.scene.enemyBullets) {
        this.scene.enemyBullets.add(bullet);
      }

      this.scene.time.delayedCall(2000, () => {
        if (bullet.active) bullet.destroy();
      });
    });

    // הבהוב צהוב
    this.setTint(0xffee00);
    this.scene.time.delayedCall(120, () => {
      if (this.active) this.clearTint();
    });
  }
}
