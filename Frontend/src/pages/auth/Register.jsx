import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Leaf, AlertCircle, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../services/api';
import ThemeToggle from '../../components/common/ThemeToggle';

export function Register() {
  const { isAuthenticated, isAdmin, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3) {
      next.name = 'Name must be at least 3 characters.';
    }
    const ageNum = Number(form.age);
    if (!form.age || Number.isNaN(ageNum) || ageNum < 16) {
      next.age = 'Age must be at least 16.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    if (!form.height || Number(form.height) <= 0) {
      next.height = 'Height (cm) is required.';
    }
    if (!form.weight || Number(form.weight) <= 0) {
      next.weight = 'Weight (kg) is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Please sign in to continue.');
      navigate('/login');
    } catch (err) {
      setServerError(
        getApiErrorMessage(err, 'Registration failed. Email may already be registered.')
      );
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
          <h1>Start your healthier lifestyle today.</h1>
          <p>
            Create your personal Nutrify profile to track daily calories, macros, and meals across
            every day.
          </p>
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
            <h2>Create your account</h2>
            <p>Fill in your profile details to get started</p>
          </div>

          {serverError && (
            <div className="alert-banner alert-error" style={{ marginBottom: 18 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{serverError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <div className="input-with-icon">
                <User size={17} className="input-icon-left" />
                <input
                  id="reg-name"
                  type="text"
                  className={`form-input ${errors.name ? 'form-input-error' : ''}`}
                  placeholder="Alex Johnson"
                  value={form.name}
                  onChange={handleChange('name')}
                />
              </div>
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon-left" />
                <input
                  id="reg-email"
                  type="email"
                  className={`form-input ${errors.email ? 'form-input-error' : ''}`}
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={handleChange('email')}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">
                Password (min. 8 characters)
              </label>
              <div className="input-with-icon input-with-icon-right">
                <Lock size={17} className="input-icon-left" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'form-input-error' : ''}`}
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={handleChange('password')}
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
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="auth-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-age">
                  Age (16+)
                </label>
                <input
                  id="reg-age"
                  type="number"
                  min="16"
                  className={`form-input ${errors.age ? 'form-input-error' : ''}`}
                  placeholder="24"
                  value={form.age}
                  onChange={handleChange('age')}
                />
                {errors.age && <span className="form-error">{errors.age}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-height">
                  Height (cm)
                </label>
                <input
                  id="reg-height"
                  type="number"
                  min="50"
                  className={`form-input ${errors.height ? 'form-input-error' : ''}`}
                  placeholder="172"
                  value={form.height}
                  onChange={handleChange('height')}
                />
                {errors.height && <span className="form-error">{errors.height}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-weight">
                Weight (kg)
              </label>
              <input
                id="reg-weight"
                type="number"
                min="20"
                className={`form-input ${errors.weight ? 'form-input-error' : ''}`}
                placeholder="68"
                value={form.weight}
                onChange={handleChange('weight')}
              />
              {errors.weight && <span className="form-error">{errors.weight}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
              <UserPlus size={18} />
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
    </>
  );
}

export default Register;
