class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // רקע
    this.add.image(400, 300, 'background');
    this._createUnderwaterEffect();

    // מערכות
    this.weaponSystem = new WeaponSystem(this);
    this.dropSystem = new DropSystem(this);
    this.waveManager = new WaveManager(this);

    // קבוצת אויבים
    this.enemies = this.physics.add.group();
    this.bossBullets = this.physics.add.group();
    this.enemyBullets = this.physics.add.group();

    // שחקן
    this.player = new Player(this, 120, 300);
    this.player.on('dead', () => this._gameOver());
    this.player.on('bubble', (x, y) => this._spawnBubble(x, y));
    this.player.on('lostLife', () => this._showLostLifeEffect());

    // קלט
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      Z: Phaser.Input.Keyboard.KeyCodes.Z,
      X: Phaser.Input.Keyboard.KeyCodes.X,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE
    });

    // נוק - נטען כל 1000 נקודות
    this.nukeCharges = 0;
    this.nextNukeMilestone = 1000;
    this._nukeKeyWasDown = false;

    // collisions
    this._setupCollisions();

    // UI
    this.score = 0;
    this._createHUD();

    // גרפיקה לסרגל חיים אויבים
    this.enemyHPGraphics = this.add.graphics().setDepth(20);

    // מוזיקת רקע
    if (this.sound.get('music_bg')) {
      this.bgMusic = this.sound.add('music_bg', { loop: true, volume: 0.35 });
      this.bgMusic.play();
    }

    // התחל גל ראשון
    this._startWave();
  }

  _setupCollisions() {
    // טורפדו פוגע באויב
    this.physics.add.overlap(
      this.weaponSystem.torpedoes,
      this.enemies,
      (torpedo, enemy) => {
        torpedo.destroy();
        enemy.takeDamage(torpedo.damage);
      }
    );

    // טיל פוגע באויב - blast radius
    this.physics.add.overlap(
      this.weaponSystem.missiles,
      this.enemies,
      (missile, enemy) => {
        const radius = missile.blastRadius || 80;
        // פגיעה לכל אויב בטווח
        this.enemies.getChildren().forEach(e => {
          const dist = Phaser.Math.Distance.Between(missile.x, missile.y, e.x, e.y);
          if (dist <= radius) {
            e.takeDamage(missile.damage);
          }
        });
        this.weaponSystem._missileExplode(missile);
      }
    );

    // אויב פוגע בשחקן
    this.physics.add.overlap(
      this.player,
      this.enemies,
      (player, enemy) => {
        player.takeDamage(20);
      }
    );

    // דרופ נאסף על ידי שחקן
    this.physics.add.overlap(
      this.player,
      this.dropSystem.drops,
      (player, drop) => {
        this.dropSystem.applyDrop(drop, player);
      }
    );

    // כדורי בוס פוגעים בשחקן
    this.physics.add.overlap(
      this.player,
      this.bossBullets,
      (player, bullet) => {
        player.takeDamage(bullet.damage || 15);
        bullet.destroy();
      }
    );

    // כדורי אויבים רגילים פוגעים בשחקן
    this.physics.add.overlap(
      this.player,
      this.enemyBullets,
      (player, bullet) => {
        player.takeDamage(bullet.damage || 10);
        bullet.destroy();
      }
    );
  }

  _startWave() {
    const info = this.waveManager.getWaveInfo();
    const nextWave = info.wave + 1;

    // הצגת כותרת גל
    const isBoss = ((nextWave) % (this.waveManager.wavesPerLevel + 1)) === 0;
    const msg = isBoss ? `BOSS WAVE!` : `Wave ${nextWave} - Level ${info.level}`;
    this._showWaveText(msg, isBoss ? '#ff2200' : '#00ddff');

    this.time.delayedCall(1200, () => {
      this.waveManager.startNextWave(this.enemies, (wasBoss) => {
        this._addScore(wasBoss ? 500 : 100);
        this._startWave();
      });
    });
  }

  _showWaveText(msg, color = '#ffffff') {
    const t = this.add.text(400, 260, msg, {
      fontSize: '32px',
      fontFamily: 'Arial Black',
      color: color,
      stroke: '#000033',
      strokeThickness: 5
    }).setOrigin(0.5).setDepth(30);

    this.tweens.add({
      targets: t,
      y: 220,
      alpha: 0,
      duration: 1500,
      ease: 'Power2',
      onComplete: () => t.destroy()
    });
  }

  update(time, delta) {
    this.player.update(time, delta, this.cursors, this.keys, this.weaponSystem);

    // נוק - Space (edge trigger - רק בלחיצה חדשה)
    const spaceDown = this.keys.SPACE.isDown;
    if (spaceDown && !this._nukeKeyWasDown && this.nukeCharges > 0) {
      this._fireNuke();
    }
    this._nukeKeyWasDown = spaceDown;

    // עדכון אויבים
    this.enemyHPGraphics.clear();
    this.enemies.getChildren().forEach(e => {
      if (e.active) {
        e.update(delta, this.player);
        e.drawHealthBar(this.enemyHPGraphics);
      }
    });

    // עדכון HUD
    this._updateHUD();
  }

  // ---- HUD ----
  _createHUD() {
    const D = 50;
    const font = '"Orbitron", "Courier New", monospace';

    // Dynamic graphics layers
    this.hudPanelBg    = this.add.graphics().setDepth(D - 1);
    this.hpSegments    = this.add.graphics().setDepth(D);
    this.livesGraphics = this.add.graphics().setDepth(D);
    this.chargeGraphics = this.add.graphics().setDepth(D);
    this.nukeGraphics  = this.add.graphics().setDepth(D);

    // Static labels
    const lbl = (x, y, t) => this.add.text(x, y, t, {
      fontSize: '9px', fontFamily: font, color: '#2a6688'
    }).setDepth(D);
    lbl(12, 17, 'HULL');
    lbl(12, 41, 'CHRG');
    lbl(12, 63, 'NUKE');

    // Score area
    this.add.text(400, 7, 'SCORE', {
      fontSize: '8px', fontFamily: font, color: '#1e4d66'
    }).setOrigin(0.5, 0).setDepth(D);
    this.scoreTxt = this.add.text(400, 16, '0', {
      fontSize: '22px', fontFamily: font,
      color: '#e0f4ff', stroke: '#000d1a', strokeThickness: 3
    }).setOrigin(0.5, 0).setDepth(D);

    // Level / Wave (top right)
    this.levelTxt = this.add.text(789, 9, 'LV 1  |  WV 1', {
      fontSize: '11px', fontFamily: font, color: '#0099bb'
    }).setOrigin(1, 0).setDepth(D);

    // Nuke hint text
    this.nukeTxt = this.add.text(52, 74, '', {
      fontSize: '9px', fontFamily: font, color: '#cc6622'
    }).setDepth(D);

    // Weapon/Charge level (bottom left)
    this.weaponTxt = this.add.text(10, 590, '', {
      fontSize: '10px', fontFamily: font, color: '#2a4455'
    }).setOrigin(0, 1).setDepth(D);
  }

  _updateHUD() {
    const p  = this.player;
    const hp = p.hp / p.maxHp;

    // Panel backgrounds
    this.hudPanelBg.clear();
    this._drawPanel(this.hudPanelBg, 8,   5,  305, 88);
    this._drawPanel(this.hudPanelBg, 315, 4,  170, 42);
    this._drawPanel(this.hudPanelBg, 617, 4,  175, 26);

    // HP segments
    this.hpSegments.clear();
    const SEG = 10, SW = 14, SH = 11, SG = 2;
    const SX = 48, SY = 14;
    const hpColor = hp > 0.6 ? 0x00ddaa : hp > 0.3 ? 0xffcc00 : 0xff2244;
    const activeSeg = Math.ceil(hp * SEG);
    for (let i = 0; i < SEG; i++) {
      const bx = SX + i * (SW + SG);
      if (i < activeSeg) {
        this.hpSegments.fillStyle(hpColor, 0.18);
        this.hpSegments.fillRect(bx - 1, SY - 1, SW + 2, SH + 2);
        this.hpSegments.fillStyle(hpColor, 0.9);
        this.hpSegments.fillRect(bx, SY, SW, SH);
        this.hpSegments.fillStyle(0xffffff, 0.25);
        this.hpSegments.fillRect(bx + 1, SY + 1, SW - 2, 2);
      } else {
        this.hpSegments.fillStyle(0x060f18, 0.95);
        this.hpSegments.fillRect(bx, SY, SW, SH);
        this.hpSegments.lineStyle(1, 0x1a3040, 0.7);
        this.hpSegments.strokeRect(bx, SY, SW, SH);
      }
    }

    // Lives (hearts)
    this.livesGraphics.clear();
    const LX0 = 218, LY = 19;
    for (let i = 0; i < p.maxLives; i++) {
      const lx = LX0 + i * 26;
      if (i < p.lives) {
        this.livesGraphics.fillStyle(0xff2244, 0.12);
        this.livesGraphics.fillCircle(lx - 3, LY - 1, 7);
        this.livesGraphics.fillCircle(lx + 3, LY - 1, 7);
        this.livesGraphics.fillTriangle(lx - 8, LY + 2, lx + 8, LY + 2, lx, LY + 10);
        this.livesGraphics.fillStyle(0xff3355, 1);
        this.livesGraphics.fillCircle(lx - 3, LY - 1, 5);
        this.livesGraphics.fillCircle(lx + 3, LY - 1, 5);
        this.livesGraphics.fillTriangle(lx - 7, LY + 1, lx + 7, LY + 1, lx, LY + 9);
        this.livesGraphics.fillStyle(0xffffff, 0.3);
        this.livesGraphics.fillCircle(lx - 1, LY - 3, 1.5);
      } else {
        this.livesGraphics.fillStyle(0x2a0f14, 0.8);
        this.livesGraphics.fillCircle(lx - 3, LY - 1, 5);
        this.livesGraphics.fillCircle(lx + 3, LY - 1, 5);
        this.livesGraphics.fillTriangle(lx - 7, LY + 1, lx + 7, LY + 1, lx, LY + 9);
      }
    }

    // Charge bar
    this.chargeGraphics.clear();
    const charge = p.getChargePercent();
    const CX = 48, CY = 38, CW = 248, CH = 10, CR = 5;
    this.chargeGraphics.fillStyle(0x030c16, 0.9);
    this.chargeGraphics.fillRoundedRect(CX, CY, CW, CH, CR);
    this.chargeGraphics.lineStyle(1, 0x0d2535, 0.8);
    this.chargeGraphics.strokeRoundedRect(CX, CY, CW, CH, CR);
    if (charge > 0) {
      const cFillW = Math.max(CR * 2, CW * charge);
      const cColor = charge < 0.5 ? 0x0077ff : charge < 0.85 ? 0x00aaff : 0xff5500;
      this.chargeGraphics.fillStyle(cColor, 0.18);
      this.chargeGraphics.fillRoundedRect(CX - 1, CY - 1, cFillW + 2, CH + 2, CR);
      this.chargeGraphics.fillStyle(cColor, 0.95);
      this.chargeGraphics.fillRoundedRect(CX, CY, cFillW, CH, CR);
      this.chargeGraphics.fillStyle(0xffffff, 0.18);
      this.chargeGraphics.fillRoundedRect(CX + 2, CY + 1, Math.max(0, cFillW - 4), 3, 2);
      if (charge >= 1.0) {
        const pulse = (Math.sin(this.time.now / 120) + 1) / 2;
        this.chargeGraphics.fillStyle(0xffffff, 0.12 * pulse);
        this.chargeGraphics.fillRoundedRect(CX, CY, CW, CH, CR);
      }
    }

    // Nuke
    this.nukeGraphics.clear();
    const nukeProgress = this.score >= this.nextNukeMilestone ? 1 :
      Math.max(0, 1 - (this.nextNukeMilestone - this.score) / 1000);
    const NX = 48, NY = 60, NW = 130, NH = 8;
    this.nukeGraphics.fillStyle(0x030c16, 0.9);
    this.nukeGraphics.fillRoundedRect(NX, NY, NW, NH, 4);
    this.nukeGraphics.lineStyle(1, 0x1a2a10, 0.7);
    this.nukeGraphics.strokeRoundedRect(NX, NY, NW, NH, 4);
    if (nukeProgress > 0) {
      const nFillW = Math.max(8, NW * nukeProgress);
      this.nukeGraphics.fillStyle(0xff7700, 0.18);
      this.nukeGraphics.fillRoundedRect(NX - 1, NY - 1, nFillW + 2, NH + 2, 4);
      this.nukeGraphics.fillStyle(0xff7700, 1);
      this.nukeGraphics.fillRoundedRect(NX, NY, nFillW, NH, 4);
    }
    const OX0 = 196, OY = NY + 4;
    for (let i = 0; i < 3; i++) {
      const ox = OX0 + i * 26;
      if (i < this.nukeCharges) {
        const pulse = (Math.sin(this.time.now / 300 + i * 1.5) + 1) / 2;
        this.nukeGraphics.lineStyle(2, 0xff8800, 0.15 + 0.35 * pulse);
        this.nukeGraphics.strokeCircle(ox, OY, 12);
        this.nukeGraphics.fillStyle(0xff5500, 0.9);
        this.nukeGraphics.fillCircle(ox, OY, 8);
        this.nukeGraphics.fillStyle(0xffee00, 1);
        this.nukeGraphics.fillCircle(ox, OY, 4);
        this.nukeGraphics.fillStyle(0xffffff, 0.5);
        this.nukeGraphics.fillCircle(ox - 2, OY - 2, 2);
      } else {
        this.nukeGraphics.lineStyle(1, 0x331800, 0.5);
        this.nukeGraphics.strokeCircle(ox, OY, 8);
        this.nukeGraphics.fillStyle(0x110800, 0.6);
        this.nukeGraphics.fillCircle(ox, OY, 7);
      }
    }
    const nukeHint = this.nukeCharges > 0
      ? `[SPC] ×${this.nukeCharges}`
      : `${(this.nextNukeMilestone - this.score).toLocaleString()} PTS`;
    this.nukeTxt.setText(nukeHint);

    // Score & wave
    this.scoreTxt.setText(this.score.toLocaleString());
    const info = this.waveManager.getWaveInfo();
    this.levelTxt.setText(`LV ${info.level}  |  WV ${info.wave}`);

    // Weapon / Charge level
    const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
    this.weaponTxt.setText(`WPN ${R[p.weaponLevel]}  ·  CHG ${R[p.chargeLevel]}`);
  }

  _drawPanel(g, x, y, w, h) {
    g.lineStyle(3, 0x004466, 0.08);
    g.strokeRoundedRect(x - 2, y - 2, w + 4, h + 4, 8);
    g.fillStyle(0x000d1a, 0.82);
    g.fillRoundedRect(x, y, w, h, 6);
    g.lineStyle(1, 0x003355, 0.55);
    g.strokeRoundedRect(x, y, w, h, 6);
    g.lineStyle(1, 0x005577, 0.2);
    g.beginPath();
    g.moveTo(x + 8, y + 1);
    g.lineTo(x + w - 8, y + 1);
    g.strokePath();
  }

  _addScore(amount) {
    this.score += amount;
    // בדוק אם הגענו ל-milestone של נוק
    while (this.score >= this.nextNukeMilestone && this.nukeCharges < 3) {
      this.nukeCharges++;
      this.nextNukeMilestone += 1000;
      this._showNukeReadyText();
    }
  }

  _fireNuke() {
    this.nukeCharges--;
    this.sound.play('sfx_nuke', { volume: 0.9 });

    // פלאש לבן על כל המסך
    const flash = this.add.rectangle(400, 300, 800, 600, 0xffffff, 0.9).setDepth(100);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 400,
      onComplete: () => flash.destroy()
    });

    // רעידת מצלמה חזקה
    this.cameras.main.shake(400, 0.03);

    // הרג את כל האויבים
    this.enemies.getChildren().forEach(e => {
      if (e.active) e.takeDamage(99999);
    });

    // כיתוב NUKE
    const nukeTxt = this.add.text(400, 280, '☢ NUKE! ☢', {
      fontSize: '56px',
      fontFamily: 'Arial Black',
      color: '#ff6600',
      stroke: '#ffffff',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(101);

    this.tweens.add({
      targets: nukeTxt,
      scaleX: 1.4,
      scaleY: 1.4,
      alpha: 0,
      duration: 1200,
      ease: 'Power2',
      onComplete: () => nukeTxt.destroy()
    });
  }

  _showNukeReadyText() {
    const t = this.add.text(400, 340, '☢ NUKE READY! [SPACE]', {
      fontSize: '22px',
      fontFamily: 'Arial Black',
      color: '#ff8800',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(30);

    this.tweens.add({
      targets: t,
      y: 300,
      alpha: 0,
      duration: 2000,
      ease: 'Power2',
      onComplete: () => t.destroy()
    });
  }

  _showLostLifeEffect() {
    const flash = this.add.rectangle(400, 300, 800, 600, 0xff0000, 0.35).setDepth(99);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 600,
      onComplete: () => flash.destroy()
    });

    const txt = this.add.text(400, 300, 'LIFE LOST!', {
      fontSize: '38px',
      fontFamily: 'Arial Black',
      color: '#ff2244',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(100);

    this.tweens.add({
      targets: txt,
      y: 250,
      alpha: 0,
      duration: 1200,
      onComplete: () => txt.destroy()
    });
  }

  // ---- אפקטים ----
  _createUnderwaterEffect() {
    // גלי אור זורמים
    this.lightGraphics = this.add.graphics().setDepth(1).setAlpha(0.07);
    let t = 0;
    this.time.addEvent({
      delay: 60,
      loop: true,
      callback: () => {
        this.lightGraphics.clear();
        this.lightGraphics.lineStyle(15, 0x88ddff, 1);
        for (let i = 0; i < 5; i++) {
          const x = ((t * 30 + i * 160) % 900) - 50;
          this.lightGraphics.beginPath();
          this.lightGraphics.moveTo(x, 0);
          this.lightGraphics.lineTo(x + 40, 600);
          this.lightGraphics.strokePath();
        }
        t += 0.5;
      }
    });
  }

  _spawnBubble(x, y) {
    const bubble = this.add.graphics().setDepth(6);
    const r = Phaser.Math.Between(3, 8);
    bubble.lineStyle(1.5, 0x88ccff, 0.7);
    bubble.strokeCircle(x, y, r);
    bubble.fillStyle(0xaaddff, 0.15);
    bubble.fillCircle(x, y, r);

    this.tweens.add({
      targets: bubble,
      y: bubble.y - Phaser.Math.Between(60, 120),
      x: bubble.x + Phaser.Math.Between(-20, 20),
      alpha: 0,
      duration: Phaser.Math.Between(1500, 2500),
      onComplete: () => bubble.destroy()
    });
  }

  _gameOver() {
    if (this.bgMusic) this.bgMusic.stop();
    this.scene.start('GameOverScene', { score: this.score, level: this.waveManager.level });
  }
}
