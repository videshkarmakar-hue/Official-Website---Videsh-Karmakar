import React, {useEffect, useState} from 'react';

const SPLASH_DURATION = 3500;
const FADE_DURATION = 650;

export const SplashScreen: React.FC = () => {
  const [hidden, setHidden] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const hideTimer = window.setTimeout(() => setHidden(true), SPLASH_DURATION);
    const removeTimer = window.setTimeout(() => {
      setRemoved(true);
      document.body.style.overflow = prevOverflow;
    }, SPLASH_DURATION + FADE_DURATION);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (removed) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center overflow-y-auto bg-[#0D0D0D] transition-[opacity,visibility] duration-[650ms] ease-out"
      style={{
        opacity: hidden ? 0 : 1,
        visibility: hidden ? 'hidden' : 'visible',
        pointerEvents: hidden ? 'none' : 'auto',
      }}
      aria-hidden={hidden}
    >
      <div
        className="flex w-full max-w-3xl flex-col items-center gap-8 px-4 py-8 text-center"
        style={{animation: 'splash-appear 1s ease both'}}
      >
        <img
          src="https://cdn.phototourl.com/member/2026-12-19-c7367058-97da-4edc-9f1a-b5f4940223eb.png"
          alt="Videsh Karmakar — Developer and Music Producer"
          width={1734}
          height={907}
          referrerPolicy="no-referrer"
          className="block h-auto w-full max-w-[1734px] rounded-lg"
        />

        <div className="flex flex-col items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <p className="font-brand text-xl font-semibold tracking-tight text-[#F2F2F2]">
              Videsh Karmakar
            </p>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#A8A8A8]">
              Official Website
            </p>
          </div>

          <h1 className="font-display pt-2 text-[32px] leading-[36px] tracking-[0.25px] text-balance text-[#F2F2F2] uppercase md:text-[72px] md:leading-[74px] md:tracking-[0.5px]">
            Beyond the music.
          </h1>

          <p className="font-brand text-base leading-6 text-pretty text-[#A8A8A8]">
            &ldquo;Elegance in Every Experience.&rdquo;
          </p>
        </div>

        <div
          className="relative h-0.5 w-24 overflow-hidden rounded-full bg-[rgba(255,255,255,0.14)]"
          role="progressbar"
          aria-valuenow={65}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Loading official website"
        >
          <span
            className="absolute left-[-100%] top-0 h-full w-full rounded-full bg-[#F2F2F2]"
            style={{animation: 'splash-loading 2.8s ease-in-out forwards'}}
          />
        </div>
      </div>
    </div>
  );
};
