import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Library from "./pages/Library";
import IpodHome from "./pages/IpodHome";
import ProjectDetail from "./pages/ProjectDetail";
import Analytics from "./components/Analytics";
import Navbar from "./components/Navbar";

export default function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Analytics />
      <Navbar />
      <Routes>
        <Route path="/" element={<IpodHome />} />
        <Route path="/ipod" element={<IpodHome />} />
        <Route path="/projects" element={<Library />} />
        <Route path="/about" element={<Library />} />
        <Route path="/experience" element={<Library />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
