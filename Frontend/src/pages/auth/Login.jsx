import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Leaf, AlertCircle, LogIn, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../services/api';
import ThemeToggle from '../../components/common/ThemeToggle';

export function Login() {
  const { isAuthenticated, isAdmin, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login({ email, password });
      toast.success('Welcome back to Nutrify!');
      navigate(user?.role === 'admin' ? '/admin/dashboard' : '/dashboard', { replace: true });
    } catch (err) {
      const msg = err.isAuthError
        ? err.message
        : getApiErrorMessage(err, 'Login failed. Please check your credentials.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ThemeToggle className="floating-theme-toggle" />
      <div className="auth-page">
        <div className="auth-brand-panel">
        <Link to="/" className="brand-logo" style={{ color: '#ffffff' }}>
          <span className="brand-mark" style={{ background: 'rgba(255,255,255,0.2)' }}>
            <Leaf size={20} />
          </span>
          <span>NUTRIFY</span>
        </Link>

        <div className="auth-brand-content">
          <h1>Track smarter. Eat with intention.</h1>
          <p>
            Your nutrition. Your progress. Your healthier lifestyle. Sign in to access your food
            diary and personalized analytics.
          </p>
          <div className="auth-highlights">
            <div className="auth-highlight-item">
              Real-time calorie &amp; macronutrient calculations
            </div>
            <div className="auth-highlight-item">
              Curated food database with detailed nutrient labels
            </div>
            <div className="auth-highlight-item">
              Date-based tracking history at your fingertips
            </div>
          </div>
        </div>

        <span style={{ fontSize: '0.84rem', opacity: 0.75 }}>
          Nutrify Nutrition Intelligence
        </span>
      </div>

      <div className="auth-form-panel">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="auth-card-header">
            <h2>Welcome back</h2>
            <p>Sign in with your Nutrify account credentials</p>
          </div>

          {error && (
            <div className="alert-banner alert-error" style={{ marginBottom: 18 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon-left" />
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-with-icon input-with-icon-right">
                <Lock size={17} className="input-icon-left" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-action-right"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
              <LogIn size={18} />
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="auth-footer-link">
            Don&apos;t have an account? <Link to="/register">Create one now</Link>
          </p>
        </motion.div>
      </div>
    </div>
    </>
  );
}

export default Login;
