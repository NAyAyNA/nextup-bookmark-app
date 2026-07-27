import React, { useState } from 'react';
import { Search, Bookmark, BookOpen, Film } from 'lucide-react';
import { getToken } from '../utils/auth';
import { v4 as uuidv4 } from 'uuid';
import { API_BASE_URL } from "../config";

function Homepage({ activeTab, bookmarks, setBookmarks }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchedOnce, setFetchedOnce] = useState(false);

  React.useEffect(() => {
    // Clear previous results when tab changes
    setResults([]);
    setQuery('');
    setFetchedOnce(false);
    setLoading(false);
    if (!getToken()) {
      const local = JSON.parse(localStorage.getItem('bookmarks') || '[]');
      setBookmarks(local);
    }
  }, [activeTab]);

    // Debounced live search
  React.useEffect(() => {
    if (!query) {
      setResults([]);
      setFetchedOnce(false);
      return;
    }

    setResults([]);
    setFetchedOnce(false);
    setLoading(true);

    const timeoutId = setTimeout(() => {
      fetchData(query, activeTab);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [query, activeTab]);

  const fetchData = async (searchQuery, type) => {
    let url = '';
    if (type === 'book') {
      url = `https://www.googleapis.com/books/v1/volumes?q=${searchQuery}`;
    } else {
      url = `https://api.themoviedb.org/3/search/multi?api_key=${import.meta.env.VITE_TMDB_API_KEY}&query=${searchQuery}`;
    }

    try {
      const res = await fetch(url);
      const data = await res.json();

      if (type === 'book') {
        setResults(data.items || []);
      } else {
        const filtered = (data.results || []).filter(
          (item) => item.media_type === "movie" || item.media_type === "tv"
        );
        setResults(filtered);
      }
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
      setFetchedOnce(true);
    }
  };


// at top of component
const [busy, setBusy] = useState({}); // { [id]: true }

// helper to normalize comparison
const sameId = (a, b) => String(a) === String(b);

const isBookmarked = (item) => {
  return bookmarks.some((b) => sameId(b.id, item.id));
};


const handleBookmark = async (item) => {
  const token = getToken();
  const itemId = String(item.id);

  // guard: avoid double clicks while a request is in-flight
  if (busy[itemId]) return;
  setBusy((p) => ({ ...p, [itemId]: true }));

  const payload = {
    id: item.id,
    type: activeTab,
    title:
      activeTab === 'book'
        ? item.volumeInfo?.title
        : item.media_type === 'movie'
        ? item.title
        : item.name,
    thumbnail:
      activeTab === 'book'
        ? item.volumeInfo.imageLinks?.thumbnail
        : item.poster_path
        ? `https://image.tmdb.org/t/p/w200${item.poster_path}`
        : 'https://via.placeholder.com/200x300?text=No+Image',
    link:
      activeTab === 'book'
        ? item.volumeInfo.infoLink
        : `https://www.themoviedb.org/${item.media_type}/${item.id}`,
    category:
      activeTab === 'book'
        ? 'book'
        : item.media_type === 'tv'
        ? 'tv'
        : 'movie',
  };

  try {
    const existing = bookmarks.find((b) => sameId(b.id, item.id));

    // --- TOGGLE OFF (remove) ---
    if (existing) {
      if (token && existing._id) {
        // logged-in: delete by Mongo _id, keep UI in sync by filtering by item.id
        const res = await fetch(`${API_BASE_URL}/api/bookmarks/${existing._id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setBookmarks((prev) => prev.filter((b) => !sameId(b.id, item.id)));
        }
      } else {
        // local: delete by id
        const updated = bookmarks.filter((b) => !sameId(b.id, item.id));
        localStorage.setItem('bookmarks', JSON.stringify(updated));
        setBookmarks(updated);
      }
      return;
    }

    // --- TOGGLE ON (add) ---
    if (token) {
      const res = await fetch(`${API_BASE_URL}/api/bookmarks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const saved = await res.json();
        // ensure the bookmark in state has BOTH `_id` (from DB) AND our `id`
        const normalized = saved.id ? saved : { ...saved, id: payload.id };
        
        setBookmarks((prev) => [
          ...prev.filter((b) => !sameId(b.id, payload.id)),
          normalized,
        ]);
      }
    } else {
      // local add
      const localBookmark = { ...payload, localId: uuidv4() };
      const updated = [
        ...bookmarks.filter((b) => !sameId(b.id, item.id)),
        localBookmark,
      ];
      localStorage.setItem('bookmarks', JSON.stringify(updated));
      setBookmarks(updated);
    }
  } catch (e) {
    console.error(e);
  } finally {
    // clear busy flag
    setBusy((p) => {
      const { [itemId]: _, ...rest } = p;
      return rest;
    });
  }
};



  return (
    <div className="app-main">
        {/* Hero Section */}
        <div className="app-hero">
          <div className="app-hero-content">
            <h2 className="app-hero-title">
              Build Your 
              <br />
              <span className="app-hero-highlight">
                NextUp Queue
              </span>
            </h2>
            <p className="app-hero-subtitle">
              Keep track of the movies, TV shows, and books you can’t afford to miss.
            </p>

            {/* Search Bar */}
            <div className="app-search-container">
              <Search className="app-search-icon" />
              <input
                type="text"
                placeholder={
                  activeTab === "book"
                    ? "Search for books..."
                    : "Search for movies & shows..."
                }              
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="app-search-input"
              />
            </div>
          </div>
        </div>

        {loading && query && <div className="app-empty-title">Searching...</div>}

        {!loading && fetchedOnce && results.length === 0 && (
          <p className="app-empty-title">We couldn’t find anything matching your query.</p>
        )}

        {/* Search Results */}
        {results.length > 0 && (
          <div className="app-results">
            <div className="app-results-container">
              <h3 className="app-results-title">
              Found {results.length}{" "}{activeTab === "book" ? "books" : "movies / TV shows"}
              </h3>
              <div className="app-results-grid">
                {results.map((item) => {
                const key = bookmarks.find(b => b.id === item.id)?._id || bookmarks.find(b => b.id === item.id)?.localId || item.id;
                return ( 
                  <div key={key} className="app-card">
                    <div className="app-card-image-container">
                      <img
                        src={
                          activeTab === 'book'
                            ? item.volumeInfo?.imageLinks?.thumbnail
                            : item.poster_path
                            ? `https://image.tmdb.org/t/p/w200${item.poster_path}`
                            : null
                        }
                        alt={activeTab === 'book' ? 'book' : 'movie'}
                        className="app-card-image"
                        onError={(e) => {
                          e.target.onerror = null; // prevent infinite loop
                          e.target.src = activeTab === 'book'
                            ? "https://via.placeholder.com/150x220?text=No+Image"
                            : "https://via.placeholder.com/200x300?text=No+Image";
                        }}
                      />
                      <button
                        onClick={() => handleBookmark(item)}
                        disabled={!!busy[String(item.id)]}
                        className={`app-bookmark-button ${isBookmarked(item) ? 'bookmarked' : 'not-bookmarked'}`}
                      >
                        <Bookmark className={`app-bookmark-icon ${isBookmarked(item) ? 'filled' : ''}`} />
                      </button>
                    </div>

                    <div className="app-card-content">
                      <h4 className="app-card-title">
                        {activeTab === 'book' ? item.volumeInfo?.title : item.media_type === "movie" ? item.title : item.name}
                      </h4>
                      <p className="app-card-meta">
                        {activeTab === 'book'? item.volumeInfo?.authors?.[0] || "Unknown" : ( <span className="media-type-badge">{item.media_type === "tv" ? "TV Show" : "Movie"}</span> )} • {" "}
                        {activeTab === 'book'? item.volumeInfo?.publishedDate?.slice(0,4) : item.release_date?.slice(0,4) || item.first_air_date?.slice(0,4) }
                      </p>
                    </div>
                  </div>
                )})} 
              </div>
            </div>
          </div>
        )}
        
    </div>
  );
}

export default Homepage;