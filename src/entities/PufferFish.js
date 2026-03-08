class PufferFish extends Enemy {
  constructor(scene, x, y, level) {
    const hp = 60 + level * 10;
    const speed = 50 + level * 3;
    super(scene, x, y, 'puffer_fish', hp, speed, 200 * level);

    this.setDisplaySize(60, 60);
    this.dropChance = 0.35;

    this._level = level;
  }

  update(delta, target) {
    this._time += delta;

    // נע ישר לכיוון השחקן (איטי)
    if (target && target.active) {
      this.scene.physics.moveToObject(this, target, this.speed);
    } else {
      this.setVelocityX(-this.speed);
    }

    if (this.x < -80) {
      this.emit('died', 0);
      this.destroy();
    }
  }

  // override takeDamage — יורה קוצים בכל פגיעה
  takeDamage(amount) {
    const died = super.takeDamage(amount);
    if (!died && this.active) {
      this._fireSpikes();
    }
    return died;
  }

  _fireSpikes() {
    const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]; // 4 כיוונים קרדינליים
    const speed = 160;

    angles.forEach(angle => {
      const spike = this.scene.physics.add.image(this.x, this.y, 'puffer_spike');
      spike.setDepth(8);
      spike.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      spike.damage = 8;

      if (this.scene.enemyBullets) {
        this.scene.enemyBullets.add(spike);
      }

      this.scene.time.delayedCall(1500, () => {
        if (spike.active) spike.destroy();
      });
    });

    // מתנפח — scale up + back
    this.scene.tweens.add({
      targets: this,
      scaleX: this.scaleX * 1.4,
      scaleY: this.scaleY * 1.4,
      duration: 100,
      yoyo: true
    });
  }
}
