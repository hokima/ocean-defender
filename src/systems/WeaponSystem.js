class WeaponSystem {
  constructor(scene) {
    this.scene = scene;

    // קבוצות bullets
    this.torpedoes = scene.physics.add.group();
    this.missiles = scene.physics.add.group();
  }

  fireTorpedo(player) {
    // כיוון תמיד אופקי - ימין (0) או שמאל (π)
    const angle = player.facingAngle || 0;
    const goingRight = angle === 0;
    const speed = 600;
    const torpVx = goingRight ? speed : -speed;

    const level = player.weaponLevel;
    const offsets = this._getOffsets(level);
    // נקודת יציאה: קצה האף של הצוללת
    const noseX = player.x + (goingRight ? 40 : -40);

    this.scene.sound.play('sfx_shoot', { volume: 0.4 });

    offsets.forEach(dy => {
      const t = this.torpedoes.create(noseX, player.y + dy, 'torpedo');
      t.setVelocity(torpVx, 0);
      t.setFlipX(!goingRight); // הפוך ויזואלית אם יורה שמאלה
      t.setDepth(8);
      t.damage = 15;

      this.scene.tweens.add({
        targets: t,
        scaleX: 1.2,
        duration: 50,
        yoyo: true
      });

      this.scene.time.delayedCall(1500, () => {
        if (t.active) t.destroy();
      });
    });
  }

  fireMissile(player, chargeRatio) {
    const goingRight = (player.facingAngle || 0) === 0;
    const speed = 750;
    const missileVx = goingRight ? speed : -speed;
    const noseX = player.x + (goingRight ? 40 : -40);
    const trailDir = goingRight ? -1 : 1; // זנב הפוך מכיוון הירייה

    this.scene.sound.play('sfx_missile', { volume: 0.6 });
    const m = this.missiles.create(noseX, player.y, 'missile');
    m.setVelocity(missileVx, 0);
    m.setFlipX(!goingRight);
    m.setDepth(9);
    m.damage = Math.floor(60 * chargeRatio * player.chargeLevel);
    m.blastRadius = 80 * chargeRatio;

    const s = 0.8 + chargeRatio * 1.2;
    m.setScale(s);

    // זנב אש - תמיד מאחורי הטיל
    const trail = this.scene.add.graphics().setDepth(7);
    let trailTimer = this.scene.time.addEvent({
      delay: 30,
      loop: true,
      callback: () => {
        if (!m.active) {
          trail.destroy();
          trailTimer.remove();
          return;
        }
        trail.clear();
        trail.fillStyle(0xff4400, 0.6);
        trail.fillCircle(m.x + trailDir * 20, m.y, 6 * chargeRatio);
        trail.fillStyle(0xff8800, 0.4);
        trail.fillCircle(m.x + trailDir * 35, m.y, 4 * chargeRatio);
      }
    });

    this.scene.time.delayedCall(2000, () => {
      if (m.active) {
        this._missileExplode(m);
      }
    });
  }

  _missileExplode(missile) {
    // פיצוץ גדול
    this.scene.sound.play('sfx_explosion', { volume: 0.7 });
    const exp = this.scene.add.image(missile.x, missile.y, 'explosion').setDepth(20);
    const radius = missile.blastRadius || 80;

    exp.setScale(0.5);
    this.scene.tweens.add({
      targets: exp,
      scaleX: radius / 20,
      scaleY: radius / 20,
      alpha: 0,
      duration: 500,
      ease: 'Power2',
      onComplete: () => exp.destroy()
    });

    // camera shake קל
    this.scene.cameras.main.shake(200, 0.008);

    missile.destroy();
  }

  _getOffsets(level) {
    if (level === 1) return [0];
    if (level === 2) return [-10, 10];
    if (level === 3) return [-18, 0, 18];
    if (level === 4) return [-24, -8, 8, 24];
    if (level === 5) return [-28, -14, 0, 14, 28];
    return                   [-30, -18, -6, 6, 18, 30]; // level 6
  }

  cleanup() {
    this.torpedoes.clear(true, true);
    this.missiles.clear(true, true);
  }
}
