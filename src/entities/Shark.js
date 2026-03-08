class Shark extends Enemy {
  constructor(scene, x, y, level = 1) {
    const hp = 30 + level * 10;
    const speed = 80 + level * 15;
    super(scene, x, y, 'shark', hp, speed, 100 * level);

    this.setDisplaySize(90, 38); // אותו גודל כמו הצוללת

    this._waveOffset = Math.random() * Math.PI * 2;
    this._waveAmplitude = 40 + Math.random() * 30;
    this._waveSpeed = 0.002 + Math.random() * 0.001;
    this._chargeTimer = 0;
    this._chargeInterval = Phaser.Math.Between(3000, 6000);
    this._isCharging = false;
    this._chargeTarget = null;
    this.dropChance = 0.20;
  }

  update(delta, target) {
    this._time += delta;
    this._chargeTimer += delta;

    if (this._isCharging && this._chargeTarget) {
      //돌진 - לך ישר לכיוון המטרה
      this.scene.physics.moveToObject(this, this._chargeTarget, this.speed * 2.5);

      // פנה לכיוון המטרה
      this._faceTarget(this._chargeTarget);

      // סיום돌진 אם רחוק מדי
      const dist = Phaser.Math.Distance.Between(this.x, this.y, this._chargeTarget.x, this._chargeTarget.y);
      if (dist < 20 || this._time - this._chargeStartTime > 1000) {
        this._isCharging = false;
      }
    } else {
      // תנועת גל סינוסוידי - עובר מימין לשמאל
      const vx = -this.speed;
      const vy = Math.sin((this._time * this._waveSpeed * 1000) + this._waveOffset) * this._waveAmplitude * 0.06;
      this.setVelocity(vx, vy * this.speed);

      // פנה לכיוון השחקן תמיד
      if (target) this._faceTarget(target);
    }

    // קפיצה - כל כמה שניות
    if (this._chargeTimer >= this._chargeInterval && target) {
      this._startCharge(target);
    }

    // אם יצא מהמסך - הרס
    if (this.x < -100) {
      this.emit('died', 0); // no score for escaped
      this.destroy();
    }
  }

  // הפנה את הספרייט לכיוון המטרה
  // מניחים שספרייט הכריש פונה ימינה כברירת מחדל
  _faceTarget(target) {
    this.setFlipX(target.x < this.x);
  }

  _startCharge(target) {
    this._isCharging = true;
    this._chargeTarget = target;
    this._chargeTimer = 0;
    this._chargeStartTime = this._time;
    this._chargeInterval = Phaser.Math.Between(3000, 6000);

    // אפקט ויזואלי - tint כתום לרגע
    this.setTint(0xff8800);
    this.scene.time.delayedCall(200, () => {
      if (this.active) this.clearTint();
    });
  }
}
