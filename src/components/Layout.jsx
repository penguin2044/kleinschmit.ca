import Footer from './Footer.jsx'
import NavBar from './NavBar.jsx'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { getView } from '../hooks/useView.js'
import EditBar from '../edit/EditBar.jsx'
import { getSeason, SEASONS } from '../hooks/useSeason.js'
function Layout() {
  const { pathname } = useLocation();
  // project pages open in whichever view the visitor was using
  const variant = pathname === '/plainView' || pathname === '/privacy' || (pathname.startsWith('/projects/') && getView() === 'plain') ? 'plain' : 'map';

  // Season colours + art by date (styles/seasons.css). Winter is the default in index.css.
  const season = getSeason();
  useEffect(() => {
    for (const s of SEASONS) document.body.classList.toggle(`season-${s}`, s === season && s !== 'winter');
  }, [season]);

  return (
    <>
      <NavBar variant={variant} />
      <main><Outlet /></main>
      <Footer variant={variant} />
      <EditBar />
    </>
  );
}
    export default Layout;