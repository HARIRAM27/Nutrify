import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Leaf, PlusCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { foodService } from '../../services/foodService';
import { trackService } from '../../services/trackService';
import { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { calculateFoodNutrition, roundNum } from '../../utils/nutrition';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=75';

export function FoodDetails() {
  const { name } = useParams();
  const decodedName = decodeURIComponent(name || '');
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [food, setFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchFood = async () => {
      setLoading(true);
      setError('');
      try {
        const results = await foodService.searchFoods(decodedName);
        if (!active) return;
        const exact =
          results.find((item) => item.name.toLowerCase() === decodedName.toLowerCase()) ||
          results[0] ||
          null;
        setFood(exact);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load food details.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchFood();
    return () => {
      active = false;
    };
  }, [decodedName]);

  const handleAddToDiary = async () => {
    if (!food || !user?.id) return;
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      toast.error('Please enter a valid quantity greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      await trackService.addFoodTrack({
        userId: user.id,
        foodId: food._id,
        quantity: qty,
      });
      setAdded(true);
      toast.success(`Added ${qty} serving(s) of ${food.name} to your diary!`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not add food to diary.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader text="Loading nutritional profile..." />;
  }

  if (error) {
    return (
      <div className="alert-banner alert-error">
        <AlertCircle size={18} />
        <span>{error}</span>
      </div>
    );
  }

  if (!food) {
    return (
      <EmptyState
        title="Food not found"
        description={`We couldn't find "${decodedName}" in the Nutrify database.`}
        action={
          <Link to="/foods" className="btn btn-primary">
            Back to Explore Foods
          </Link>
        }
      />
    );
  }

  const scaled = calculateFoodNutrition(food, quantity);
  const isVeg = food.foodType === 'Vegetarian';

  const nutrientRows = [
    { label: 'Calories', value: `${roundNum(scaled.calories, 0)} kcal` },
    { label: 'Protein', value: `${roundNum(scaled.protein, 1)} g` },
    { label: 'Carbohydrates', value: `${roundNum(scaled.carbs, 1)} g` },
    { label: 'Total Fats', value: `${roundNum(scaled.fats, 1)} g` },
    { label: 'Dietary Fiber', value: `${roundNum(scaled.fiber, 1)} g` },
    { label: 'Sugar', value: `${roundNum(scaled.sugar, 1)} g` },
    { label: 'Saturated Fat', value: `${roundNum(scaled.saturatedFat, 1)} g` },
    { label: 'Cholesterol', value: `${roundNum(scaled.cholesterol, 1)} mg` },
    { label: 'Sodium', value: `${roundNum(scaled.sodium, 1)} mg` },
    { label: 'Potassium', value: `${roundNum(scaled.potassium, 1)} mg` },
    { label: 'Vitamin C', value: `${roundNum(scaled.vitaminC, 1)} mg` },
    { label: 'Calcium', value: `${roundNum(scaled.calcium, 1)} mg` },
    { label: 'Iron', value: `${roundNum(scaled.iron, 1)} mg` },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 22 }}
    >
      <div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      <div className="food-details-layout">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <img
            src={food.image || FALLBACK_IMG}
            alt={food.name}
            className="food-hero-img"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMG;
            }}
          />

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-category">{food.category}</span>
            <span className={`badge ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
              <Leaf size={12} />
              {food.foodType}
            </span>
          </div>

          <div>
            <h1 style={{ fontSize: '1.8rem' }}>{food.name}</h1>
            <p style={{ color: 'var(--color-muted)', marginTop: 4 }}>
              Standard serving: {food.servingSize} {food.servingUnit}
            </p>
          </div>

          {!isAdmin && (
            <div
              style={{
                padding: 18,
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-soft)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <strong style={{ display: 'block' }}>Select Quantity (Servings)</strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                    Total: {roundNum(quantity * food.servingSize, 1)} {food.servingUnit}
                  </span>
                </div>
                <div className="quantity-stepper">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(0.5, roundNum(q - 0.5, 1)))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(0.5, Number(e.target.value) || 0.5))}
                    aria-label="Quantity"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => roundNum(q + 0.5, 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg btn-block"
                onClick={handleAddToDiary}
                disabled={submitting}
              >
                {added ? <CheckCircle2 size={18} /> : <PlusCircle size={18} />}
                {submitting
                  ? 'Logging Meal...'
                  : added
                    ? 'Logged! Add Another Serving'
                    : 'Add to My Diary'}
              </button>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Complete Nutritional Profile</h2>
              <p className="card-subtitle">
                Values scaled for {quantity} serving(s) ({roundNum(quantity * food.servingSize, 1)}{' '}
                {food.servingUnit})
              </p>
            </div>
          </div>

          <div className="nutrient-table-grid">
            {nutrientRows.map((row) => (
              <div key={row.label} className="nutrient-row">
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default FoodDetails;
