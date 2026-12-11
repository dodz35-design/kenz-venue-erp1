import { useEffect, useState } from 'react';

const read = () => window.location.hash.replace(/^#\/?/, '') || 'dashboard';

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const h = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  return route;
}

export const go = (r: string) => { window.location.hash = `/${r}`; };
