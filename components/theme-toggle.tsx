'use client';

import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [dragConstraints, setDragConstraints] = useState({
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateConstraints = () => {
      const padding = 16;
      const buttonSize = 44;
      const width = window.innerWidth;
      const height = window.innerHeight;

      // Fixed at right-8 (32px from right) and bottom-8 (32px from bottom):
      setDragConstraints({
        left: -(width - 32 - buttonSize - padding),
        right: 32 - padding,
        top: -(height - 32 - buttonSize - padding),
        bottom: 32 - padding,
      });
    };

    updateConstraints();
    window.addEventListener('resize', updateConstraints);
    return () => window.removeEventListener('resize', updateConstraints);
  }, []);

  // Hide on restaurant detail pages and Ambassadorship routes
  if (
    pathname.includes('/buka/restaurant/') ||
    pathname.startsWith('/ambassadorship')
  ) {
    return null;
  }

  const isWebapp =
    pathname === '/' ||
    pathname.startsWith('/feeds') ||
    pathname.startsWith('/buka') ||
    pathname.startsWith('/upload') ||
    pathname.startsWith('/studio') ||
    pathname.startsWith('/notifications') ||
    pathname.startsWith('/profile') ||
    pathname.startsWith('/other-profile') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/rewards') ||
    pathname.startsWith('/search');
  const isLandpage = !isWebapp;
  const isDark = mounted && resolvedTheme === 'dark';

  const handleToggle = () => {
    const currentlyDark =
      resolvedTheme === 'dark' ||
      (typeof document !== 'undefined' &&
        document.documentElement.classList.contains('dark'));
    setTheme(currentlyDark ? 'light' : 'dark');
  };

  return (
    <motion.div
      drag
      dragConstraints={dragConstraints}
      dragElastic={0.15}
      whileDrag={{ scale: 1.08 }}
      onTap={handleToggle}
      className='fixed bottom-8 right-8 z-50 select-none cursor-grab active:cursor-grabbing'
    >
      <Button
        type='button'
        variant='outline'
        size='icon'
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-pressed={isDark}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggle();
          }
        }}
        className={`rounded-full h-10 w-10 shadow-lg transition-colors duration-300 bg-white dark:bg-[#141416] text-[#0A1E44] dark:text-[#FBBE15] border-gray-200 dark:border-[#FBBE15]/40 cursor-pointer ${
          isLandpage
            ? 'ring-2 ring-yellow-500 dark:ring-yellow-400 ring-offset-2 ring-offset-white dark:ring-offset-zinc-950 shadow-[0_0_15px_rgba(251,190,21,0.35)] hover:scale-105 hover:shadow-[0_0_20px_rgba(251,190,21,0.5)]'
            : ''
        }`}
      >
        <Sun className='h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0' />
        <Moon className='absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100' />
        <span className='sr-only'>
          {isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        </span>
      </Button>
    </motion.div>
  );
}
