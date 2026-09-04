import InfiniteSpiral from '@/components/infiniteSpiral';
import { homeSpiralItems } from '@/features/home/homeSpiralItems';

export function HomeSpiralGallery() {
  return (
    <div className="animate-in fade-in fill-mode-both duration-2400 delay-[1000ms] ease-out motion-reduce:animate-none relative h-[440px] min-w-0 sm:h-[540px] lg:h-[min(720px,calc(100svh-10rem))] lg:min-h-[480px]">
      <InfiniteSpiral
        items={homeSpiralItems}
        animationMode="auto"
        speed={0.35}
        radius={170}
        cardWidth={190}
        cardHeight={140}
        verticalSpacing={64}
        perspective={1000}
        cardRadius={14}
        centerScale={1.12}
        edgeFade={0.3}
        edgeBlur={3}
        cardsPerTurn={7}
        pauseOnHover
      />
    </div>
  );
}
