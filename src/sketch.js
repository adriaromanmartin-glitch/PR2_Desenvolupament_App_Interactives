import p5 from 'p5';

let progress = 0;
let visualSize = 80;
let nightMode = false;
let p5Instance = null;
let particles = [];
let leafTime = 0;

export function updateSketch(newProgress, newSize, isNightMode) {
  progress = newProgress;
  visualSize = newSize;
  nightMode = isNightMode;
}

class Particle {
  constructor(p) {
    this.p = p;
    this.reset();
  }

  reset() {
    this.angle = this.p.random(360);
    this.radius = this.p.random(30, 120);
    this.speed = this.p.random(0.2, 0.8);
    this.size = this.p.random(2, 5);
    this.opacity = this.p.random(0.2, 0.7);
    this.drift = this.p.random(-0.5, 0.5);
    this.life = 1;
    this.decay = this.p.random(0.003, 0.008);
  }

  update() {
    this.angle += this.speed;
    this.radius += this.drift * 0.1;
    this.life -= this.decay;
    if (this.life <= 0) this.reset();
  }

  draw() {
    const x = this.p.cos(this.angle) * this.radius;
    const y = this.p.sin(this.angle) * this.radius;
    const alpha = this.opacity * this.life * 255 * progress;
    if (nightMode) {
      this.p.fill(142, 195, 120, alpha);
    } else {
      this.p.fill(60, 130, 40, alpha);
    }
    this.p.noStroke();
    this.p.circle(x, y, this.size);
  }
}

new p5((p) => {
  p5Instance = p;

  p.setup = () => {
    const canvas = p.createCanvas(320, 320);
    canvas.parent('p5-container');
    p.angleMode(p.DEGREES);

    for (let i = 0; i < 40; i++) {
      particles.push(new Particle(p));
      particles[i].angle = p.random(360);
      particles[i].life = p.random(0.1, 1);
    }
  };

  p.draw = () => {
    p.clear();

    p.translate(p.width / 2, p.height / 2);

    const petals = 8;
    const growth = p.map(progress, 0, 1, 6, visualSize * 0.85);
    const wobble = p.sin(p.frameCount * 0.5) * 1.5;

    // Outer glow ring
    if (progress > 0.05) {
      const glowAlpha = p.map(progress, 0, 1, 0, 30);
      for (let r = 3; r > 0; r--) {
        if (nightMode) {
          p.fill(142, 195, 120, glowAlpha / r);
        } else {
          p.fill(60, 130, 40, glowAlpha / r);
        }
        p.noStroke();
        p.circle(0, 0, (growth * 2.8 + wobble) * r * 0.6);
      }
    }

    // Petals — organic leaf shapes
    p.push();
    for (let i = 0; i < petals; i++) {
      p.rotate(360 / petals);
      const petalGrowth = growth + p.sin(p.frameCount * 0.8 + i * 45) * (growth * 0.05);
      const alpha = p.map(progress, 0, 1, 0, nightMode ? 200 : 180);

      if (nightMode) {
        p.fill(100 + i * 5, 185 + i * 1.5, 100 + i * 2, alpha);
      } else {
        p.fill(55 + i * 4, 140 + i * 3, 50 + i * 2, alpha);
      }
      p.noStroke();

      p.beginShape();
      p.vertex(0, 0);
      p.bezierVertex(
        petalGrowth * 0.5, -petalGrowth * 0.25,
        petalGrowth * 1.1, -petalGrowth * 0.18,
        petalGrowth, 0
      );
      p.bezierVertex(
        petalGrowth * 1.1, petalGrowth * 0.18,
        petalGrowth * 0.5, petalGrowth * 0.25,
        0, 0
      );
      p.endShape();
    }
    p.pop();

    // Inner petals layer
    p.push();
    p.rotate(22.5);
    const innerPetals = 6;
    for (let i = 0; i < innerPetals; i++) {
      p.rotate(360 / innerPetals);
      const ig = growth * 0.55 + p.sin(p.frameCount * 1.2 + i * 60) * (growth * 0.04);
      const alpha2 = p.map(progress, 0, 1, 0, nightMode ? 150 : 130);

      if (nightMode) {
        p.fill(180, 230, 160, alpha2);
      } else {
        p.fill(100, 185, 80, alpha2);
      }
      p.noStroke();

      p.beginShape();
      p.vertex(0, 0);
      p.bezierVertex(ig * 0.5, -ig * 0.3, ig * 1.1, -ig * 0.22, ig, 0);
      p.bezierVertex(ig * 1.1, ig * 0.22, ig * 0.5, ig * 0.3, 0, 0);
      p.endShape();
    }
    p.pop();

    // Particles
    if (progress > 0.1) {
      particles.forEach(pt => {
        pt.update();
        pt.draw();
      });
    }

    // Center stamen
    const cSize = 22 + progress * 20 + p.sin(p.frameCount * 1.5) * 1.5;
    const goldAlpha = p.map(progress, 0, 0.05, 0, 255);

    // Outer ring of center
    if (nightMode) {
      p.fill(220, 190, 100, goldAlpha * 0.5);
    } else {
      p.fill(200, 160, 60, goldAlpha * 0.4);
    }
    p.noStroke();
    p.circle(0, 0, cSize + 8);

    // Main center
    if (nightMode) {
      p.fill(240, 210, 120, goldAlpha);
    } else {
      p.fill(210, 175, 70, goldAlpha);
    }
    p.circle(0, 0, cSize);

    // Center dot
    if (nightMode) {
      p.fill(255, 245, 180, goldAlpha);
    } else {
      p.fill(255, 240, 160, goldAlpha);
    }
    p.circle(0, 0, cSize * 0.4);

    leafTime += 0.01;
  };
});
