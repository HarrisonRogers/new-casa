import LightRays from '@/components/lightRaysEffect';
import StrokeText from '@/components/strokeText';

export function HomeHero() {
  return (
    <section
      className="relative z-10 flex h-screen items-center justify-center overflow-hidden px-5 sm:px-8"
      aria-labelledby="home-title"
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

      <h1 id="home-title" className="relative z-10 w-full max-w-5xl">
        <StrokeText
          text="Interior AI"
          trigger="mount"
          fillMode="wipe"
          strokeColor="#83f4c4"
          fillColor="#f6f3ea"
          strokeWidth={1.15}
          drawDuration={1.25}
          fillDelay={0.14}
          stagger={0.035}
          ease="power3.out"
          fontSize={152}
          fontWeight={600}
          letterSpacing={-5}
          height="clamp(6.5rem, 17vw, 12.5rem)"
          style={{ fontFamily: "'Merriweather Variable', serif" }}
        />
      </h1>
    </section>
  );
}
