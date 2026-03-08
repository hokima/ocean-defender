class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // תמונות אמיתיות
    this.load.image('submarine', 'assets/images/submarine.png');
    this.load.image('shark',     'assets/images/shark.png');
    this.load.image('squid',     'assets/images/squid.png');
    this.load.image('fish_enemy','assets/images/fish_enemy.png');
    this.load.image('bubble',    'assets/images/bubble.png');
    this.load.image('rock',      'assets/images/rock.png');
    this.load.image('stingray',  'assets/images/stingray.png');

    // אודיו
    this.load.audio('music_bg',      ['assets/audio/music_bg.mp3']);
    this.load.audio('sfx_shoot',     ['assets/audio/sfx_shoot.ogg']);
    this.load.audio('sfx_missile',   ['assets/audio/sfx_missile.ogg']);
    this.load.audio('sfx_explosion', ['assets/audio/sfx_explosion.ogg']);
    this.load.audio('sfx_nuke',      ['assets/audio/sfx_nuke.ogg']);
    this.load.audio('sfx_pickup',    ['assets/audio/sfx_pickup.ogg']);
    this.load.audio('sfx_boss',      ['assets/audio/sfx_boss.ogg']);
    this.load.audio('sfx_lose_life', ['assets/audio/sfx_lose_life.ogg']);
    // torpedo, missile, explosion, drops - עדיין placeholder (יוחלפו מאוחר יותר)
  }

  create() {
    // יוצר textures זמניות עד שיש תמונות אמיתיות
    this._createPlaceholderTextures();
    this.scene.start('MenuScene');
  }

  _createPlaceholderTextures() {
    // רק טורפדו, טיל, פיצוץ ו-drops - שאר הספרייטים נטענים מקבצים אמיתיים

    // טורפדו
    const torpGfx = this.make.graphics({ x: 0, y: 0, add: false });
    torpGfx.fillStyle(0xffcc00, 1);
    torpGfx.fillEllipse(10, 4, 20, 8);
    torpGfx.generateTexture('torpedo', 20, 8);
    torpGfx.destroy();

    // טיל (charge)
    const missileGfx = this.make.graphics({ x: 0, y: 0, add: false });
    missileGfx.fillStyle(0xff4400, 1);
    missileGfx.fillEllipse(15, 6, 30, 12);
    missileGfx.fillStyle(0xff8800, 1);
    missileGfx.fillEllipse(15, 6, 20, 8);
    missileGfx.generateTexture('missile', 30, 12);
    missileGfx.destroy();

    // פיצוץ - עיגול כתום
    const expGfx = this.make.graphics({ x: 0, y: 0, add: false });
    expGfx.fillStyle(0xff6600, 0.9);
    expGfx.fillCircle(20, 20, 20);
    expGfx.fillStyle(0xffaa00, 0.8);
    expGfx.fillCircle(20, 20, 14);
    expGfx.fillStyle(0xffff00, 0.9);
    expGfx.fillCircle(20, 20, 8);
    expGfx.generateTexture('explosion', 40, 40);
    expGfx.destroy();

    // drop HP - לב אדום
    const hpGfx = this.make.graphics({ x: 0, y: 0, add: false });
    hpGfx.fillStyle(0xff2244, 1);
    hpGfx.fillCircle(10, 10, 10);
    hpGfx.generateTexture('drop_hp', 20, 20);
    hpGfx.destroy();

    // drop weapon - יהלום צהוב (4 משולשים)
    const wpGfx = this.make.graphics({ x: 0, y: 0, add: false });
    wpGfx.fillStyle(0xffdd00, 1);
    wpGfx.fillTriangle(10, 0, 20, 10, 10, 20); // ימין
    wpGfx.fillTriangle(10, 0, 0,  10, 10, 20); // שמאל
    wpGfx.generateTexture('drop_weapon', 20, 20);
    wpGfx.destroy();

    // drop charge - עיגול ירוק
    const chGfx = this.make.graphics({ x: 0, y: 0, add: false });
    chGfx.fillStyle(0x00ff88, 1);
    chGfx.fillCircle(10, 10, 10);
    chGfx.fillStyle(0x00cc66, 1);
    chGfx.fillTriangle(6, 14, 14, 14, 10, 4);
    chGfx.generateTexture('drop_charge', 20, 20);
    chGfx.destroy();

    // כדור מדוזה - עיגול כחול
    const jbGfx = this.make.graphics({ x: 0, y: 0, add: false });
    jbGfx.fillStyle(0x44aaff, 1);
    jbGfx.fillCircle(6, 6, 6);
    jbGfx.fillStyle(0xaaddff, 0.6);
    jbGfx.fillCircle(6, 6, 3);
    jbGfx.generateTexture('jellyfish_bullet', 12, 12);
    jbGfx.destroy();

    // כדור stingray - מעוין צהוב
    const sbGfx = this.make.graphics({ x: 0, y: 0, add: false });
    sbGfx.fillStyle(0xffee00, 1);
    sbGfx.fillTriangle(6, 0, 12, 6, 6, 12);
    sbGfx.fillTriangle(6, 0, 0, 6, 6, 12);
    sbGfx.generateTexture('stingray_bullet', 12, 12);
    sbGfx.destroy();

    // קוץ pufferfish - מלבן אדום-ורוד
    const psGfx = this.make.graphics({ x: 0, y: 0, add: false });
    psGfx.fillStyle(0xff4488, 1);
    psGfx.fillRect(0, 3, 14, 6);
    psGfx.generateTexture('puffer_spike', 14, 12);
    psGfx.destroy();

    // pufferfish - עיגול כתום עם קוצים
    const pfGfx = this.make.graphics({ x: 0, y: 0, add: false });
    pfGfx.fillStyle(0xff8800, 1);
    pfGfx.fillCircle(30, 30, 28);
    pfGfx.fillStyle(0xffaa44, 1);
    pfGfx.fillCircle(30, 30, 20);
    // קוצים בסיסיים
    pfGfx.fillStyle(0xff6600, 1);
    [[30,2],[30,58],[2,30],[58,30],[10,10],[50,10],[10,50],[50,50]].forEach(([x, y]) => {
      pfGfx.fillCircle(x, y, 4);
    });
    pfGfx.generateTexture('puffer_fish', 60, 60);
    pfGfx.destroy();

    // כדור תמנון בוס - עיגול ירוק קטן
    const obGfx = this.make.graphics({ x: 0, y: 0, add: false });
    obGfx.fillStyle(0x00ff88, 1);
    obGfx.fillCircle(5, 5, 5);
    obGfx.generateTexture('octopus_bullet', 10, 10);
    obGfx.destroy();

    // לוויתן בוס - אליפסה כהה גדולה
    const wbGfx = this.make.graphics({ x: 0, y: 0, add: false });
    wbGfx.fillStyle(0x112244, 1);
    wbGfx.fillEllipse(65, 25, 130, 50);
    wbGfx.fillStyle(0x223366, 1);
    wbGfx.fillEllipse(65, 25, 100, 35);
    wbGfx.fillStyle(0x334477, 1);
    wbGfx.fillCircle(90, 20, 8); // עין
    wbGfx.generateTexture('whale_boss', 130, 50);
    wbGfx.destroy();

    // רקע - שכבות כחול
    const bgGfx = this.make.graphics({ x: 0, y: 0, add: false });
    bgGfx.fillStyle(0x001a33, 1);
    bgGfx.fillRect(0, 0, 800, 600);
    bgGfx.fillStyle(0x003366, 1);
    bgGfx.fillRect(0, 300, 800, 300);
    // בועות
    for (let i = 0; i < 30; i++) {
      const x = Phaser.Math.Between(0, 800);
      const y = Phaser.Math.Between(0, 600);
      const r = Phaser.Math.Between(2, 8);
      bgGfx.fillStyle(0x4499cc, 0.15);
      bgGfx.fillCircle(x, y, r);
    }
    bgGfx.generateTexture('background', 800, 600);
    bgGfx.destroy();
  }
}
