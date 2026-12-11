import { useMemo } from 'react';
import NutritionChart from '../common/NutritionChart';
import { calculateFoodNutrition, roundNum } from '../../utils/nutrition';

export function NutritionOverview({ tracks = [], foodMap = new Map() }) {
  const chartData = useMemo(() => {
    const byDate = new Map();
    for (const track of tracks) {
      const dateKey = track.date || 'Unknown';
      const foodId = typeof track.foodId === 'object' ? track.foodId?._id : track.foodId;
      const food = foodMap.get(foodId);
      const nutrition = calculateFoodNutrition(food, track.quantity);
      const prev = byDate.get(dateKey) || { label: dateKey, calories: 0 };
      prev.calories = roundNum(prev.calories + nutrition.calories, 0);
      byDate.set(dateKey, prev);
    }
    return Array.from(byDate.values()).slice(-7);
  }, [tracks, foodMap]);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Calorie Intake by Date</h3>
          <p className="card-subtitle">Calculated from your recorded food diary entries</p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div style={{ padding: '42px 12px', textAlign: 'center', color: 'var(--color-muted)' }}>
          Track meals across days to view your calorie history chart.
        </div>
      ) : (
        <NutritionChart data={chartData} dataKey="calories" nameKey="label" color="#c53030" />
      )}
    </div>
  );
}

export default NutritionOverview;
