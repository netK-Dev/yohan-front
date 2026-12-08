'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import { DEFAULT_SHOWREEL_ASSETS } from '@/lib/constants/showreel';
import type { HeroContent, ShowreelContent } from '@/lib/types/page-content';
import { animateFilm } from './animate-film';
import styles from './HomeFilm.module.css';

function ReelHeading({ badge }: { badge: string }) {
  return (
    <>
      <p className={styles.kicker}>
        <i />
        Doens Production
      </p>
      <h2>
        Le <em>{badge.toLocaleLowerCase('fr')}.</em>
      </h2>
    </>
  );
}

function PlayDisc() {
  return (
    <span aria-hidden="true" className={styles.playDisc}>
      <span className={styles.triangle} />
    </span>
  );
}

export default function HomeFilm({
  hero,
  reel,
  frames,
}: {
  hero: HeroContent;
  reel: ShowreelContent;
  frames: { mediaUrl: string }[];
}) {
  const sequence = useRef<HTMLElement>(null);
  const preview = useRef<HTMLVideoElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [opened, setOpened] = useState(false);
  const [playbackFailed, setPlaybackFailed] = useState(false);
  const originalReel = reel.mp4Url === DEFAULT_SHOWREEL_ASSETS.mp4Url;
  const originalPoster =
    originalReel && reel.posterUrl === DEFAULT_SHOWREEL_ASSETS.posterUrl;
  const poster = originalPoster ? '/home-film/plateau.webp' : reel.posterUrl;
  const canPreview = originalReel && inView && !previewFailed;
  // Keep a closing preposition with its complement across the art-directed line break.
  const split = hero.title.match(/^(.+)\s+(à|de)$/i);
  const firstLine = split?.[1] ?? hero.title;
  const highlight = [split?.[2], hero.titleHighlight].filter(Boolean).join(' ');
  const posterImage = (
    <Image
      src={poster}
      alt=""
      width={1500}
      height={844}
      sizes="(max-width: 860px) 94vw, 81vw"
      unoptimized={!originalPoster}
      loading="eager"
      fetchPriority="high"
    />
  );

  useLayoutEffect(() => {
    if (sequence.current) return animateFilm(sequence.current, setInView);
  }, []);

  useEffect(() => {
    const video = preview.current;
    if (!video || !canPreview || paused || opened) return;
    let active = true;
    function syncPlayback() {
      if (!video) return;
      if (document.hidden) {
        video.pause();
        return;
      }
      if (!video.hasAttribute('src')) video.src = '/home-film/extrait.mp4';
      void video.play().catch((error: DOMException) => {
        if (active && error.name !== 'AbortError') setPaused(true);
      });
    }
    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      active = false;
      video.pause();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [canPreview, paused, opened]);

  useEffect(() => {
    if (!opened) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [opened]);

  function openFilm(event: MouseEvent<HTMLAnchorElement>) {
    const player = film.current;
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !dialog.current?.showModal ||
      !player
    )
      return;
    event.preventDefault();
    setPlaybackFailed(false);
    dialog.current.showModal();
    setOpened(true);
    preview.current?.pause();
    if (!player.hasAttribute('src') || player.error) player.src = reel.mp4Url;
    void player.play().catch(() => {
      /* Native controls remain available if autoplay is blocked. */
    });
  }

  function recoverFilm() {
    const player = film.current;
    if (
      player &&
      reel.webmUrl &&
      player.src !== reel.webmUrl &&
      player.canPlayType('video/webm')
    ) {
      player.src = reel.webmUrl;
      void player.play().catch(() => {});
    } else setPlaybackFailed(true);
  }

  return (
    <>
      <section
        className={styles.sequence}
        id="accueil"
        ref={sequence}
        aria-labelledby="hero-title"
      >
        <div className={styles.stage}>
          <div aria-hidden="true" className={styles.surface} />
          <header className={styles.mast}>
            <Link
              className={styles.signature}
              href="/"
              aria-label="Doens Production, accueil"
            >
              <Image src="/img/logo_yohan.png" alt="" width={44} height={39} />
              <span>
                Doens<span>Production</span>
              </span>
            </Link>
            <nav aria-label="Navigation principale">
              <Link href="/realisations">Réalisations</Link>
              <Link href="/about">À propos</Link>
              <Link href="/contact" className={styles.contactLink}>
                {hero.ctaSecondaryText} <span aria-hidden="true">↗</span>
              </Link>
            </nav>
          </header>
          <div className={styles.orbits} aria-hidden="true">
            <i />
            <i />
            <i />
            <b />
          </div>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>
              <i />
              Yohan Doens <span>/</span> Portfolio
            </p>
            <h1 id="hero-title">
              {firstLine} <br />
              <em>
                {highlight}
                {/[.!?…]$/.test(highlight) ? '' : '.'}
              </em>
            </h1>
            <p className={styles.heroDescription}>{hero.subtitle}</p>
            <div className={styles.heroActions}>
              <a
                className={styles.playLink}
                href={reel.mp4Url}
                onClick={openFilm}
              >
                <span className={styles.triangle} aria-hidden="true" />
                Voir le showreel
              </a>
              <Link className={styles.projectsLink} href="/realisations">
                {hero.ctaPrimaryText} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          {['mer', 'atelier'].map((name, index) => (
            <div
              key={name}
              aria-hidden="true"
              className={`${styles.filmPiece} ${styles.secondary} ${index === 0 ? styles.sea : styles.set}`}
            >
              <div className={styles.edge} />
              <Image
                src={frames[index]?.mediaUrl || `/home-film/${name}.webp`}
                unoptimized
                width={640}
                height={360}
                alt=""
              />
              <div className={styles.edge} />
            </div>
          ))}
          <div className={`${styles.filmPiece} ${styles.lead}`}>
            <div className={styles.edge} aria-hidden="true">
              <span>Doens Production</span>
              <span>{reel.badge}</span>
            </div>
            <a
              className={styles.screen}
              href={reel.mp4Url}
              aria-label="Lire le showreel intégral"
              onClick={openFilm}
            >
              {posterImage}
              <video
                ref={preview}
                className={styles.teaser}
                muted
                playsInline
                loop
                preload="none"
                aria-hidden="true"
                onPlaying={(event) =>
                  event.currentTarget.classList.add(styles.playing)
                }
                style={!canPreview ? { visibility: 'hidden' } : undefined}
                onError={() => setPreviewFailed(true)}
              />
              <PlayDisc />
            </a>
            <div className={styles.edge} aria-hidden="true">
              <span>Yohan Doens</span>
              {originalReel && <span>01:59</span>}
            </div>
          </div>
          <div className={styles.heroFoot}>
            <a href="#showreel" className={styles.scrollLink}>
              <span aria-hidden="true">↓</span>Défiler pour voir le film
            </a>
            <p>
              3D / VFX <i /> Motion design <i /> Court métrage
            </p>
          </div>
          <div className={styles.reelInfo}>
            <ReelHeading badge={reel.badge} />
          </div>
          <div className={styles.reelFoot}>
            <span>{hero.badge}</span>
            {canPreview && (
              <button
                className={styles.teaserToggle}
                type="button"
                onClick={() => setPaused(!paused)}
              >
                {paused ? 'Animer l’aperçu' : 'Figer l’aperçu'}
              </button>
            )}
            {originalReel && <span>01 min 59 s</span>}
          </div>
        </div>
        <div className={styles.marker} id="showreel" tabIndex={-1} />
        <section className={styles.staticReel} aria-label="Showreel">
          <ReelHeading badge={reel.badge} />
          <a
            className={styles.staticScreen}
            href={reel.mp4Url}
            onClick={openFilm}
            aria-label="Lire le showreel intégral"
          >
            {posterImage}
            <PlayDisc />
          </a>
          <div className={styles.staticFoot}>
            <span>{hero.badge}</span>
            {originalReel && <span>01 min 59 s</span>}
          </div>
        </section>
      </section>
      <dialog
        className={styles.cinema}
        ref={dialog}
        aria-labelledby="film-title"
        onClose={() => {
          film.current?.pause();
          setOpened(false);
        }}
      >
        <div className={styles.playerHead}>
          <h2 id="film-title">
            {reel.title} <span>/ Doens Production</span>
          </h2>
          <button
            type="button"
            aria-label="Fermer le lecteur"
            onClick={() => dialog.current?.close()}
          >
            Fermer <span aria-hidden="true">×</span>
          </button>
        </div>
        <video
          controls
          playsInline
          preload="none"
          ref={film}
          aria-label={reel.description}
          onError={recoverFilm}
        />
        {playbackFailed && (
          <p role="alert">
            La vidéo n’a pas pu être lue.{' '}
            {reel.youtubeUrl && (
              <a href={reel.youtubeUrl}>Voir le showreel sur YouTube ↗</a>
            )}
          </p>
        )}
      </dialog>
    </>
  );
}
