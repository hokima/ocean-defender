class HighScoreScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HighScoreScene' });
  }

  create() {
    this.add.image(400, 300, 'background');

    // כותרת
    this.add.text(400, 55, '🏆  לוח שיאים', {
      fontSize: '44px',
      fontFamily: 'Arial Black',
      color: '#ffd700',
      stroke: '#443300',
      strokeThickness: 5
    }).setOrigin(0.5);

    const scores = JSON.parse(localStorage.getItem('oceanScores') || '[]');

    if (scores.length === 0) {
      this.add.text(400, 300, 'אין ניקודים שמורים עדיין!\nשחק והשיג שיא!', {
        fontSize: '24px',
        fontFamily: 'Arial',
        color: '#88aacc',
        align: 'center'
      }).setOrigin(0.5);
    } else {
      // רקע טבלה
      const bg = this.add.graphics();
      bg.fillStyle(0x000033, 0.8);
      bg.fillRoundedRect(60, 105, 680, 390, 14);

      // כותרות עמודות
      const colX = [90, 160, 270, 430, 540, 640];
      const headers = ['#', 'שם', 'ניקוד', 'רמה', 'תאריך'];
      [90, 160, 270, 430, 540].forEach((x, i) => {
        this.add.text(x, 120, headers[i], {
          fontSize: '15px', fontFamily: 'Arial Black', color: '#aaccff'
        });
      });

      // קו הפרדה
      const line = this.add.graphics();
      line.lineStyle(1, 0x334466, 0.8);
      line.lineBetween(75, 143, 725, 143);

      // שורות ניקוד
      scores.forEach((entry, idx) => {
        const y = 155 + idx * 35;

        // צבע שורה לפי מיקום
        const bgColor = idx % 2 === 0 ? 0x001133 : 0x000000;
        const rowBg = this.add.graphics();
        rowBg.fillStyle(bgColor, 0.4);
        rowBg.fillRect(65, y - 5, 670, 32);

        let color;
        if (idx === 0) color = '#ffd700';      // זהב
        else if (idx === 1) color = '#c0c0c0'; // כסף
        else if (idx === 2) color = '#cd7f32'; // ארד
        else color = '#ccddee';

        // מדלייה לשלושת הראשונים
        const medals = ['🥇', '🥈', '🥉'];
        const rank = idx < 3 ? medals[idx] : `${idx + 1}.`;

        const rowData = [
          [90, rank],
          [160, entry.name],
          [270, entry.score.toLocaleString()],
          [430, `Level ${entry.level}`],
          [540, entry.date]
        ];

        rowData.forEach(([x, val]) => {
          this.add.text(x, y, String(val), {
            fontSize: '15px', fontFamily: 'Arial', color
          });
        });
      });
    }

    // כפתור חזור לתפריט
    const backBtn = this.add.text(400, 528, '← חזור לתפריט', {
      fontSize: '22px',
      fontFamily: 'Arial',
      color: '#ffffff',
      backgroundColor: '#003366',
      padding: { x: 22, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    backBtn.on('pointerover', () => backBtn.setStyle({ backgroundColor: '#0055aa' }));
    backBtn.on('pointerout', () => backBtn.setStyle({ backgroundColor: '#003366' }));
    backBtn.on('pointerdown', () => this.scene.start('MenuScene'));

    // כפתור מחק שיאים
    const clearBtn = this.add.text(400, 572, 'מחק שיאים', {
      fontSize: '13px',
      fontFamily: 'Arial',
      color: '#663333',
      padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    clearBtn.on('pointerover', () => clearBtn.setStyle({ color: '#ff4444' }));
    clearBtn.on('pointerout', () => clearBtn.setStyle({ color: '#663333' }));
    clearBtn.on('pointerdown', () => {
      localStorage.removeItem('oceanScores');
      this.scene.restart();
    });
  }
}
