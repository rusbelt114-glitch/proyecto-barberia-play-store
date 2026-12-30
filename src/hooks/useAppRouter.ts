import { useCallback, useEffect, useState } from 'react';
import type { InterfaceRoute } from '../types/domain';

const VALID_ROUTES: InterfaceRoute[] = ['/', '/cliente', '/administracion', '/terminal'];

function normalizeRoute(raw: string): InterfaceRoute {
  const clean = raw.replace(/^#/, '').split('?')[0] || '/';
  if (VALID_ROUTES.includes(clean as InterfaceRoute)) {
    return clean as InterfaceRoute;
  }
  if (clean.startsWith('/cliente')) return '/cliente';
  if (clean.startsWith('/administracion')) return '/administracion';
  if (clean.startsWith('/terminal')) return '/terminal';
  return '/';
}

function shouldUseHashRouting(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.protocol === 'file:' ||
    window.location.protocol === 'about:' ||
    window.location.hostname.endsWith('github.io')
  );
}

function readInitialRoute(): InterfaceRoute {
  if (typeof window === 'undefined') return '/';
  if (window.location.hash && window.location.hash.length > 1) {
    const cleanHash = normalizeRoute(window.location.hash);
    if (cleanHash !== '/') return cleanHash;
  }
  const hasBarberInvite =
    new URLSearchParams(window.location.search).has('barber') ||
    window.location.hash.includes('barber=');
  if (hasBarberInvite) {
    return '/cliente';
  }
  if (shouldUseHashRouting()) {
    return '/';
  }
  return normalizeRoute(window.location.pathname);
}

export function useAppRouter() {
  const [route, setRoute] = useState<InterfaceRoute>(readInitialRoute);

  useEffect(() => {
    const syncFromLocation = () => {
      setRoute(readInitialRoute());
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  const navigate = useCallback((nextRoute: InterfaceRoute) => {
    setRoute(nextRoute);
    if (typeof window === 'undefined') return;

    if (shouldUseHashRouting()) {
      window.location.hash = nextRoute === '/' ? '#/' : `#${nextRoute}`;
    } else {
      try {
        window.history.pushState({}, '', nextRoute);
      } catch {
        window.location.hash = nextRoute === '/' ? '#/' : `#${nextRoute}`;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { route, navigate };
}
