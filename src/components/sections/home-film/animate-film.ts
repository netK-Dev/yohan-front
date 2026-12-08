import styles from './HomeFilm.module.css';

interface Geometry {
  w: number;
  h: number;
  mobile: boolean;
  runway: number;
  top: number;
  startY: number;
  endY: number;
  scale: number;
}

export function animateFilm(
  sequence: HTMLElement,
  onPreview: (visible: boolean) => void
) {
  function part(name: string) {
    const element = sequence.querySelector<HTMLElement>(`.${styles[name]}`);
    if (!element) throw new Error(`Missing film element: ${name}`);
    return element;
  }
  const stage = part('stage'),
    hero = part('heroCopy'),
    foot = part('heroFoot'),
    mast = part('mast');
  const info = part('reelInfo'),
    credits = part('reelFoot'),
    orbits = part('orbits');
  const lead = part('lead'),
    sea = part('sea'),
    set = part('set'),
    disc = part('playDisc');
  const scrollLink = part('scrollLink'),
    screen = part('screen');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection?.saveData;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  const smooth = (n: number) => {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  };
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  let layout: Geometry | null = null;
  let frame = 0;
  let lastProgress = -1;
  let eligible = false;
  function setEligibility(next: boolean) {
    if (eligible === next) return;
    eligible = next;
    onPreview(next);
  }

  function place(
    layer: HTMLElement,
    x: number,
    y: number,
    rotation: number,
    scale = 1
  ) {
    layer.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${rotation}deg) scale(${scale})`;
  }
  function reveal(element: HTMLElement, opacity: number) {
    element.style.opacity = String(opacity);
    element.inert = opacity < 0.12;
    element.style.visibility = opacity === 0 ? 'hidden' : '';
  }
  function draw() {
    frame = 0;
    if (!layout) return;
    const { w, h, mobile, runway, top, startY, endY, scale } = layout;
    const y = window.scrollY - top;
    const p = clamp(y / runway);
    setEligibility(!saveData && p > 0.86 && y < runway + h * 0.55);
    if (p === lastProgress) return;
    lastProgress = p;
    const t = smooth(p);
    const arc = Math.sin(Math.PI * t);
    const angle = t * Math.PI * 0.92;
    const spread = mobile && h < 680 ? 0.1 : mobile ? 0.145 : 0.24;
    place(
      lead,
      w * (mix(mobile ? 0.47 : 0.741, 0.5, t) + arc * (mobile ? 0.035 : 0.085)),
      mix(startY, endY, t) + arc * h * (mobile ? 0.04 : 0.07),
      -9 * (1 - t) + arc * 5,
      mix(scale, 1, t)
    );
    const satelliteAlpha = 1 - smooth((p - 0.17) / 0.57);
    place(
      sea,
      w * ((mobile ? 0.78 : 0.83) + 0.21 * Math.sin(angle)),
      startY - h * spread * Math.cos(angle) + h * t * 0.12,
      12 + t * 32,
      1 - t * 0.23
    );
    place(
      set,
      w * ((mobile ? 0.72 : 0.815) - 0.15 * Math.sin(angle)),
      startY + h * spread * Math.cos(angle) - h * 0.16 * t,
      15 - t * 48,
      1 - t * 0.32
    );
    sea.style.opacity = set.style.opacity = String(satelliteAlpha);
    orbits.style.opacity = String(1 - smooth(p / 0.8));
    orbits.style.transform = `translate(-50%,-50%) rotate(${-23 + t * 35}deg)`;
    hero.style.transform = `translate3d(0,calc(${mobile ? '0%' : '-50%'} - ${t * 60}px),0)`;
    reveal(hero, 1 - smooth(p / 0.54));
    reveal(foot, 1 - smooth(p / 0.34));
    reveal(mast, 1 - smooth((p - 0.18) / 0.36));
    const arriving = smooth((p - 0.42) / 0.49);
    reveal(info, arriving);
    reveal(credits, arriving);
    disc.style.opacity = String(arriving);
  }
  function requestDraw() {
    if (layout && !frame) frame = requestAnimationFrame(draw);
  }
  function measure() {
    const w = stage.clientWidth;
    const mobile = w <= 860;
    const enabled =
      !reduce.matches &&
      window.innerHeight >= (mobile ? 550 : 485) &&
      hero.offsetHeight < window.innerHeight * (mobile ? 0.56 : 0.76);
    sequence.classList.toggle(styles.motion, enabled);
    if (!enabled) {
      layout = null;
      setEligibility(false);
      [hero, foot, mast, info, credits, lead, sea, set, orbits, disc].forEach(
        (el) => {
          el.removeAttribute('style');
          el.inert = false;
        }
      );
      return;
    }
    const height = stage.clientHeight;
    const width = Math.min(
      w * (mobile ? 0.91 : 0.81),
      height * (mobile ? 1.1 : 1.12),
      1560
    );
    lead.style.width = width + 'px';
    const initialWidth = Math.min(
      w * (mobile ? 0.75 : 0.39),
      height * (mobile ? 0.49 : 0.94)
    );
    const endY = height * (mobile ? 0.53 : 0.565);
    const startY = mobile
      ? Math.max(
          height * 0.655,
          hero.offsetTop + hero.offsetHeight + initialWidth * 0.38 + 20
        )
      : height * 0.51;
    const halfFrame = lead.offsetHeight / 2;
    sequence.style.setProperty('--film-width', width + 'px');
    sequence.style.setProperty('--film-left', (w - width) / 2 + 'px');
    sequence.style.setProperty(
      '--info-bottom',
      height - endY + halfFrame + 10 + 'px'
    );
    sequence.style.setProperty('--foot-top', endY + halfFrame + 4 + 'px');
    layout = {
      w,
      h: height,
      mobile,
      top: sequence.getBoundingClientRect().top + scrollY,
      runway: sequence.offsetHeight - height,
      startY,
      endY,
      scale: initialWidth / width,
    };
    lastProgress = -1;
    draw();
  }
  function scrollToFilm(event: Event) {
    if (!layout) return;
    event.preventDefault();
    window.scrollTo({ top: layout.top + layout.runway, behavior: 'smooth' });
    screen.focus({ preventScroll: true });
  }
  scrollLink.addEventListener('click', scrollToFilm);
  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', measure);
  reduce.addEventListener('change', measure);
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(hero);
  measure();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    scrollLink.removeEventListener('click', scrollToFilm);
    window.removeEventListener('scroll', requestDraw);
    window.removeEventListener('resize', measure);
    reduce.removeEventListener('change', measure);
  };
}
