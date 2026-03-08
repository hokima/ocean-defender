class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.finalScore = data.score || 0;
    this.finalLevel = data.level || 1;
  }

  create() {
    this.add.image(400, 300, 'background');

    // GAME OVER כותרת
    this.add.text(400, 80, 'GAME OVER', {
      fontSize: '60px',
      fontFamily: 'Arial Black',
      color: '#ff2200',
      stroke: '#440000',
      strokeThickness: 7
    }).setOrigin(0.5);

    this.add.text(400, 155, `Level Reached: ${this.finalLevel}`, {
      fontSize: '22px',
      fontFamily: 'Arial',
      color: '#88ddff'
    }).setOrigin(0.5);

    this.add.text(400, 195, `Score: ${this.finalScore.toLocaleString()}`, {
      fontSize: '30px',
      fontFamily: 'Arial Black',
      color: '#ffdd00',
      stroke: '#443300',
      strokeThickness: 4
    }).setOrigin(0.5);

    // שמירת ניקוד + הצגת שם
    this.time.delayedCall(300, () => {
      let playerName = window.prompt('הזן שם לשמירת הניקוד:', 'Player') || 'Anonymous';
      playerName = playerName.trim().slice(0, 16) || 'Anonymous';
      this._saveScore(playerName);
      this._showScoreTable();
      this._showButtons();
    });
  }

  _saveScore(name) {
    const entry = {
      name,
      score: this.finalScore,
      level: this.finalLevel,
      date: new Date().toLocaleDateString('he-IL')
    };
    const scores = JSON.parse(localStorage.getItem('oceanScores') || '[]');
    scores.push(entry);
    scores.sort((a, b) => b.score - a.score);
    scores.splice(10); // top 10 בלבד
    localStorage.setItem('oceanScores', JSON.stringify(scores));
  }

  _showScoreTable() {
    const scores = JSON.parse(localStorage.getItem('oceanScores') || '[]');

    // רקע לטבלה
    const bg = this.add.graphics();
    bg.fillStyle(0x000033, 0.75);
    bg.fillRoundedRect(100, 230, 600, 230, 12);

    this.add.text(400, 248, '🏆  TOP SCORES', {
      fontSize: '18px',
      fontFamily: 'Arial Black',
      color: '#ffdd00'
    }).setOrigin(0.5);

    // כותרות עמודות
    const headers = ['#', 'שם', 'ניקוד', 'רמה', 'תאריך'];
    const colX = [130, 200, 340, 460, 550];
    headers.forEach((h, i) => {
      this.add.text(colX[i], 272, h, {
        fontSize: '13px', fontFamily: 'Arial Black', color: '#aaccff'
      });
    });

    // שורות ניקוד
    scores.slice(0, 7).forEach((entry, idx) => {
      const y = 296 + idx * 23;
      const isNew = entry.score === this.finalScore && entry.level === this.finalLevel;
      const color = isNew ? '#ffff88' : (idx === 0 ? '#ffd700' : idx === 1 ? '#c0c0c0' : idx === 2 ? '#cd7f32' : '#ffffff');

      [
        `${idx + 1}.`,
        entry.name,
        entry.score.toLocaleString(),
        `Lv.${entry.level}`,
        entry.date
      ].forEach((val, ci) => {
        this.add.text(colX[ci], y, val, {
          fontSize: '13px', fontFamily: 'Arial', color
        });
      });
    });
  }

  _showButtons() {
    // כפתור נסה שוב
    const retryBtn = this.add.text(280, 488, '↺  נסה שוב', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#ffffff',
      backgroundColor: '#005500',
      padding: { x: 18, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    retryBtn.on('pointerover', () => retryBtn.setStyle({ backgroundColor: '#007700' }));
    retryBtn.on('pointerout', () => retryBtn.setStyle({ backgroundColor: '#005500' }));
    retryBtn.on('pointerdown', () => this.scene.start('GameScene'));

    // כפתור תפריט
    const menuBtn = this.add.text(520, 488, '⌂  תפריט', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#aaaaaa',
      backgroundColor: '#222222',
      padding: { x: 18, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    menuBtn.on('pointerover', () => menuBtn.setStyle({ color: '#ffffff' }));
    menuBtn.on('pointerout', () => menuBtn.setStyle({ color: '#aaaaaa' }));
    menuBtn.on('pointerdown', () => this.scene.start('MenuScene'));

    // כפתור גבוהים
    const hsBtn = this.add.text(400, 548, '🏆  לוח שיאים מלא', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffdd00',
      backgroundColor: '#332200',
      padding: { x: 14, y: 7 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    hsBtn.on('pointerover', () => hsBtn.setStyle({ backgroundColor: '#553300' }));
    hsBtn.on('pointerout', () => hsBtn.setStyle({ backgroundColor: '#332200' }));
    hsBtn.on('pointerdown', () => this.scene.start('HighScoreScene'));
  }
}
