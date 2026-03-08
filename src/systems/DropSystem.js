class DropSystem {
  constructor(scene) {
    this.scene = scene;
    this.drops = scene.physics.add.group();
  }

  spawnDrop(x, y) {
    const roll = Math.random();
    let type;
    if (roll < 0.40) type = 'hp';
    else if (roll < 0.70) type = 'weapon';
    else type = 'charge';

    const key = `drop_${type}`;
    const drop = this.drops.create(x, y, key);
    drop.dropType = type;
    drop.setDepth(12);
    drop.setVelocityY(50);  // נופל לאט למטה

    // עיגול אור מסביב
    this.scene.tweens.add({
      targets: drop,
      y: y + 8,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // הרס אחרי 8 שניות
    this.scene.time.delayedCall(8000, () => {
      if (drop.active) {
        this.scene.tweens.add({
          targets: drop,
          alpha: 0,
          duration: 500,
          onComplete: () => { if (drop.active) drop.destroy(); }
        });
      }
    });

    return drop;
  }

  applyDrop(drop, player) {
    switch (drop.dropType) {
      case 'hp':
        player.heal(30);
        this._showText(drop.x, drop.y, '+30 HP', '#ff4466');
        break;
      case 'weapon':
        player.upgradeWeapon();
        this._showText(drop.x, drop.y, 'WEAPON UP!', '#ffdd00');
        break;
      case 'charge':
        player.upgradeCharge();
        this._showText(drop.x, drop.y, 'CHARGE UP!', '#00ff88');
        break;
    }
    this.scene.sound.play('sfx_pickup', { volume: 0.6 });
    drop.destroy();
  }

  _showText(x, y, msg, color) {
    const txt = this.scene.add.text(x, y, msg, {
      fontSize: '16px',
      fontFamily: 'Arial Black',
      color: color,
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(25);

    this.scene.tweens.add({
      targets: txt,
      y: y - 50,
      alpha: 0,
      duration: 1000,
      onComplete: () => txt.destroy()
    });
  }
}
