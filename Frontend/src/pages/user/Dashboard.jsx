import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Flame,
  Beef,
  Wheat,
  Droplets,
  PlusCircle,
  Utensils,
  BookOpen,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { foodService } from '../../services/foodService';
import { trackService } from '../../services/trackService';
import { getApiErrorMessage } from '../../services/api';
import {
  DEFAULT_DAILY_CALORIE_TARGET,
  aggregateTrackNutrition,
  buildFoodMap,
  formatReadableDate,
  getTimeGreeting,
  isTrackOnDate,
  mergeTracksUnique,
  roundNum,
  toIsoDateInput,
} from '../../utils/nutrition';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import CalorieProgress from '../../components/dashboard/CalorieProgress';
import MacroBreakdown from '../../components/dashboard/MacroBreakdown';
import RecentFoods from '../../components/dashboard/RecentFoods';
import NutritionOverview from '../../components/dashboard/NutritionOverview';

const TARGET_STORAGE_KEY = 'nutrify_calorie_target';

export function Dashboard() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [todayTracks, setTodayTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [calorieTarget, setCalorieTarget] = useState(() => {
    const saved = Number(localStorage.getItem(TARGET_STORAGE_KEY));
    return saved >= 800 && saved <= 6000 ? saved : DEFAULT_DAILY_CALORIE_TARGET;
  });

  const todayIso = toIsoDateInput(new Date());

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [foodsData, myTracksData, todayData] = await Promise.all([
        foodService.getAllFoods(),
        trackService.getMyTracks(user.id),
        trackService.getMyTracksByDate(user.id, todayIso),
      ]);
      setFoods(foodsData);
      setAllTracks(myTracksData);
      const matchedFromAll = myTracksData.filter((t) => isTrackOnDate(t, todayIso));
      setTodayTracks(mergeTracksUnique(todayData, matchedFromAll));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [user?.id, todayIso]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const foodMap = useMemo(() => buildFoodMap(foods), [foods]);

  const todayTotals = useMemo(
    () => aggregateTrackNutrition(todayTracks, foodMap),
    [todayTracks, foodMap]
  );

  const handleTargetChange = (nextTarget) => {
    setCalorieTarget(nextTarget);
    localStorage.setItem(TARGET_STORAGE_KEY, String(nextTarget));
  };

  if (loading) {
    return <Loader text="Preparing your nutrition dashboard..." />;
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
            <Calendar size={14} />
            <span>{formatReadableDate(new Date())}</span>
          </div>
          <h1>
            {getTimeGreeting()}, {user?.name || 'Member'}!
          </h1>
          <p>Let&apos;s make today a healthy day. You have logged {todayTracks.length} meal(s) today.</p>
        </div>

        <div className="quick-actions-row">
          <Link to="/add-food" className="btn btn-white">
            <PlusCircle size={17} />
            Add Food
          </Link>
          <Link to="/foods" className="btn btn-glass">
            <Utensils size={17} />
            Explore Foods
          </Link>
          <Link to="/my-track" className="btn btn-glass">
            <BookOpen size={17} />
            View Food Diary
          </Link>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          label="Today's Calories"
          value={roundNum(todayTotals.calories, 0)}
          unit="kcal"
          subtitle={`From ${todayTracks.length} logged item(s)`}
          icon={Flame}
          delay={0}
        />
        <StatCard
          label="Protein"
          value={roundNum(todayTotals.protein, 1)}
          unit="g"
          decimals={1}
          subtitle="Today's protein intake"
          icon={Beef}
          delay={0.05}
        />
        <StatCard
          label="Carbohydrates"
          value={roundNum(todayTotals.carbs, 1)}
          unit="g"
          decimals={1}
          subtitle="Today's carb intake"
          icon={Wheat}
          delay={0.1}
        />
        <StatCard
          label="Fats"
          value={roundNum(todayTotals.fats, 1)}
          unit="g"
          decimals={1}
          subtitle="Today's fat intake"
          icon={Droplets}
          delay={0.15}
        />
      </section>

      <section className="dashboard-grid-2">
        <CalorieProgress
          consumed={todayTotals.calories}
          target={calorieTarget}
          onTargetChange={handleTargetChange}
        />
        <MacroBreakdown
          protein={todayTotals.protein}
          carbs={todayTotals.carbs}
          fats={todayTotals.fats}
        />
      </section>

      <section className="dashboard-grid-2">
        <RecentFoods tracks={allTracks} foodMap={foodMap} />
        <NutritionOverview tracks={allTracks} foodMap={foodMap} />
      </section>
    </motion.div>
  );
}

export default Dashboard;
