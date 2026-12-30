import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ContentProvider } from './context/ContentContext.jsx'
import Layout from './components/Layout.jsx'
import Privacy from './pages/Privacy.jsx'
import MapView from './map/MapView.jsx'
import PlainView from './pages/PlainView.jsx'
import ComponentsTest from './pages/ComponentsTest.jsx'
import { AdminProvider } from './admin/AdminContext.jsx'
import { EditProvider } from './edit/EditContext.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import AdminLogin from './admin/pages/AdminLogin.jsx'
import AdminProjects from './admin/pages/AdminProjects.jsx'
import AdminProjectEdit from './admin/pages/AdminProjectEdit.jsx'
import AdminSiteContent from './admin/pages/AdminSiteContent.jsx'
import AdminContentEdit from './admin/pages/AdminContentEdit.jsx'
import AdminMedia from './admin/pages/AdminMedia.jsx'
import AdminTags from './admin/pages/AdminTags.jsx'
import AdminMessages from './admin/pages/AdminMessages.jsx'


function App() {
  return (
    <ContentProvider>
    <AdminProvider>
    <EditProvider>
    <Router>
      <Routes>
        <Route element={<Layout />}> 
          {/* map pages share one MapView so the camera can fly between them */}
          <Route element={<MapView />}>
            <Route path="/" element={null} />
            <Route path="/about" element={null} />
            <Route path="/skills" element={null} />
            <Route path="/contact" element={null} />
            <Route path="/services" element={null} />
            <Route path="/start-a-project" element={null} />
            <Route path="/projects" element={null} />
            <Route path="/projects/:slug" element={null} />
            <Route path="/traverse-bay" element={null} />
            <Route path="*" element={null} /> {/* 404: off the edge of the map */}
          </Route>
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/plainView" element={<PlainView />} />

          <Route path="/components-test" element={<ComponentsTest />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Route>

        {/* Admin: sidebar layout, login required */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminProjects />} />
          <Route path="projects/:id" element={<AdminProjectEdit />} />
          <Route path="content" element={<AdminSiteContent />} />
          <Route path="content/:section" element={<AdminContentEdit />} />
          <Route path="media" element={<AdminMedia />} />
          <Route path="tags" element={<AdminTags />} />
          <Route path="messages" element={<AdminMessages />} />
        </Route>
      </Routes>
    </Router>
    </EditProvider>
    </AdminProvider>
    </ContentProvider>
  )
}

export default App
