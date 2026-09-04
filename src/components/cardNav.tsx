import { Show, SignUpButton } from '@clerk/tanstack-react-start';
import { useNavigate } from '@tanstack/react-router';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { GoArrowUpRight } from 'react-icons/go';

import SpecularButton from '@/components/specularButton';
import { cn } from '@/lib/utils';

type CardNavLink = {
  label: string;
  href?: string;
  ariaLabel: string;
};

type CardNavItem = {
  label: string;
  bgColor?: string;
  textColor?: string;
  className?: string;
  links: CardNavLink[];
};

interface CardNavProps {
  logo: string;
  items: CardNavItem[];
  className?: string;
  ease?: string;
  baseColor?: string;
  menuColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
  theme?: 'light' | 'dark';
}

const themeDefaults = {
  light: {
    baseColor: '#fff',
    menuColor: '#000',
    buttonBgColor: '#111',
    buttonTextColor: '#111',
  },
  dark: {
    baseColor: '#111',
    menuColor: '#fff',
    buttonBgColor: '#fff',
    buttonTextColor: '#fff',
  },
} as const;

const CardNav: React.FC<CardNavProps> = ({
  logo,
  items,
  className = '',
  ease = 'power3.out',
  baseColor,
  menuColor,
  buttonBgColor,
  buttonTextColor,
  theme = 'light',
}) => {
  const navigate = useNavigate();
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const resolvedBaseColor = baseColor ?? themeDefaults[theme].baseColor;
  const resolvedMenuColor = menuColor ?? themeDefaults[theme].menuColor;
  const resolvedButtonBgColor =
    buttonBgColor ?? themeDefaults[theme].buttonBgColor;
  const resolvedButtonTextColor =
    buttonTextColor ?? themeDefaults[theme].buttonTextColor;
  const isDark = theme === 'dark';

  const calculateHeight = () => {
    const navEl = navRef.current;
    if (!navEl) return 260;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (isMobile) {
      const contentEl = navEl.querySelector('.card-nav-content');
      if (contentEl instanceof HTMLElement) {
        const wasVisible = contentEl.style.visibility;
        const wasPointerEvents = contentEl.style.pointerEvents;
        const wasPosition = contentEl.style.position;
        const wasHeight = contentEl.style.height;

        contentEl.style.visibility = 'visible';
        contentEl.style.pointerEvents = 'auto';
        contentEl.style.position = 'static';
        contentEl.style.height = 'auto';

        contentEl.offsetHeight;

        const topBar = 60;
        const padding = 16;
        const contentHeight = contentEl.scrollHeight;

        contentEl.style.visibility = wasVisible;
        contentEl.style.pointerEvents = wasPointerEvents;
        contentEl.style.position = wasPosition;
        contentEl.style.height = wasHeight;

        return topBar + contentHeight + padding;
      }
    }
    return 260;
  };

  const createTimeline = () => {
    const navEl = navRef.current;
    if (!navEl) return null;

    gsap.set(navEl, { height: 60, overflow: 'hidden' });
    gsap.set(cardsRef.current, { y: 50, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    tl.to(navEl, {
      height: calculateHeight,
      duration: 0.4,
      ease,
    });

    tl.to(
      cardsRef.current,
      { y: 0, opacity: 1, duration: 0.4, ease, stagger: 0.08 },
      '-=0.1',
    );

    return tl;
  };

  useLayoutEffect(() => {
    const tl = createTimeline();
    tlRef.current = tl;

    return () => {
      tl?.kill();
      tlRef.current = null;
    };
  }, [ease, items]);

  useLayoutEffect(() => {
    const handleResize = () => {
      if (!tlRef.current) return;

      if (isExpanded) {
        const newHeight = calculateHeight();
        gsap.set(navRef.current, { height: newHeight });

        tlRef.current.kill();
        const newTl = createTimeline();
        if (newTl) {
          newTl.progress(1);
          tlRef.current = newTl;
        }
      } else {
        tlRef.current.kill();
        const newTl = createTimeline();
        if (newTl) {
          tlRef.current = newTl;
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isExpanded]);

  const toggleMenu = () => {
    const tl = tlRef.current;
    if (!tl) return;
    if (!isExpanded) {
      setIsHamburgerOpen(true);
      setIsExpanded(true);
      tl.play(0);
    } else {
      setIsHamburgerOpen(false);
      tl.eventCallback('onReverseComplete', () => setIsExpanded(false));
      tl.reverse();
    }
  };

  const setCardRef = (i: number) => (el: HTMLDivElement | null) => {
    if (el) cardsRef.current[i] = el;
  };

  return (
    <div
      className={cn(
        'card-nav-container absolute top-[1.2em] left-1/2 z-[99] w-[90%] max-w-[800px] -translate-x-1/2 md:top-[2em]',
        className,
      )}
    >
      <nav
        ref={navRef}
        className={cn(
          'card-nav relative block h-[60px] overflow-hidden rounded-xl p-0 shadow-md will-change-[height]',
          isExpanded && 'open',
          isDark && 'border border-white/10',
        )}
        style={{ backgroundColor: resolvedBaseColor }}
      >
        <div className="card-nav-top absolute inset-x-0 top-0 h-[60px] flex items-center justify-between p-2 pl-[1.1rem] z-[2]">
          <div
            className={cn(
              'hamburger-menu group order-first flex h-full cursor-pointer flex-col items-center justify-center gap-[6px] md:order-none',
              isHamburgerOpen && 'open',
            )}
            onClick={toggleMenu}
            onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleMenu();
              }
            }}
            role="button"
            aria-label={isExpanded ? 'Close menu' : 'Open menu'}
            aria-expanded={isExpanded}
            tabIndex={0}
            style={{ color: resolvedMenuColor }}
          >
            <div
              className={cn(
                'hamburger-line h-[2px] w-[30px] bg-current transition-[transform,opacity,margin] duration-300 ease-linear [transform-origin:50%_50%] group-hover:opacity-75',
                isHamburgerOpen && 'translate-y-[4px] rotate-45',
              )}
            />
            <div
              className={cn(
                'hamburger-line h-[2px] w-[30px] bg-current transition-[transform,opacity,margin] duration-300 ease-linear [transform-origin:50%_50%] group-hover:opacity-75',
                isHamburgerOpen && '-translate-y-[4px] -rotate-45',
              )}
            />
          </div>

          <div className="logo-container order-1 flex items-center gap-2 md:absolute md:top-1/2 md:left-1/2 md:order-none md:-translate-x-1/2 md:-translate-y-1/2">
            <img
              src={logo}
              alt=""
              className="logo size-8 shrink-0 object-contain"
            />
            <span
              className="font-heading text-xl font-semibold tracking-tight whitespace-nowrap"
              style={{ color: resolvedMenuColor }}
            >
              NewCasa
            </span>
          </div>

          <div className="order-last md:order-none">
            <Show when="signed-out">
              <SignUpButton mode="modal">
                <SpecularButton
                  size="sm"
                  radius={12}
                  textColor={resolvedButtonTextColor}
                  lineColor={resolvedButtonBgColor}
                  baseColor={resolvedButtonBgColor}
                  followMouse
                  className="h-9 font-sans whitespace-nowrap"
                >
                  Get Started
                </SpecularButton>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <SpecularButton
                size="sm"
                radius={12}
                textColor={resolvedButtonTextColor}
                lineColor={resolvedButtonBgColor}
                baseColor={resolvedButtonBgColor}
                followMouse
                onClick={() => void navigate({ to: '/dashboard/my-designs' })}
                className="h-9 font-sans whitespace-nowrap"
              >
                Dashboard
              </SpecularButton>
            </Show>
          </div>
        </div>

        <div
          className={cn(
            'card-nav-content absolute top-[60px] right-0 bottom-0 left-0 z-[1] flex flex-col items-stretch justify-start gap-2 p-2 md:flex-row md:items-end md:gap-[12px]',
            isExpanded
              ? 'visible pointer-events-auto'
              : 'invisible pointer-events-none',
          )}
          aria-hidden={!isExpanded}
        >
          {items.slice(0, 3).map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className={cn(
                'nav-card select-none relative flex flex-col gap-2 p-[12px_16px] rounded-[calc(0.75rem-0.2rem)] min-w-0 flex-[1_1_auto] h-auto min-h-[60px] md:h-full md:min-h-0 md:flex-[1_1_0%]',
                item.className,
              )}
              ref={setCardRef(idx)}
              style={{ backgroundColor: item.bgColor, color: item.textColor }}
            >
              <div className="nav-card-label font-normal tracking-[-0.5px] text-[18px] md:text-[22px]">
                {item.label}
              </div>
              <div className="nav-card-links mt-auto flex flex-col gap-[2px]">
                {item.links.map((lnk, i) => (
                  <a
                    key={`${lnk.label}-${i}`}
                    className="nav-card-link inline-flex items-center gap-[6px] no-underline cursor-pointer transition-opacity duration-300 hover:opacity-75 text-[15px] md:text-[16px]"
                    href={lnk.href ?? '#'}
                    aria-label={lnk.ariaLabel}
                  >
                    <GoArrowUpRight
                      className="nav-card-link-icon shrink-0"
                      aria-hidden="true"
                    />
                    {lnk.label}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default CardNav;
