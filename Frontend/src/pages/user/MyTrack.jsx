import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, CalendarDays, Flame, PlusCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { foodService } from '../../services/foodService';
import { trackService } from '../../services/trackService';
import { getApiErrorMessage } from '../../services/api';
import {
  aggregateTrackNutrition,
  buildFoodMap,
  calculateFoodNutrition,
  roundNum,
  toIsoDateInput,
} from '../../utils/nutrition';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=60';

export function MyTrack() {
  const { user } = useAuth();
  const [tracks, setTracks] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!user?.id) return;
      setLoading(true);
      setError('');
      try {
        const [trackData, foodData] = await Promise.all([
          trackService.getMyTracks(user.id),
          foodService.getAllFoods(),
        ]);
        if (active) {
          setTracks(trackData);
          setFoods(foodData);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load your food diary.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const foodMap = useMemo(() => buildFoodMap(foods), [foods]);
  const overallTotals = useMemo(
    () => aggregateTrackNutrition(tracks, foodMap),
    [tracks, foodMap]
  );

  const groupedByDate = useMemo(() => {
    const groups = new Map();
    const sorted = [...tracks].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
    for (const item of sorted) {
      const key = item.date || 'Unknown Date';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    return Array.from(groups.entries());
  }, [tracks]);

  if (loading) {
    return <Loader text="Loading your complete food diary..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 22 }}
    >
      <div className="page-header-row">
        <div>
          <h1>My Food Diary</h1>
          <p>Complete history of all meals logged to your Nutrify account</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to={`/daily-track/${toIsoDateInput(new Date())}`} className="btn btn-outline">
            <CalendarDays size={17} />
            Daily View
          </Link>
          <Link to="/add-food" className="btn btn-primary">
            <PlusCircle size={17} />
            Log Meal
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {tracks.length > 0 && (
        <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.82rem', color: 'var(--color-muted)', fontWeight: 600 }}>
              ALL-TIME SUMMARY ({tracks.length} ENTRIES)
            </span>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--color-primary)', marginTop: 4 }}>
              {roundNum(overallTotals.calories, 0).toLocaleString()} kcal total
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <div className="calorie-meta-item">
              <span>Protein</span>
              <strong>{roundNum(overallTotals.protein, 1)} g</strong>
            </div>
            <div className="calorie-meta-item">
              <span>Carbs</span>
              <strong>{roundNum(overallTotals.carbs, 1)} g</strong>
            </div>
            <div className="calorie-meta-item">
              <span>Fats</span>
              <strong>{roundNum(overallTotals.fats, 1)} g</strong>
            </div>
          </div>
        </div>
      )}

      {tracks.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Your food diary is empty"
          description="You haven't recorded any meals yet. Start logging your meals to see daily summaries here."
          action={
            <Link to="/add-food" className="btn btn-primary">
              Add Your First Meal
            </Link>
          }
        />
      ) : (
        groupedByDate.map(([dateLabel, items]) => {
          const dayTotals = aggregateTrackNutrition(items, foodMap);
          return (
            <section key={dateLabel} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="card-header" style={{ marginBottom: 4 }}>
                <div>
                  <h3 className="card-title">{dateLabel}</h3>
                  <p className="card-subtitle">
                    {items.length} meal(s) • {roundNum(dayTotals.protein, 1)}g P •{' '}
                    {roundNum(dayTotals.carbs, 1)}g C • {roundNum(dayTotals.fats, 1)}g F
                  </p>
                </div>
                <span className="badge badge-veg">
                  <Flame size={13} />
                  {roundNum(dayTotals.calories, 0)} kcal
                </span>
              </div>

              <div className="recent-list">
                {items.map((track) => {
                  const foodId = typeof track.foodId === 'object' ? track.foodId?._id : track.foodId;
                  const food = foodMap.get(foodId);
                  const nut = calculateFoodNutrition(food, track.quantity);
                  return (
                    <div key={track._id} className="recent-item">
                      <img
                        src={food?.image || FALLBACK_IMG}
                        alt={food?.name || 'Food'}
                        className="recent-thumb"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                      <div className="recent-info">
                        <h4>{food?.name || 'Food Item'}</h4>
                        <p>
                          Quantity: {track.quantity}
                          {food ? ` × ${food.servingSize} ${food.servingUnit}` : ''} •{' '}
                          {roundNum(nut.protein, 1)}g P • {roundNum(nut.carbs, 1)}g C •{' '}
                          {roundNum(nut.fats, 1)}g F
                        </p>
                      </div>
                      <div className="recent-kcal">
                        {roundNum(nut.calories, 0)} kcal
                        <span>{track.date}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </motion.div>
  );
}

export default MyTrack;
