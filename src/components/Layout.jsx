import Footer from './Footer.jsx'
import NavBar from './NavBar.jsx'
import { Outlet, useLocation } from 'react-router-dom'
function Layout() {
  const { pathname } = useLocation();
  const variant = pathname === '/plainView' ? 'plain' : 'map';

  return (
    <>
      <NavBar variant={variant} />
      <main><Outlet /></main>
      <Footer variant={variant} />
    </>
  );
}
    export default Layout;