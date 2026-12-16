import Footer from './Footer.jsx'
import NavBar from './NavBar.jsx'

import { Outlet } from 'react-router-dom'
function Layout( ) {
    return ( <>
        <NavBar />
        <main>
            <Outlet />
        </main>
        <Footer variant="map" />
    </>)}
    export default Layout;