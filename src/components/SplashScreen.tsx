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
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#0D0D0D] transition-[opacity,visibility] duration-[650ms] ease-out"
      style={{
        opacity: hidden ? 0 : 1,
        visibility: hidden ? 'hidden' : 'visible',
        pointerEvents: hidden ? 'none' : 'auto',
      }}
      aria-hidden={hidden}
    >
      <div
        className="flex flex-col items-center px-6 text-center"
        style={{animation: 'splash-appear 1s ease both'}}
      >
        <img
          src="https://cdn.phototourl.com/member/2026-12-19-c7367058-97da-4edc-9f1a-b5f4940223eb.png"
          alt="Videsh Karmakar — Developer and Music Producer"
          width={1734}
          height={907}
          referrerPolicy="no-referrer"
          className="h-auto w-[1734px] max-w-full rounded-2xl"
        />

        <div
          className="relative mt-8 h-px w-24 overflow-hidden bg-[rgba(255,255,255,0.14)]"
          aria-hidden="true"
        >
          <span
            className="absolute left-[-100%] top-0 h-full w-full bg-[#F2F2F2]"
            style={{animation: 'splash-loading 2.8s ease-in-out forwards'}}
          />
        </div>
      </div>

      <div className="absolute bottom-8 font-mono text-[10px] tracking-[0.06em] text-[#707070]">
        Official website
      </div>
    </div>
  );
};
