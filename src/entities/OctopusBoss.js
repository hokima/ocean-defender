class OctopusBoss extends Enemy {
  constructor(scene, x, y, level) {
    const hp = 200 * level;
    const speed = 55;
    const scoreValue = 2000 * level;
    super(scene, x, y, 'squid', hp, speed, scoreValue);

    this.setDisplaySize(160, 120);
    this.dropChance = 1.0;

    this._level = level;
    this._shootTimer = 0;
    this._shootInterval = 2500;
    this._waveOffset = Math.random() * Math.PI * 2;
  }

  update(delta, target) {
    this._time += delta;
    this._shootTimer += delta;

    // גל סינוסוידי איטי
    const vx = -this.speed;
    const vy = Math.sin(this._time * 0.0015 + this._waveOffset) * this.speed * 0.7;
    this.setVelocity(vx, vy);

    // ירי כל 2.5 שניות
    if (this._shootTimer >= this._shootInterval) {
      this._shootTimer = 0;
      this._fireTentacles();
    }

    if (this.x < -150) {
      this.emit('died', 0);
      this.destroy();
    }
  }

  _fireTentacles() {
    const numDirections = 6;
    const bulletSpeed = 200;

    for (let i = 0; i < numDirections; i++) {
      const angle = (Math.PI * 2 / numDirections) * i;
      const vx = Math.cos(angle) * bulletSpeed;
      const vy = Math.sin(angle) * bulletSpeed;

      const bullet = this.scene.physics.add.image(this.x, this.y, 'octopus_bullet');
      bullet.setDepth(8);
      bullet.setVelocity(vx, vy);
      bullet.damage = 15;

      if (this.scene.bossBullets) {
        this.scene.bossBullets.add(bullet);
      }

      this.scene.time.delayedCall(2000, () => {
        if (bullet.active) bullet.destroy();
      });
    }

    // אפקט ויזואלי - הבהוב סגול
    this.setTint(0xaa44ff);
    this.scene.time.delayedCall(150, () => {
      if (this.active) this.clearTint();
    });
  }
}
