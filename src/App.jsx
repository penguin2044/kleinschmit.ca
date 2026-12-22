import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Layout from './components/Layout.jsx'
import NotFound from './pages/NotFound.jsx'
import Skills from './pages/Skills.jsx'
import StartProject from './pages/StartProject.jsx'
import Services from './pages/Services.jsx'
import Contact from './pages/Contact.jsx'
import Projects from './pages/Projects.jsx'
import PlainView from './pages/PlainView.jsx'
import ProjectDetail from './pages/ProjectDetail.jsx'
import ComponentsTest from './pages/ComponentsTest.jsx'


function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}> 
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/start-project" element={<StartProject />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/plainView" element={<PlainView />} />

          <Route path="/project/:slug" element={<ProjectDetail />} />
          <Route path="/components-test" element={<ComponentsTest />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
