import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Activity, PieChart, CalendarCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import ThemeToggle from '../components/common/ThemeToggle';

export function Home() {
  const { isAuthenticated, isAdmin } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  return (
    <div className="landing-page">
      <ThemeToggle className="floating-theme-toggle" />
      <div className="landing-watermark" aria-hidden="true">
        NUTRIFY
      </div>

      <section className="landing-hero">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="hero-pill">
            <Sparkles size={15} />
            <span>Your nutrition. Your progress. Your healthier lifestyle.</span>
          </div>
          <h1 className="hero-title">
            Precision Nutrition Tracking for <span>Mindful Living</span>
          </h1>
          <p className="hero-subtitle">
            Log every meal effortlessly, decode macronutrients and micronutrients in real time, and
            visualize your daily calorie progress with clarity.
          </p>
          <div className="hero-cta-row">
            <Link to="/register" className="btn btn-primary btn-lg">
              Create Free Account
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-outline btn-lg">
              Sign In to Diary
            </Link>
          </div>
          <div className="hero-metrics">
            <div>
              <div className="hero-metric-val">13+</div>
              <div className="hero-metric-label">Tracked Nutrients</div>
            </div>
            <div>
              <div className="hero-metric-val">Real-Time</div>
              <div className="hero-metric-label">Macro Analytics</div>
            </div>
            <div>
              <div className="hero-metric-val">Daily</div>
              <div className="hero-metric-label">Food Diary History</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="hero-preview-card"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-muted)', fontWeight: 600 }}>
                DAILY SNAPSHOT
              </span>
              <h3 style={{ fontSize: '1.3rem', marginTop: 2 }}>Balanced Nutrition</h3>
            </div>
            <span className="badge badge-veg">Active Goal</span>
          </div>

          <div
            style={{
              background: 'linear-gradient(135deg, #c53030, #15803d)',
              color: '#fff',
              borderRadius: 16,
              padding: '20px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <span style={{ fontSize: '0.82rem', opacity: 0.85 }}>Calories Tracked</span>
              <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                1,640 <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>/ 2,200 kcal</span>
              </div>
            </div>
            <Activity size={36} style={{ opacity: 0.85 }} />
          </div>

          <div className="preview-macro-row">
            <div className="preview-macro-chip">
              <strong>92g</strong>
              <span>Protein</span>
            </div>
            <div className="preview-macro-chip">
              <strong>185g</strong>
              <span>Carbs</span>
            </div>
            <div className="preview-macro-chip">
              <strong>54g</strong>
              <span>Fats</span>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="landing-features">
        <div className="feature-card">
          <div className="feature-icon">
            <PieChart size={22} />
          </div>
          <h3>Macro &amp; Micro Insights</h3>
          <p>
            Inspect calories, protein, carbs, fats, fiber, vitamins, and minerals for every food
            item before you log it.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <CalendarCheck size={22} />
          </div>
          <h3>Date-by-Date Food Diary</h3>
          <p>
            Review your complete meal history or jump to any calendar date to audit daily intake.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <Activity size={22} />
          </div>
          <h3>Smart Food Discovery</h3>
          <p>
            Filter by Fruits, Indian Dishes, or Grains, switch between Vegetarian and
            Non-Vegetarian, and sort by calories.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;
