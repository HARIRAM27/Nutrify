import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, PlusCircle, Check, AlertCircle, BookOpen } from 'lucide-react';
import { foodService } from '../../services/foodService';
import { trackService } from '../../services/trackService';
import { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { calculateFoodNutrition, roundNum } from '../../utils/nutrition';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=60';

export function AddFood() {
  const { user } = useAuth();
  const toast = useToast();

  const [foods, setFoods] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = searchTerm.trim()
          ? await foodService.searchFoods(searchTerm)
          : await foodService.getAllFoods();
        if (active) {
          setFoods(data);
          if (!selectedFood && data.length > 0) {
            setSelectedFood(data[0]);
          }
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Unable to load available foods.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm]);

  const estimated = useMemo(
    () => calculateFoodNutrition(selectedFood, quantity),
    [selectedFood, quantity]
  );

  const handleLogMeal = async (e) => {
    e.preventDefault();
    if (!selectedFood || !user?.id) return;
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      toast.error('Quantity must be greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      await trackService.addFoodTrack({
        userId: user.id,
        foodId: selectedFood._id,
        quantity: qty,
      });
      toast.success(`Logged ${qty} × ${selectedFood.name} to your food diary!`);
      setQuantity(1);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to log food to diary.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 22 }}
    >
      <div className="page-header-row">
        <div>
          <h1>Log a Meal</h1>
          <p>Search foods, choose servings, and record your intake in your diary</p>
        </div>
        <Link to="/my-track" className="btn btn-outline">
          <BookOpen size={17} />
          View My Diary
        </Link>
      </div>

      {error && (
        <div className="alert-banner alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="two-col-studio">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="input-with-icon">
            <Search size={17} className="input-icon-left" />
            <input
              type="search"
              className="form-input"
              placeholder="Search foods to log..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search foods to log"
            />
          </div>

          {loading ? (
            <Loader text="Loading foods..." />
          ) : foods.length === 0 ? (
            <EmptyState
              title="No foods found"
              description="Try another search term to find the food you ate."
            />
          ) : (
            <div className="selectable-food-list">
              {foods.map((food) => {
                const isSelected = selectedFood?._id === food._id;
                return (
                  <button
                    key={food._id}
                    type="button"
                    className={`selectable-food-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedFood(food)}
                  >
                    <img
                      src={food.image || FALLBACK_IMG}
                      alt={food.name}
                      className="recent-thumb"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                    />
                    <div className="recent-info">
                      <h4>{food.name}</h4>
                      <p>
                        {food.category} • {food.servingSize} {food.servingUnit} •{' '}
                        {roundNum(food.calories, 0)} kcal
                      </p>
                    </div>
                    {isSelected && <Check size={18} color="var(--color-primary)" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <form className="card" onSubmit={handleLogMeal} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <h2 className="card-title">Meal Summary</h2>
            <p className="card-subtitle">Adjust serving quantity and preview nutrition</p>
          </div>

          {!selectedFood ? (
            <EmptyState
              title="Select a food item"
              description="Choose a food from the list on the left to calculate its nutrition."
            />
          ) : (
            <>
              <div className="recent-item" style={{ background: 'var(--color-surface-soft)' }}>
                <img
                  src={selectedFood.image || FALLBACK_IMG}
                  alt={selectedFood.name}
                  className="recent-thumb"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                />
                <div className="recent-info">
                  <h4>{selectedFood.name}</h4>
                  <p>
                    1 serving = {selectedFood.servingSize} {selectedFood.servingUnit}
                  </p>
                </div>
                <span className="badge badge-category">{selectedFood.foodType}</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="track-qty">
                  Quantity (Servings)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <div className="quantity-stepper">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(0.5, roundNum(q - 0.5, 1)))}
                    >
                      −
                    </button>
                    <input
                      id="track-qty"
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(0.5, Number(e.target.value) || 0.5))}
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => roundNum(q + 0.5, 1))}
                    >
                      +
                    </button>
                  </div>
                  <span style={{ fontSize: '0.88rem', color: 'var(--color-muted)' }}>
                    Total amount: {roundNum(quantity * selectedFood.servingSize, 1)}{' '}
                    {selectedFood.servingUnit}
                  </span>
                </div>
              </div>

              <div className="nutrient-table-grid">
                <div className="nutrient-row">
                  <span>Calories</span>
                  <strong>{roundNum(estimated.calories, 0)} kcal</strong>
                </div>
                <div className="nutrient-row">
                  <span>Protein</span>
                  <strong>{roundNum(estimated.protein, 1)} g</strong>
                </div>
                <div className="nutrient-row">
                  <span>Carbohydrates</span>
                  <strong>{roundNum(estimated.carbs, 1)} g</strong>
                </div>
                <div className="nutrient-row">
                  <span>Fats</span>
                  <strong>{roundNum(estimated.fats, 1)} g</strong>
                </div>
                <div className="nutrient-row">
                  <span>Fiber</span>
                  <strong>{roundNum(estimated.fiber, 1)} g</strong>
                </div>
                <div className="nutrient-row">
                  <span>Sugar</span>
                  <strong>{roundNum(estimated.sugar, 1)} g</strong>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
                <PlusCircle size={18} />
                {submitting ? 'Adding to Diary...' : 'Add to My Diary'}
              </button>
            </>
          )}
        </form>
      </div>
    </motion.div>
  );
}

export default AddFood;
