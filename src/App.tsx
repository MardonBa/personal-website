import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { NotFoundPage } from './pages/NotFoundPage';
import { PostPage } from './pages/PostPage';
import { StubPage } from './pages/StubPage';

/** New pages start at the top; in-page hash links are left to the browser. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<StubPage page="home" />} />
        <Route path="/blog" element={<StubPage page="blog" />} />
        <Route path="/blog/:slug" element={<PostPage />} />
        <Route path="/projects/*" element={<StubPage page="projects" />} />
        <Route path="/contact" element={<StubPage page="contact" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
