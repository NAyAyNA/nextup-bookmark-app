import { Link } from 'react-router-dom';
import { Film, BookOpen, Bookmark, LogOut, LogIn, SkipForward } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import '../Sidebar.css';


export default function Sidebar({ activeTab, setActiveTab, bookmarks, isLoggedIn, onLogout, user }) {
  const navigate = useNavigate();

  return (
    <div className="app-sidebar">
      <div className="app-sidebar-top"> 
        <div className="app-logo-section">
          <div className="app-logo-container">
            <div className="app-logo-icon">
              <SkipForward className="app-tab-icon" />
            </div>
            <h1 className="app-logo-title">NextUp</h1>
          </div>
          <p className="app-logo-subtitle">What's Next? Keep track.</p>
        </div>

        <div className="app-tabs">
          <button
            onClick={() => {
              setActiveTab("movie");
              navigate("/"); 
            }}
            className={`app-tab-button ${activeTab === 'movie' ? 'active' : ''}`}
          >
            <Film className="app-tab-icon" />
            <span>Media</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("book");
              navigate("/"); 
            }}
            className={`app-tab-button ${activeTab === 'book' ? 'active' : ''}`}
          >
            <BookOpen className="app-tab-icon" />
            <span>Books</span>
          </button>
        </div>

        <Link to="/bookmarks" className="app-bookmarks-link">
          <Bookmark className="app-tab-icon" />
          <span>My Queue ({bookmarks.length})</span>
        </Link>

        

        <div className="app-auth-links">
          {isLoggedIn && user?.name && (
            <p className="app-welcome">Welcome, {user.name[0].toUpperCase() + user.name.slice(1)}!</p>
          )}
          {isLoggedIn ? (
              <button className="app-auth-link" onClick={onLogout}>
                <LogOut className="app-tab-icon" /> Log out
              </button>
            ) : (
              <Link to="/login" className="app-auth-link">
                <LogIn className="app-tab-icon"/> Login / Register
              </Link>
          )}
        </div>
      </div>
      
    </div>
  );
}
