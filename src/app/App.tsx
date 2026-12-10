import { Providers } from './Providers';
import { HomePage } from './HomePage';
import { NotFound } from './NotFound';

const isHome = () => {
  // the private preview copy is served from a sub-path, so it always shows the home page
  if (import.meta.env.VITE_PREVIEW === '1') return true;
  const p = location.pathname.replace(/\/+$/, '');
  return p === '' || p === '/index.html';
};

export function App() {
  return <Providers>{isHome() ? <HomePage /> : <NotFound />}</Providers>;
}
