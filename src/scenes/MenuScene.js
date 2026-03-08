class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    // רקע
    this.add.image(400, 300, 'background');

    // כותרת
    this.add.text(400, 120, 'OCEAN DEFENDER', {
      fontSize: '52px',
      fontFamily: 'Arial Black',
      color: '#00ccff',
      stroke: '#003366',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(400, 185, '- הגן על האוקיינוס -', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#88ddff'
    }).setOrigin(0.5);

    // צוללת אנימציה בתפריט
    const sub = this.add.image(400, 310, 'submarine').setScale(1.5);
    this.tweens.add({
      targets: sub,
      x: 420,
      y: 325,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // כפתור התחל
    const startBtn = this.add.text(400, 440, '▶  התחל משחק', {
      fontSize: '28px',
      fontFamily: 'Arial',
      color: '#ffffff',
      backgroundColor: '#005599',
      padding: { x: 24, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => startBtn.setStyle({ backgroundColor: '#0077cc' }));
    startBtn.on('pointerout', () => startBtn.setStyle({ backgroundColor: '#005599' }));
    startBtn.on('pointerdown', () => this.scene.start('GameScene'));

    // כפתור לוח שיאים
    const hsBtn = this.add.text(400, 500, '🏆  לוח שיאים', {
      fontSize: '22px',
      fontFamily: 'Arial',
      color: '#ffdd00',
      backgroundColor: '#332200',
      padding: { x: 20, y: 9 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    hsBtn.on('pointerover', () => hsBtn.setStyle({ backgroundColor: '#553300' }));
    hsBtn.on('pointerout', () => hsBtn.setStyle({ backgroundColor: '#332200' }));
    hsBtn.on('pointerdown', () => this.scene.start('HighScoreScene'));

    // הסבר מקשים
    this.add.text(400, 556, 'WASD / חצים = תנועה   Z = ירייה   X = חזק Charge   SPACE = NUKE', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#6699aa'
    }).setOrigin(0.5);

    // גלים אנימציה בתחתית
    this._animateWaves();
  }

  _animateWaves() {
    const graphics = this.add.graphics();
    let t = 0;
    this.time.addEvent({
      delay: 50,
      loop: true,
      callback: () => {
        graphics.clear();
        graphics.lineStyle(1, 0x0055aa, 0.3);
        for (let w = 0; w < 3; w++) {
          graphics.beginPath();
          for (let x = 0; x <= 800; x += 5) {
            const y = 570 + w * 12 + Math.sin((x / 80) + t + w) * 6;
            if (x === 0) graphics.moveTo(x, y);
            else graphics.lineTo(x, y);
          }
          graphics.strokePath();
        }
        t += 0.05;
      }
    });
  }
}
