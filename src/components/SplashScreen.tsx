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
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#0c141d] transition-[opacity,visibility] duration-[650ms] ease-out"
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
          src="https://cdn.phototourl.com/member/2026-09-24-d3b8ff6f-f0d4-43e0-9082-9f39cc851774.png"
          alt="Videsh Karmakar"
          referrerPolicy="no-referrer"
          className="mb-8 h-[105px] w-[105px] rounded-full border border-[rgba(216,230,243,0.18)] object-cover max-[480px]:h-[90px] max-[480px]:w-[90px]"
        />

        <h1 className="font-display text-[clamp(21px,4vw,29px)] font-semibold tracking-[-0.02em] text-[#f2f8fd]">
          Videsh Karmakar
        </h1>

        <p className="mt-[13px] text-[11px] font-normal uppercase leading-[1.8] tracking-[2.2px] text-[#d8e6f3]/70 max-[480px]:text-[9px] max-[480px]:tracking-[1.6px]">
          Creative Art Isn&apos;t Passion.
          <br />
          It&apos;s My Existence.
        </p>

        <div
          className="relative mt-[43px] h-[2px] w-[75px] overflow-hidden bg-[rgba(216,230,243,0.18)]"
          aria-hidden="true"
        >
          <span
            className="absolute left-[-100%] top-0 h-full w-full bg-[#d8e6f3]"
            style={{animation: 'splash-loading 2.8s ease-in-out forwards'}}
          />
        </div>
      </div>

      <div className="absolute bottom-[30px] text-[10px] uppercase tracking-[2px] text-[#d8e6f3]/45">
        Official Website
      </div>
    </div>
  );
};
