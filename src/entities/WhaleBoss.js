class WhaleBoss extends Enemy {
  constructor(scene, x, y, level) {
    const hp = 500 * level;
    const speed = 40;
    const scoreValue = 2000 * level;
    super(scene, x, y, 'whale_boss', hp, speed, scoreValue);

    this.setDisplaySize(260, 100);
    this.dropChance = 1.0;

    this._level = level;
    this._shockwaveTimer = 0;
    this._shockwaveInterval = 4000;
  }

  update(delta, target) {
    this._time += delta;
    this._shockwaveTimer += delta;

    // תנועה איטית - מתיישר אנכית לכיוון השחקן
    const vx = -this.speed * 0.6;
    let vy = 0;
    if (target && target.active) {
      vy = (target.y - this.y) * 0.4;
      vy = Math.min(Math.max(vy, -this.speed), this.speed);
    }
    this.setVelocity(vx, vy);

    // גל הדף כל 4 שניות
    if (this._shockwaveTimer >= this._shockwaveInterval) {
      this._shockwaveTimer = 0;
      this._doShockwave(target);
    }

    if (this.x < -200) {
      this.emit('died', 0);
      this.destroy();
    }
  }

  _doShockwave(target) {
    const originX = this.x;
    const originY = this.y;
    const gfx = this.scene.add.graphics().setDepth(12);
    let radius = 0;
    let hit = false;

    this.scene.cameras.main.shake(200, 0.01);

    const timer = this.scene.time.addEvent({
      delay: 30,
      loop: true,
      callback: () => {
        radius += 14;
        gfx.clear();

        const alpha = Math.max(0, 0.8 - radius / 300);
        gfx.lineStyle(5, 0x4488ff, alpha);
        gfx.strokeCircle(originX, originY, radius);
        gfx.lineStyle(2, 0xaaddff, alpha * 0.5);
        gfx.strokeCircle(originX, originY, radius - 8);

        // בדיקת פגיעה בשחקן
        if (!hit && target && target.active) {
          const dist = Phaser.Math.Distance.Between(originX, originY, target.x, target.y);
          if (Math.abs(dist - radius) < 35) {
            target.takeDamage(25);
            hit = true;
          }
        }

        if (radius > 320) {
          gfx.destroy();
          timer.remove();
        }
      }
    });

    // הבהוב כחול
    this.setTint(0x4488ff);
    this.scene.time.delayedCall(300, () => {
      if (this.active) this.clearTint();
    });
  }
}
