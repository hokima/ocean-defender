class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'submarine');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setDisplaySize(80, 35);
    this.setDepth(10);

    // סטטיסטיקות
    this.hp = 100;
    this.maxHp = 100;
    this.speed = 200;

    // נשק
    this.weaponLevel = 1;        // 1=יחיד, 2=כפול, 3=שלישי
    this.chargeLevel = 1;        // עוצמת טיל charge

    // מצב charge
    this.isCharging = false;
    this.chargeAmount = 0;
    this.maxCharge = 100;
    this.chargeRate = 60;        // יחידות לשניה

    // cooldown ירייה
    this.shootCooldown = 0;
    this.shootRate = 300;        // ms בין ירויות

    // חיים
    this.lives = 3;
    this.maxLives = 3;

    // invincibility אחרי פגיעה
    this.invincible = false;
    this.invincibleTime = 1500;

    this._bubbleTimer = 0;

    // כיוון ירייה - זווית בריידיאנים (0 = ימין)
    this.facingAngle = 0;
  }

  update(time, delta, cursors, keys, weaponSystem) {
    this._move(cursors, keys);
    this._handleShoot(time, keys, weaponSystem);
    this._updateCharge(delta, keys);
    this._updateBubbles(delta);
  }

  _move(cursors, keys) {
    const vx = (cursors.left.isDown || keys.A.isDown) ? -this.speed :
                (cursors.right.isDown || keys.D.isDown) ? this.speed : 0;
    const vy = (cursors.up.isDown || keys.W.isDown) ? -this.speed :
                (cursors.down.isDown || keys.S.isDown) ? this.speed : 0;

    this.setVelocity(vx, vy);

    // כיוון ירייה: עדכן רק לפי תנועה אופקית - הצוללת תמיד יורה שמאל/ימין
    if (vx > 0) {
      this.facingAngle = 0;        // ימין
      this.setFlipX(false);
    } else if (vx < 0) {
      this.facingAngle = Math.PI;  // שמאל
      this.setFlipX(true);
    }
    // תנועה אנכית בלבד לא משנה את כיוון הירייה
  }

  _handleShoot(time, keys, weaponSystem) {
    const shootKey = keys.Z;
    const chargeKey = keys.X;

    // ירייה רגילה - Z
    if (shootKey.isDown && time > this.shootCooldown) {
      weaponSystem.fireTorpedo(this);
      this.shootCooldown = time + this.shootRate;
    }

    // Charge Shot - X (לחוץ = טוען, שחרור = יורה)
    if (chargeKey.isDown) {
      this.isCharging = true;
    } else if (this.isCharging) {
      // שחרור - יריה אם יש מספיק charge
      if (this.chargeAmount >= 30) {
        weaponSystem.fireMissile(this, this.chargeAmount / this.maxCharge);
      }
      this.isCharging = false;
      this.chargeAmount = 0;
    }
  }

  _updateCharge(delta, keys) {
    if (this.isCharging) {
      this.chargeAmount = Math.min(
        this.maxCharge,
        this.chargeAmount + (this.chargeRate * delta / 1000)
      );
    }
  }

  _updateBubbles(delta) {
    this._bubbleTimer += delta;
    if (this._bubbleTimer > 300) {
      this._bubbleTimer = 0;
      // הוספת בועה קטנה (visual - handled in GameScene)
      this.emit('bubble', this.x - 30, this.y);
    }
  }

  takeDamage(amount) {
    if (this.invincible) return;

    this.hp -= amount;
    this.invincible = true;

    if (this.hp <= 0) {
      if (this.lives > 0) {
        // אבדנו לב - התחדשות
        this.lives--;
        this.hp = this.maxHp;
        this.scene.sound.play('sfx_lose_life', { volume: 0.8 });
        this.emit('lostLife', this.lives);

        // הבהוב ארוך (2 שניות) עם invincibility
        this.scene.tweens.add({
          targets: this,
          alpha: 0.2,
          duration: 150,
          yoyo: true,
          repeat: 13,
          onComplete: () => {
            this.alpha = 1;
            this.invincible = false;
          }
        });
      } else {
        // אין יותר חיים - game over
        this.hp = 0;
        this.alpha = 1;
        this.invincible = false;
        this.emit('dead');
      }
    } else {
      // פגיעה רגילה - הבהוב קצר
      this.scene.tweens.add({
        targets: this,
        alpha: 0.3,
        duration: 100,
        yoyo: true,
        repeat: 5,
        onComplete: () => {
          this.alpha = 1;
          this.invincible = false;
        }
      });
    }
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  upgradeWeapon() {
    if (this.weaponLevel < 6) this.weaponLevel++;
  }

  upgradeCharge() {
    if (this.chargeLevel < 3) this.chargeLevel++;
  }

  getChargePercent() {
    return this.chargeAmount / this.maxCharge;
  }
}
