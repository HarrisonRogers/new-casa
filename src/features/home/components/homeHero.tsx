import { useCallback, useState } from 'react';

import LightRays from '@/components/lightRaysEffect';
import StrokeText from '@/components/strokeText';
import TextType from '@/components/typingText';

export function HomeHero() {
  const [isTitleComplete, setIsTitleComplete] = useState(false);
  const handleTitleComplete = useCallback(() => {
    setIsTitleComplete(true);
  }, []);

  return (
    <section
      className="relative z-10 flex h-screen items-center justify-center overflow-hidden px-5 sm:px-8"
      aria-labelledby="home-title"
      aria-describedby="home-tagline"
    >
      <div className="absolute inset-0" aria-hidden="true">
        <LightRays
          raysOrigin="bottom-center"
          raysColor="#86efc2"
          raysSpeed={1}
          lightSpread={0.5}
          rayLength={0.9}
          followMouse
          mouseInfluence={0.4}
          noiseAmount={0}
          distortion={0}
          className="custom-rays"
          pulsating={false}
          fadeDistance={0.5}
          saturation={0.4}
        />
      </div>

      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center">
        <h1 id="home-title" className="relative z-10 w-full max-w-5xl">
          <StrokeText
            text="Interior AI"
            trigger="mount"
            fillMode="wipe"
            strokeColor="#83f4c4"
            fillColor="#f6f3ea"
            strokeWidth={1.15}
            drawDuration={1}
            fillDelay={0.14}
            stagger={0.035}
            ease="power3.out"
            fontSize={152}
            fontWeight={600}
            letterSpacing={-5}
            height="clamp(6.5rem, 17vw, 12.5rem)"
            style={{ fontFamily: "'Merriweather Variable', serif" }}
            onAnimationComplete={handleTitleComplete}
          />
        </h1>

        <p id="home-tagline" className="sr-only">
          Design your next dream
        </p>

        <div className="min-h-8 text-center" aria-hidden="true">
          {isTitleComplete && (
            <TextType
              as="p"
              text="Design your next dream"
              typingSpeed={80}
              loop={false}
              showCursor
              cursorCharacter="|"
              className="text-base font-medium tracking-[0.12em] text-[#f6f3ea]/75 sm:text-3xl"
              cursorClassName="text-[#86efc2]"
            />
          )}
        </div>
      </div>
    </section>
  );
}
