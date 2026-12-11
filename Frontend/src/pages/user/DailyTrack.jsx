import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Flame,
  Beef,
  Wheat,
  Droplets,
  PlusCircle,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { foodService } from '../../services/foodService';
import { trackService } from '../../services/trackService';
import { getApiErrorMessage } from '../../services/api';
import {
  aggregateTrackNutrition,
  buildFoodMap,
  calculateFoodNutrition,
  formatReadableDate,
  isTrackOnDate,
  mergeTracksUnique,
  roundNum,
  toIsoDateInput,
} from '../../utils/nutrition';
import StatCard from '../../components/common/StatCard';
import MacroBreakdown from '../../components/dashboard/MacroBreakdown';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=60';

function shiftIsoDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return toIsoDateInput(dt);
}

export function DailyTrack() {
  const { date } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const activeDate = date || toIsoDateInput(new Date());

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
        const [dailyData, allTracksData, foodsData] = await Promise.all([
          trackService.getMyTracksByDate(user.id, activeDate),
          trackService.getMyTracks(user.id),
          foodService.getAllFoods(),
        ]);
        if (active) {
          const matchedFromAll = allTracksData.filter((t) => isTrackOnDate(t, activeDate));
          setTracks(mergeTracksUnique(dailyData, matchedFromAll));
          setFoods(foodsData);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load daily nutrition records.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [user?.id, activeDate]);

  const foodMap = useMemo(() => buildFoodMap(foods), [foods]);
  const totals = useMemo(() => aggregateTrackNutrition(tracks, foodMap), [tracks, foodMap]);

  const handleDateSelect = (nextDate) => {
    if (nextDate) {
      navigate(`/daily-track/${nextDate}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 22 }}
    >
      <div className="page-header-row">
        <div>
          <h1>Daily Nutrition Analytics</h1>
          <p>{formatReadableDate(activeDate + 'T00:00:00')}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => handleDateSelect(shiftIsoDate(activeDate, -1))}
            aria-label="Previous day"
          >
            <ChevronLeft size={16} />
            Prev
          </button>
          <input
            type="date"
            className="form-input"
            style={{ width: 'auto', padding: '8px 12px' }}
            value={activeDate}
            onChange={(e) => handleDateSelect(e.target.value)}
            aria-label="Select date"
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => handleDateSelect(shiftIsoDate(activeDate, 1))}
            aria-label="Next day"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Loader text="Fetching daily intake..." />
      ) : (
        <>
          <section className="stats-grid">
            <StatCard label="Calories" value={roundNum(totals.calories, 0)} unit="kcal" icon={Flame} />
            <StatCard label="Protein" value={roundNum(totals.protein, 1)} unit="g" decimals={1} icon={Beef} />
            <StatCard label="Carbs" value={roundNum(totals.carbs, 1)} unit="g" decimals={1} icon={Wheat} />
            <StatCard label="Fats" value={roundNum(totals.fats, 1)} unit="g" decimals={1} icon={Droplets} />
          </section>

          {tracks.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No meals recorded for this date"
              description={`There are no food tracking entries for ${activeDate}. Try selecting another date or log a meal.`}
              action={
                <Link to="/add-food" className="btn btn-primary">
                  <PlusCircle size={17} />
                  Add Food
                </Link>
              }
            />
          ) : (
            <div className="dashboard-grid-2">
              <MacroBreakdown
                protein={totals.protein}
                carbs={totals.carbs}
                fats={totals.fats}
              />

              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Micronutrients &amp; Details</h3>
                    <p className="card-subtitle">Additional daily totals</p>
                  </div>
                </div>
                <div className="nutrient-table-grid">
                  <div className="nutrient-row">
                    <span>Fiber</span>
                    <strong>{roundNum(totals.fiber, 1)} g</strong>
                  </div>
                  <div className="nutrient-row">
                    <span>Sugar</span>
                    <strong>{roundNum(totals.sugar, 1)} g</strong>
                  </div>
                  <div className="nutrient-row">
                    <span>Saturated Fat</span>
                    <strong>{roundNum(totals.saturatedFat, 1)} g</strong>
                  </div>
                  <div className="nutrient-row">
                    <span>Sodium</span>
                    <strong>{roundNum(totals.sodium, 1)} mg</strong>
                  </div>
                  <div className="nutrient-row">
                    <span>Potassium</span>
                    <strong>{roundNum(totals.potassium, 1)} mg</strong>
                  </div>
                  <div className="nutrient-row">
                    <span>Vitamin C</span>
                    <strong>{roundNum(totals.vitaminC, 1)} mg</strong>
                  </div>
                  <div className="nutrient-row">
                    <span>Calcium</span>
                    <strong>{roundNum(totals.calcium, 1)} mg</strong>
                  </div>
                  <div className="nutrient-row">
                    <span>Iron</span>
                    <strong>{roundNum(totals.iron, 1)} mg</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tracks.length > 0 && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Foods Consumed on {activeDate}</h3>
                  <p className="card-subtitle">{tracks.length} logged item(s)</p>
                </div>
              </div>
              <div className="recent-list">
                {tracks.map((track) => {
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
                          Qty: {track.quantity}
                          {food ? ` × ${food.servingSize} ${food.servingUnit}` : ''} •{' '}
                          {roundNum(nut.protein, 1)}g P • {roundNum(nut.carbs, 1)}g C •{' '}
                          {roundNum(nut.fats, 1)}g F
                        </p>
                      </div>
                      <div className="recent-kcal">
                        {roundNum(nut.calories, 0)} kcal
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}

export default DailyTrack;
