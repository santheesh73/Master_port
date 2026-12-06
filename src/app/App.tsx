import { Providers } from './Providers';
import { HomePage } from './HomePage';
import { NotFound } from './NotFound';

const isHome = () => {
  const p = location.pathname.replace(/\/+$/, '');
  return p === '' || p === '/index.html';
};

export function App() {
  return <Providers>{isHome() ? <HomePage /> : <NotFound />}</Providers>;
}
