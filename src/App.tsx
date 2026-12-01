import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Nav from './components/Nav'
import LandingPage from './pages/LandingPage'
import About from './pages/About'
import Experience from './pages/Experience'
import Projects from './pages/Projects'
import Stacks from './pages/Stacks'
import Certifications from './pages/Certifications'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import Recommendations from './pages/Recommendations'
import Footer from './components/Footer'

function Home() {
  return (
    <>
      <div className="sticky top-0 z-0 h-[100dvh] w-full overflow-hidden">
        <LandingPage />
      </div>
      <div id="about" className="relative z-10 shadow-[0_-24px_64px_rgba(0,0,0,0.55)]">
        <About />
      </div>
      <div id="experience" className="relative z-10">     <Experience />     </div>
      <div id="projects" className="relative z-10">       <Projects />       </div>
      <div id="stacks" className="relative z-10">         <Stacks />         </div>
      <div id="certifications" className="relative z-10"> <Certifications /> </div>
      <div id="blog" className="relative z-10">           <Blog />           </div>
      <div id="recommendations" className="relative z-10">           <Recommendations />           </div>
      <div id="footer" className="relative z-10">           <Footer />           </div>
    </>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [pathname])
  return null
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Nav />
      <Routes>
        <Route path="/"           element={<Home />}     />
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App