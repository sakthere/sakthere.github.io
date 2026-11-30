import { Component, ElementRef, HostListener, inject, NgZone, OnDestroy, ViewChild } from '@angular/core';

type Point = { x: number; y: number };
type Rocket = { start: Point; end: Point; delay: number; age: number; flight: number };
type Particle = Point & {
  vx: number; vy: number; age: number; life: number; size: number; spin: number;
  color: string; dark: boolean; confetti: boolean; trail: Point[]; sprite: HTMLCanvasElement;
};

@Component({
  selector: 'app-fireworks',
  standalone: true,
  template: '<canvas #overlay aria-hidden="true"></canvas>',
  styles: ['canvas { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 9; pointer-events: none; }'],
})
export class FireworksComponent implements OnDestroy {
  @ViewChild('overlay', { static: true }) private overlay!: ElementRef<HTMLCanvasElement>;
  private readonly zone = inject(NgZone);
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  private rockets: Rocket[] = [];
  private particles: Particle[] = [];
  private ctx: CanvasRenderingContext2D | null = null;
  private frame = 0;
  private lastTime = 0;
  private width = 0;
  private height = 0;
  private rocketColor = '#386FA4';

  launch(originX: number, originY: number): void {
    if (this.reduced.matches || document.hidden) return;
    this.zone.runOutsideAngular(() => {
      if (!this.ctx) this.resizeCanvas();
      if (!this.ctx) return;
      this.rocketColor = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#386FA4';
      for (let index = 0; index < 6 && this.rockets.length < 24; index++) {
        const x = this.width * (.18 + index * .128) + (Math.random() - .5) * this.width * .09;
        const height = Math.min(this.height * .43, Math.max(36, originY - 20));
        const y = Math.max(18, Math.min(this.height * .62, originY - height * (.6 + Math.random() * .4)));
        this.rockets.push({ start: { x: originX, y: originY }, end: { x, y }, delay: index * .35, age: 0, flight: .58 + Math.random() * .18 });
      }
      this.scheduleFrame();
    });
  }

  @HostListener('window:resize')
  resize(): void {
    if (this.ctx) this.zone.runOutsideAngular(() => this.resizeCanvas());
  }

  @HostListener('document:visibilitychange')
  visibilityChanged(): void {
    this.zone.runOutsideAngular(() => {
      if (document.hidden) this.stopFrame();
      else this.scheduleFrame();
    });
  }

  ngOnDestroy(): void {
    this.stopFrame();
    this.rockets = [];
    this.particles = [];
    this.sprites.clear();
  }

  private resizeCanvas(): void {
    const canvas = this.overlay.nativeElement;
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.width = bounds.width;
    this.height = bounds.height;
    canvas.width = Math.round(this.width * ratio);
    canvas.height = Math.round(this.height * ratio);
    this.ctx = canvas.getContext('2d');
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private scheduleFrame(): void {
    if (!this.frame && !document.hidden && (this.rockets.length || this.particles.length)) {
      this.frame = requestAnimationFrame(this.render);
    }
  }

  private stopFrame(): void {
    cancelAnimationFrame(this.frame);
    this.frame = this.lastTime = 0;
    this.ctx?.clearRect(0, 0, this.width, this.height);
  }

  private render = (time: number): void => {
    this.frame = 0;
    const ctx = this.ctx;
    if (!ctx || document.hidden) return;
    if (this.reduced.matches) {
      this.rockets = [];
      this.particles = [];
      this.stopFrame();
      return;
    }
    const dt = this.lastTime ? Math.min((time - this.lastTime) / 1000, .05) : 0;
    this.lastTime = time;
    ctx.clearRect(0, 0, this.width, this.height);
    this.rockets = this.rockets.filter(rocket => {
      rocket.age += dt;
      const progress = (rocket.age - rocket.delay) / rocket.flight;
      if (progress < 0) return true;
      if (progress >= 1) { this.burst(rocket.end); return false; }
      this.drawRocket(ctx, rocket, progress);
      return true;
    });
    this.particles = this.particles.filter(particle => {
      particle.age += dt;
      if (particle.age >= particle.life) return false;
      this.drawParticle(ctx, particle, dt);
      return true;
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (this.rockets.length || this.particles.length) this.scheduleFrame();
    else this.stopFrame();
  };

  private drawRocket(ctx: CanvasRenderingContext2D, rocket: Rocket, progress: number): void {
    const point = (t: number) => ({
      x: rocket.start.x + (rocket.end.x - rocket.start.x) * t,
      y: rocket.start.y + (rocket.end.y - rocket.start.y) * (1 - (1 - t) ** 2),
    });
    const head = point(progress), tail = point(Math.max(0, progress - .09));
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = .55;
    ctx.strokeStyle = this.rocketColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tail.x, tail.y);
    ctx.lineTo(head.x, head.y);
    ctx.stroke();
  }

  private burst(center: Point): void {
    const root = document.documentElement;
    const dark = root.dataset['theme'] === 'dark';
    const accent = getComputedStyle(root).getPropertyValue('--color-accent').trim() || '#A9CBEF';
    const palette = dark ? [accent, '#FFFFFF', '#BDF3FF', '#FFE1A0'] : ['#386FA4', '#E4572E', '#E9A23B', '#2A9D8F', '#6C4AB6'];
    const count = Math.min(dark ? 65 : 54, 500 - this.particles.length);
    const scale = Math.min(1, this.width / 620);
    for (let index = 0; index < count; index++) {
      const angle = (index / count) * Math.PI * 2 + Math.random() * .15;
      const speed = (55 + Math.random() * 115) * scale;
      const confetti = !dark && index % 9 === 0;
      const color = palette[index % palette.length];
      this.particles.push({
        ...center, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        age: 0, life: .72 + Math.random() * .46, size: (1.15 + Math.random() * 1.2) * (dark ? 1 : 1.25),
        spin: (Math.random() - .5) * 14, color, dark, confetti, trail: [], sprite: this.sprite(color, dark, confetti),
      });
    }
  }

  private sprite(color: string, dark: boolean, confetti: boolean): HTMLCanvasElement {
    const key = `${color}/${dark}/${confetti}`;
    const cached = this.sprites.get(key);
    if (cached) return cached;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const ctx = sprite.getContext('2d');
    if (ctx) {
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = dark ? 9 : 6;
      if (!dark) {
        ctx.globalAlpha = .35;
        ctx.fillRect(13, 14, 6, 4);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }
      if (confetti) ctx.fillRect(12, 14, 8, 4);
      else { ctx.beginPath(); ctx.arc(16, 16, 3, 0, Math.PI * 2); ctx.fill(); }
    }
    this.sprites.set(key, sprite);
    return sprite;
  }

  private drawParticle(ctx: CanvasRenderingContext2D, p: Particle, dt: number): void {
    if (!p.dark && !p.confetti) {
      p.trail.unshift({ x: p.x, y: p.y });
      if (p.trail.length > 5) p.trail.pop();
    }
    const drag = Math.exp(-1.65 * dt);
    p.vx *= drag;
    p.vy = p.vy * drag + 108 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const alpha = (1 - p.age / p.life) ** .8;
    ctx.globalCompositeOperation = p.dark ? 'lighter' : 'source-over';
    let from: Point = p;
    p.trail.forEach((to, index) => {
      ctx.globalAlpha = alpha * (1 - index / 5) * .5;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * (1 - index / 5);
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
      from = to;
    });
    ctx.globalAlpha = alpha;
    const radius = p.size * 4;
    if (p.confetti) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.age * p.spin);
      ctx.drawImage(p.sprite, -radius, -radius, radius * 2, radius * 2); ctx.restore();
    } else ctx.drawImage(p.sprite, p.x - radius, p.y - radius, radius * 2, radius * 2);
  }
}
