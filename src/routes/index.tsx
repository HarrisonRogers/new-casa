import { Link, createFileRoute } from '@tanstack/react-router';

import LineWaves from '@/components/lineWaves';
import { buttonVariants } from '@/components/ui/button';
import BlurText from '@/components/blurText';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main className="relative h-svh overflow-hidden bg-background">
      <div className="absolute inset-0">
        <LineWaves
          enableMouseInteraction
          brightness={0.35}
          color1="#5ee9b5"
          color2="#00bc7d"
          color3="#007a55"
        />
      </div>

      <div className="pointer-events-none relative flex h-full flex-col items-center justify-center gap-8 px-6 text-center">
        <BlurText
          text="Interior AI"
          delay={200}
          animateBy="words"
          direction="top"
          className="font-serif text-5xl font-semibold tracking-tight text-foreground sm:text-7xl"
        />
        <Link
          to="/dashboard"
          className={buttonVariants({
            size: 'lg',
            className: 'pointer-events-auto',
          })}
        >
          Click to design
        </Link>
      </div>
    </main>
  );
}
