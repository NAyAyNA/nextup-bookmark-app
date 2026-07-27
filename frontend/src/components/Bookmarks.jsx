import React, { useState, useEffect } from 'react';
import { Filter, Trash2 } from 'lucide-react';
import { getToken } from '../utils/auth';
import { API_BASE_URL } from "../config";
import '../bookmarks.css';

const Bookmarks = ({ bookmarks, setBookmarks }) => {
  const [filterCategory, setFilterCategory] = useState('all');
  
  const token = getToken();

  const fetchBookmarks = async () => {
    if (token) {
      // Logged in → fetch from DB
      const res = await fetch(`${API_BASE_URL}/api/bookmarks`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setBookmarks(Array.isArray(data) ? data : []);
    } else {
      // Not logged in → localStorage
      const local = JSON.parse(localStorage.getItem('bookmarks') || '[]');
      setBookmarks(local);
    }
  };

  const handleDelete = async (id, isLocal) => {
    if (token && !isLocal) {
      const res = await fetch(`${API_BASE_URL}/api/bookmarks/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setBookmarks(bookmarks.filter((b) => b._id !== id));
      }
    } else {
      const updated = bookmarks.filter((b) => b.localId !== id);
      setBookmarks(updated);
      localStorage.setItem('bookmarks', JSON.stringify(updated));
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const filteredItems =
    filterCategory === 'all'
      ? bookmarks
      : bookmarks.filter((item) => item.category === filterCategory);

  const categories = [
    { value: 'all', label: 'All Items', count: bookmarks.length },
    { value: 'book', label: 'Books', count: bookmarks.filter((i) => i.category === 'book').length },
    { value: 'movie', label: 'Movies', count: bookmarks.filter((i) => i.category === 'movie').length },
    { value: 'tv', label: 'TV Shows', count: bookmarks.filter((i) => i.category === 'tv').length },
  ];

  return (
    <div className="app-main">
      {/* Header */}
      <div className="app-bookmarks-header">
        <div className="app-bookmarks-title-section">
          <h1 className="app-bookmarks-title">
            My <span className="app-hero-highlight">Queue</span>
          </h1>
          {!getToken() && <p className="app-bookmarks-note"><em>Note: Items are saved locally unless you log in.</em></p>}
          <p className="app-bookmarks-subtitle">
            {filteredItems.length} items in your queue.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="app-filter-bar">
          <div className="app-filter-icon">
            <Filter size={20} />
          </div>
          <div className="app-filter-categories">
            {categories.map((category) => (
              <button
                key={category.value}
                className={`app-filter-button ${filterCategory === category.value ? 'active' : ''}`}
                onClick={() => setFilterCategory(category.value)}
              >
                {category.label}
                <span className="app-filter-count">({category.count})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Collection Grid */}
      <div className="app-bookmarks-content">
        {filteredItems.length > 0 ? (
          <div className="app-bookmarks-grid">
            {filteredItems.map((item) => {
              const id = token ? item._id : item.localId;
              return (
                <div key={id} className="app-bookmarks-card">
                  <div className="app-bookmarks-card-image-container">
                    <img
                      src={item.thumbnail || 'https://via.placeholder.com/200x300?text=No+Image'}
                      alt={item.title}
                      className="app-bookmarks-card-image"
                    />
                    <div className="app-bookmarks-card-actions">
                      <button
                        className="app-bookmarks-action-button delete"
                        onClick={() => handleDelete(id, !token)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="app-bookmarks-card-content">
                    <div className="app-bookmarks-card-header">
                      <h3 className="app-bookmarks-card-title">{item.title}</h3>
                      <div className="app-bookmarks-card-category">{item.category}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <h2 className="app-bookmarks-empty-title">No items in this category.</h2>
        )}
      </div>
    </div>
  );
};

export default Bookmarks;
