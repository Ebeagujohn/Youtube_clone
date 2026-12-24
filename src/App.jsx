import { useSelector } from "react-redux";
import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import SearchResults from "./pages/SearchResults";
import Watch from "./pages/Watch";

export default function App() {
  const isDark = useSelector((state) => state.app.theme === "dark");

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${isDark ? "bg-[#0f0f0f] text-[#f1f1f1]" : "bg-white text-zinc-900"}`}>
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/watch" element={<Watch />} />
          <Route path="/results" element={<SearchResults />} />
        </Routes>
      </div>
    </div>
  );
}