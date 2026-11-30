import { Component, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-telescope',
  standalone: true,
  template: `
    <button type="button" class="telescope" aria-haspopup="dialog" aria-label="Open the night sky" (click)="openSky(sky)">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m3 11 13-6 2 4-13 6-2-4Zm13-6 3-1.5 2 4L18 9M10 13v3m0 0-3 5m3-5 3 5"/>
      </svg>
    </button>
    <dialog #sky aria-labelledby="sky-title" (close)="resetReveal()">
      <header>
        <h2 id="sky-title">A little night sky</h2>
        <button type="button" class="close" aria-label="Close night sky" (click)="sky.close()">×</button>
      </header>
      <p role="status">{{ revealed ? 'You found ' + constellation.name + '.' : 'Pick any bright star to reveal a hidden constellation.' }}</p>
      <div class="sky" [class.sky-fading]="fading">
        <svg viewBox="0 0 100 60" aria-hidden="true" preserveAspectRatio="none">
          <g class="dust">
            <circle cx="9" cy="14" r=".35"/><circle cx="28" cy="16" r=".4"/>
            <circle cx="46" cy="10" r=".35"/><circle cx="61" cy="13" r=".5"/>
            <circle cx="95" cy="11" r=".35"/><circle cx="84" cy="47" r=".5"/>
            <circle cx="52" cy="52" r=".35"/><circle cx="14" cy="49" r=".45"/>
            <circle cx="72" cy="54" r=".35"/><circle cx="34" cy="43" r=".45"/>
          </g>
          @if (revealed) {
            <polyline class="connection" [attr.points]="constellation.points" pathLength="1"/>
          }
        </svg>
        @for (star of constellation.stars; track $index) {
          <button type="button" class="star" [class.revealed]="revealed" [style.left.%]="star.x" [style.top.%]="star.y / .6"
            [attr.aria-label]="'Reveal constellation from star ' + ($index + 1)" (click)="reveal()"></button>
        }
      </div>
    </dialog>
  `,
  styles: [`
    .telescope { position: fixed; z-index: 8; right: 1rem; bottom: max(1rem, env(safe-area-inset-bottom)); display: grid; place-items: center; width: 46px; height: 46px; border: 1px solid var(--color-border); border-radius: 50%; background: var(--color-surface); color: var(--color-accent-hover); }
    .telescope:hover { background: var(--color-accent-subtle); }
    .telescope svg { width: 23px; transform: scaleX(-1); fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    button { font: inherit; cursor: pointer; }
    button:focus-visible { outline: 2px solid #A9CBEF; outline-offset: 2px; }
    dialog { width: min(26rem, calc(100% - 2rem)); box-sizing: border-box; border: 1px solid #35495C; border-radius: .75rem; padding: 1rem; background: #101923; color: #E9F0F7; font: 1rem/1.45 var(--sans); }
    dialog::backdrop { background: #101923a8; }
    header { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
    h2 { margin: 0; font-family: var(--serif); font-size: 1.5rem; }
    p { color: #B5C4D3; min-height: 2.9em; margin: .5rem 0; }
    .close { width: 44px; height: 44px; border: 0; border-radius: .4rem; color: #E9F0F7; background: #253A51; font-size: 1.35rem; }
    .sky { position: relative; aspect-ratio: 5 / 3; background: #172431; border-radius: .45rem; }
    .sky svg { display: block; width: 100%; height: 100%; }
    .dust { fill: #A9CBEF; opacity: .5; }
    .connection { stroke: #A9CBEF; stroke-width: .3; fill: none; stroke-dasharray: 1; }
    .star { position: absolute; display: grid; place-items: center; width: 28px; height: 28px; padding: 0; transform: translate(-50%, -50%); border: 0; border-radius: 50%; background: transparent; }
    .star::after { content: ''; width: 5px; height: 5px; border-radius: 50%; background: #E9F0F7; }
    .star:hover::after, .star.revealed::after { box-shadow: 0 0 9px 2px #A9CBEF; }
    @media (prefers-reduced-motion: no-preference) {
      .sky > svg, .star { opacity: 1; transition: opacity 320ms ease-in-out; }
      .sky-fading > svg, .sky-fading .star { opacity: 0; }
      .connection { animation: draw .55s ease-out both; }
      @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
    }
  `],
})
export class TelescopeComponent implements OnDestroy {
  private readonly patterns = [
    { name: 'the Little Dipper', path: [[15, 34], [26, 29], [39, 29], [53, 24], [69, 18], [80, 26], [62, 31], [53, 24]] },
    { name: 'Cassiopeia', path: [[13, 24], [28, 38], [45, 21], [62, 39], [85, 24]] },
    { name: 'Orion', path: [[27, 15], [40, 28], [50, 30], [60, 32], [72, 47], [60, 32], [75, 15], [27, 15], [40, 28], [27, 47]] },
    { name: 'Cygnus', path: [[48, 11], [49, 29], [51, 50], [49, 29], [21, 38], [49, 29], [80, 19]] },
  ];
  private previous = -1;
  constellation = { name: '', points: '', stars: [] as { x: number; y: number }[] };
  revealed = false;
  fading = false;
  private fadeTimer?: ReturnType<typeof setTimeout>;
  private retryTimer?: ReturnType<typeof setTimeout>;

  openSky(sky: HTMLDialogElement): void {
    this.resetReveal();
    this.pickConstellation();
    sky.showModal();
  }

  reveal(): void {
    if (this.revealed) return;
    this.revealed = true;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.fadeTimer = setTimeout(() => this.fading = true, 1650);
    }
    this.retryTimer = setTimeout(() => {
      this.resetReveal();
      this.pickConstellation();
    }, 2000);
  }

  resetReveal(): void {
    clearTimeout(this.fadeTimer);
    clearTimeout(this.retryTimer);
    this.revealed = false;
    this.fading = false;
  }

  ngOnDestroy(): void {
    clearTimeout(this.fadeTimer);
    clearTimeout(this.retryTimer);
  }

  private pickConstellation(): void {
    const choices = this.patterns.filter((_, index) => index !== this.previous);
    const pattern = choices[Math.floor(Math.random() * choices.length)];
    this.previous = this.patterns.indexOf(pattern);
    const points = pattern.path.map(([x, y]) => `${x},${y}`);
    this.constellation = {
      name: pattern.name,
      points: points.join(' '),
      stars: [...new Set(points)].map(point => {
        const [x, y] = point.split(',').map(Number);
        return { x, y };
      }),
    };
  }
}
