import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { StickyNote, Trash2, Home as HomeIcon } from 'lucide-react';
import Home from './pages/Home';
import RecentlyDeleted from './pages/RecentlyDeleted';
import './App.css';

function Navbar() {
  const location = useLocation();
  
  return (
    <header className="header">
      <div className="logo">
        <StickyNote size={24} />
        <h1>Notes App</h1>
      </div>
      <nav className="nav-links">
        <Link 
          to="/" 
          className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
        >
          <HomeIcon size={18} /> Home
        </Link>
        <Link 
          to="/recently-deleted" 
          className={`nav-link ${location.pathname === '/recently-deleted' ? 'active' : ''}`}
        >
          <Trash2 size={18} /> Recently Deleted
        </Link>
      </nav>
    </header>
  );
}

function App() {
  return (
    <Router>
      <div className="container">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recently-deleted" element={<RecentlyDeleted />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
