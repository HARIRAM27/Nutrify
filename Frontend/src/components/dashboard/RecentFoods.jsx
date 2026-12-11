import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { calculateFoodNutrition, roundNum } from '../../utils/nutrition';
import EmptyState from '../common/EmptyState';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=60';

export function RecentFoods({ tracks = [], foodMap = new Map() }) {
  const recent = [...tracks]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Recent Food Activity</h3>
          <p className="card-subtitle">Latest meals logged to your Nutrify diary</p>
        </div>
        <Link to="/my-track" className="btn btn-outline btn-sm">
          View All <ArrowRight size={14} />
        </Link>
      </div>

      {recent.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No meals logged yet"
          description="Explore our food database and log your first meal to see your activity here."
          action={
            <Link to="/add-food" className="btn btn-primary btn-sm">
              Log Your First Meal
            </Link>
          }
        />
      ) : (
        <div className="recent-list">
          {recent.map((track) => {
            const foodId = typeof track.foodId === 'object' ? track.foodId?._id : track.foodId;
            const food = foodMap.get(foodId);
            const nutrition = calculateFoodNutrition(food, track.quantity);
            return (
              <div key={track._id} className="recent-item">
                <img
                  src={food?.image || FALLBACK_IMG}
                  alt={food?.name || 'Tracked food'}
                  className="recent-thumb"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                />
                <div className="recent-info">
                  <h4>{food?.name || 'Food Item'}</h4>
                  <p>
                    Qty: {track.quantity}
                    {food ? ` × ${food.servingSize} ${food.servingUnit}` : ''} • {track.date}
                  </p>
                </div>
                <div className="recent-kcal">
                  {roundNum(nutrition.calories, 0)} kcal
                  <span>{roundNum(nutrition.protein, 1)}g protein</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default RecentFoods;
