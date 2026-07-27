import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Mail, Lock, Eye, EyeOff, User, SkipForward } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from "../config";
import '../auth.css';

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      alert('Registered! Please login.');
      navigate('/login');
    } else {
      alert(data.msg || 'Registration failed');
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

        {/* Register Form */}
        <div className="app-auth-form-section">
          <h2 className="app-auth-title">Join NextUp</h2>
          <p className="app-auth-subtitle">Create an account and begin your ultimate collection of must-watch and must-read items.</p>

          <form onSubmit={handleSubmit} className="app-auth-form">
            {/* Name Field */}
            <div className="app-auth-field">
              <label className="app-auth-label">Full Name</label>
              <div className="app-auth-input-container">
                <User className="app-auth-input-icon" size={20} />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="app-auth-input"
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </div>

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
                  placeholder="Create a password"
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

            {/* Confirm Password Field */}
            <div className="app-auth-field">
              <label className="app-auth-label">Confirm Password</label>
              <div className="app-auth-input-container">
                <Lock className="app-auth-input-icon" size={20} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="app-auth-input"
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  className="app-auth-password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
            </div>

            {/* Terms and Conditions */}
            <div className="app-auth-terms">
              <label className="app-auth-checkbox-label">
                <input type="checkbox" className="app-auth-checkbox" required />
                <span className="app-auth-checkbox-text">
                  I agree to the <Link to="#" className="app-auth-terms-link">Terms of Service</Link> and <Link to="#" className="app-auth-terms-link">Privacy Policy</Link>
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button type="submit" className="app-auth-submit">
              Create Account
            </button>
          </form>

          {/* Login Link */}
          <div className="app-auth-switch">
            <p>Already have an account? 
              <Link to="/login" className="app-auth-switch-link">
                Sign in here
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

export default Register;