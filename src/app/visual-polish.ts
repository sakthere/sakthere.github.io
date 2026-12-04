const cardSelector = '.case-study-grid .project, .writing-card, .skill-grid article';

/** Decorative enhancements run outside Angular and leave the original content intact. */
export function installVisualPolish(host: HTMLElement): () => void {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const cleanups = [
    countProof(host, reduced),
    followPointer(host, reduced, finePointer),
    scrollProgress(host, reduced),
  ];
  return () => cleanups.forEach(cleanup => cleanup());
}

function countProof(host: HTMLElement, reduced: MediaQueryList): () => void {
  const proof = host.querySelector('.recruiter-proof');
  if (!proof || reduced.matches || !('IntersectionObserver' in window)) return () => {};

  const metrics = Array.from(proof.querySelectorAll<HTMLElement>('strong')).flatMap(item => {
    const value = item.querySelector('.metric-value')?.textContent ?? '';
    const overlay = item.querySelector('.metric-animation');
    const parts = value.match(/^(\D*)(\d+)(\D*)$/);
    return parts && overlay ? [{ item, overlay, parts }] : [];
  });
  let frame = 0;
  const finish = () => {
    cancelAnimationFrame(frame);
    metrics.forEach(({ item, overlay }) => {
      item.classList.remove('metric-counting');
      overlay.textContent = '';
    });
  };
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    if (reduced.matches) return;

    const start = performance.now();
    const tick = (now: number) => {
      const fraction = Math.min(1, (now - start) / 720);
      if (fraction === 1 || reduced.matches) {
        finish();
        return;
      }
      const progress = 1 - (1 - fraction) ** 3;
      metrics.forEach(({ item, overlay, parts }) => {
        overlay.textContent = parts[1] + Math.floor(Number(parts[2]) * progress) + parts[3];
        item.classList.add('metric-counting');
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }, { threshold: .25 });
  observer.observe(proof);
  return () => {
    observer.disconnect();
    finish();
  };
}

function followPointer(host: HTMLElement, reduced: MediaQueryList, fine: MediaQueryList): () => void {
  let frame = 0;
  let card: HTMLElement | null = null;
  let x = 0;
  let y = 0;
  const onMove = (event: PointerEvent) => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    card = event.target instanceof Element ? event.target.closest<HTMLElement>(cardSelector) : null;
    if (!card) return;
    x = event.clientX;
    y = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!card) return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${x - bounds.left}px`);
      card.style.setProperty('--my', `${y - bounds.top}px`);
    });
  };
  host.addEventListener('pointermove', onMove, { passive: true });
  return () => {
    host.removeEventListener('pointermove', onMove);
    cancelAnimationFrame(frame);
  };
}

function scrollProgress(host: HTMLElement, reduced: MediaQueryList): () => void {
  if (CSS.supports('animation-timeline: scroll(root block)')) return () => {};
  const header = host.querySelector<HTMLElement>('.site-header');
  if (!header) return () => {};
  let frame = 0;
  const update = () => {
    if (frame || reduced.matches) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const distance = document.documentElement.scrollHeight - innerHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
      header.style.setProperty('--scroll-progress', String(progress));
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  reduced.addEventListener('change', update);
  update();
  return () => {
    window.removeEventListener('scroll', update);
    window.removeEventListener('resize', update);
    reduced.removeEventListener('change', update);
    cancelAnimationFrame(frame);
  };
}
