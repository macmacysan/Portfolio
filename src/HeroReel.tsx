import { useEffect, useRef, useState } from "react";
import { site } from "./content";

export function HeroReel() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const enabled = useRef(false);

  function setPlayback(play: boolean) {
    const reel = video.current;
    if (!reel) return;
    if (!play) reel.pause();
    else reel.play().catch(error => {
      if (error.name !== "AbortError") setPlaying(false);
    });
  }

  useEffect(() => {
    const reel = video.current;
    if (!reel) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    enabled.current = !motion.matches;
    let visible = false;
    const update = () => {
      enabled.current = !motion.matches;
      setPlayback(visible && enabled.current);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      setPlayback(visible && enabled.current);
    });
    motion.addEventListener("change", update);
    observer.observe(reel);
    return () => {
      motion.removeEventListener("change", update);
      observer.disconnect();
      reel.pause();
    };
  }, [failed]);

  const poster = "/images/hero-reel.jpg";
  const description = site.brand + " with three keys illustrating an incoming email, automated routing and completion.";
  return <div className="heroReel">
    {failed ? <img src={poster} alt={description}/> : <>
      <video ref={video} src="/hero-reel.mp4" poster={poster} aria-label={description}
        muted loop playsInline preload="none" onError={() => setFailed(true)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}/>
      <button type="button" aria-label={playing ? "Pause showreel" : "Play showreel"}
        onClick={() => {
          enabled.current = !playing;
          setPlayback(enabled.current);
        }}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path fill="currentColor" d={playing ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M4 2v12l10-6z"}/>
        </svg>
        Showreel <span>00:15</span>
      </button>
    </>}
  </div>;
}
