import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Mail, Lock, Eye, EyeOff, SkipForward } from 'lucide-react';
import '../auth.css';
import { useNavigate } from 'react-router-dom';
import { setToken } from '../utils/auth';
import { API_BASE_URL } from "../config";

const Login = ({onLogin}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const navigate = useNavigate();

  console.log("API_BASE_URL:", import.meta.env.VITE_API_BASE_URL);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: formData.email,
        password: formData.password,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      setToken(data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin();
      navigate('/');
    } else {
      alert(data.msg || 'Login failed');
    }
  };

  return (
    <div className="app-auth-container">
      {/* Background gradient */}
      <div className="app-auth-background"></div>
      
      {/* Auth Card */}
      <div className="app-auth-card">
        {/* Logo Section */}
        <div className="app-auth-logo">
          <div className="app-auth-logo-icon">
            <SkipForward size={32} />
          </div>
          <h1 className="app-auth-logo-title">NextUp</h1>
          <p className="app-auth-logo-subtitle">What's Next? Keep track.</p>
        </div>

        {/* Login Form */}
        <div className="app-auth-form-section">
          <h2 className="app-auth-title">Welcome Back</h2>
          <p className="app-auth-subtitle">Sign in to keep your NextUp Queue up to date!</p>

          <form onSubmit={handleSubmit} className="app-auth-form">
            {/* Email Field */}
            <div className="app-auth-field">
              <label className="app-auth-label">Email Address</label>
              <div className="app-auth-input-container">
                <Mail className="app-auth-input-icon" size={20} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="app-auth-input"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="app-auth-field">
              <label className="app-auth-label">Password</label>
              <div className="app-auth-input-container">
                <Lock className="app-auth-input-icon" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="app-auth-input"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="app-auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button type="submit" className="app-auth-submit">
              Sign In
            </button>
          </form>

          {/* Register Link */}
          <div className="app-auth-switch">
            <p>Don't have an account? 
              <Link to="/register" className="app-auth-switch-link">
                Create one here
              </Link>
            </p>
          </div>

          {/* Back to App */}
          <div className="app-auth-back">
            <Link to="/" className="app-auth-back-link">
              ← Back to Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;