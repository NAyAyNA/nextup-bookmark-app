import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Homepage from './components/Homepage';
import Bookmarks from './components/Bookmarks';
import Login from './pages/Login';
import Register from './pages/Register';
import { getToken, removeToken } from './utils/auth';
import { API_BASE_URL } from "./config";

export default function App() {
  const [activeTab, setActiveTab] = useState('movie');
  const [bookmarks, setBookmarks] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(!!getToken());
  const [user, setUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  
  console.log("API_BASE_URL:", import.meta.env.VITE_API_BASE_URL);
  
  const hideSidebar = location.pathname === '/login' || location.pathname === '/register';

  useEffect(() => {
    const token = getToken();
    if (token) {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      if (storedUser) {
        setUser(storedUser);
        setIsLoggedIn(true);
      }
    }
  }, []);

  useEffect(() => {
    const token = getToken();
    if (token) {
      // Fetch bookmarks from backend
      fetch(`${API_BASE_URL}/api/bookmarks`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(res => res.json())
        .then(data => setBookmarks(data))
        .catch(err => {
          console.error('Failed to fetch bookmarks', err);
          setBookmarks([]); // fallback
        });
    } else {
      // Only load from localStorage if user is NOT logged in
      const local = JSON.parse(localStorage.getItem('bookmarks') || '[]');
      setBookmarks(local);
    }
  }, [isLoggedIn]); // add isLoggedIn so it re-runs on login/logout

  const handleLogin = () => {
    setIsLoggedIn(true);
  
    const token = getToken();
    if (token) {
      fetch(`${API_BASE_URL}/api/bookmarks`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(res => res.json())
        .then(data => {
          setBookmarks(data);
          const storedUser = JSON.parse(localStorage.getItem("user"));
          setUser(storedUser || null);

          localStorage.removeItem('bookmarks'); 
        })
        .catch(err => {
          console.error(err);
          setBookmarks([]);
        });
    }
  };

  const handleLogout = () => {
    removeToken();      
    setIsLoggedIn(false);
    setBookmarks([]);  
    setUser(null);
    navigate("/");
  };
  

  return (
      <div className="app-container">
      {!hideSidebar && (
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bookmarks={bookmarks}
          isLoggedIn={isLoggedIn}
          onLogout={handleLogout}
          user={user}
        />
      )}
        <Routes>
          <Route
              path="/"
              element={
                <Homepage
                  activeTab={activeTab}
                  bookmarks={bookmarks}
                  setBookmarks={setBookmarks}
                />
              }
          />
          <Route
              path="/bookmarks"
              element={<Bookmarks bookmarks={bookmarks} setBookmarks={setBookmarks} />}
          />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </div>
  );
}



