import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users as UsersIcon, Utensils, Leaf, ShieldCheck, PlusSquare, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { authService } from '../../services/authService';
import { foodService } from '../../services/foodService';
import { getApiErrorMessage } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import NutritionChart from '../../components/common/NutritionChart';
import Loader from '../../components/common/Loader';

const PIE_COLORS = ['#c53030', '#15803d', '#ea580c'];

export function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [usersData, foodsData] = await Promise.all([
          authService.getAllUsers(),
          foodService.getAllFoods(),
        ]);
        if (active) {
          setUsers(usersData);
          setFoods(foodsData);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load admin overview.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const categoryData = useMemo(() => {
    const counts = { Fruits: 0, 'Indian Dishes': 0, Grains: 0 };
    for (const f of foods) {
      if (counts[f.category] !== undefined) {
        counts[f.category] += 1;
      }
    }
    return Object.entries(counts).map(([label, count]) => ({ label, count }));
  }, [foods]);

  const vegCount = useMemo(
    () => foods.filter((f) => f.foodType === 'Vegetarian').length,
    [foods]
  );

  const adminCount = useMemo(
    () => users.filter((u) => u.role === 'admin').length,
    [users]
  );

  const recentFoods = useMemo(
    () => [...foods].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5),
    [foods]
  );

  if (loading) {
    return <Loader text="Loading admin analytics..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 24 }}
    >
      {error && (
        <div className="alert-banner alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <section className="welcome-banner">
        <div>
          <div className="welcome-date-tag">
            <ShieldCheck size={14} />
            <span>Admin Control Center</span>
          </div>
          <h1>Nutrify Platform Overview</h1>
          <p>Monitor registered members, food catalog distribution, and add new dishes.</p>
        </div>

        <div className="quick-actions-row">
          <Link to="/admin/add-dish" className="btn btn-white">
            <PlusSquare size={17} />
            Add New Dish
          </Link>
          <Link to="/admin/users" className="btn btn-glass">
            <UsersIcon size={17} />
            Manage Users
          </Link>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          label="Registered Users"
          value={users.length}
          subtitle={`${adminCount} admin(s) • ${users.length - adminCount} user(s)`}
          icon={UsersIcon}
        />
        <StatCard
          label="Available Foods"
          value={foods.length}
          subtitle="Total catalog items"
          icon={Utensils}
          delay={0.05}
        />
        <StatCard
          label="Vegetarian Foods"
          value={vegCount}
          subtitle={`${foods.length - vegCount} non-vegetarian`}
          icon={Leaf}
          delay={0.1}
        />
        <StatCard
          label="Categories"
          value={categoryData.filter((c) => c.count > 0).length}
          subtitle="Fruits, Indian Dishes, Grains"
          icon={ShieldCheck}
          delay={0.15}
        />
      </section>

      <section className="dashboard-grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Food Category Distribution</h3>
              <p className="card-subtitle">Items per schema category</p>
            </div>
          </div>
          <NutritionChart data={categoryData} dataKey="count" nameKey="label" color="#c53030" />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Category Share</h3>
              <p className="card-subtitle">Proportional breakdown across catalog</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="count"
                  nameKey="label"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={4}
                >
                  {categoryData.map((entry, i) => (
                    <Cell key={entry.label} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recently Available Food Items</h3>
            <p className="card-subtitle">Latest items in the Nutrify catalog</p>
          </div>
          <Link to="/foods" className="btn btn-outline btn-sm">
            Browse All
          </Link>
        </div>
        <div className="recent-list">
          {recentFoods.map((food) => (
            <div key={food._id} className="recent-item">
              <img
                src={food.image}
                alt={food.name}
                className="recent-thumb"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="recent-info">
                <h4>{food.name}</h4>
                <p>
                  {food.category} • {food.foodType} • {food.servingSize} {food.servingUnit}
                </p>
              </div>
              <div className="recent-kcal">
                {food.calories} kcal
                <span>{food.protein}g protein</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default AdminDashboard;
