'use client';

import {useEffect, useRef} from 'react';
import {usePathname} from 'next/navigation';
import {useAuth} from '@/context/AuthContext';
import {isPublicContentPath} from '@/lib/site';

const AUTO_AUTH_TIMEOUT_MS = 30000; // 30 seconds

// Non-public routes where the auto-login prompt should NOT trigger either.
// Public content pages are covered by isPublicContentPath().
const EXCLUDED_PREFIXES = [
  '/about',
  '/community',
  '/posts',
  '/join-waitlist',
  '/team-form',
  '/signin',
  '/signup',
  '/secure-admin',
  '/google_success',
];

function isPromptExcluded(pathname: string | null) {
  return (
    isPublicContentPath(pathname) ||
    EXCLUDED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`),
    )
  );
}

export function AutoAuthPrompt() {
  const {isAuthenticated, isAuthModalOpen, openAuthModal} = useAuth();
  const pathname = usePathname();
  const hasTriggeredRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);

  // Capture ?ref= or ?referral= from URL and store in storage (do not open modal on excluded pages like /signup)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const refCode = params.get('ref') || params.get('referral');
        if (refCode) {
          localStorage.setItem('localbuka_ref_code', refCode);

          if (!isPromptExcluded(pathname) && !isAuthenticated && !isAuthModalOpen && !hasTriggeredRef.current) {
            hasTriggeredRef.current = true;
            openAuthModal();
          }
        }
      } catch {
        // Ignore
      }
    }
  }, [isAuthenticated, isAuthModalOpen, openAuthModal, pathname]);

  useEffect(() => {
    // If user is logged in or prompt has already shown, do nothing
    if (isAuthenticated) {
      startTimeRef.current = null;
      return;
    }

    if (hasTriggeredRef.current) return;

    // Check if session storage already recorded a prompt in this session
    try {
      if (typeof window !== 'undefined' && sessionStorage.getItem('lb_auto_auth_shown') === 'true') {
        hasTriggeredRef.current = true;
        return;
      }
    } catch {
      // Ignore sessionStorage access errors
    }

    // Public content, auth and admin pages never open the login modal by themselves
    if (isPromptExcluded(pathname)) return;

    // Initialize or continue cumulative time spent on webapp
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }

    const elapsed = Date.now() - startTimeRef.current;
    const remainingTime = Math.max(0, AUTO_AUTH_TIMEOUT_MS - elapsed);

    const timer = setTimeout(() => {
      if (!isAuthenticated && !isAuthModalOpen) {
        hasTriggeredRef.current = true;
        try {
          sessionStorage.setItem('lb_auto_auth_shown', 'true');
        } catch {
          // Ignore
        }
        openAuthModal();
      }
    }, remainingTime);

    return () => {
      clearTimeout(timer);
    };
  }, [isAuthenticated, isAuthModalOpen, pathname, openAuthModal]);

  return null;
}
