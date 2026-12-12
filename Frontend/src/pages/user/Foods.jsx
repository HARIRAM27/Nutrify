import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  AlertCircle,
  UtensilsCrossed,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { foodService } from '../../services/foodService';
import { getApiErrorMessage } from '../../services/api';
import { roundNum } from '../../utils/nutrition';
import { useTheme } from '../../context/ThemeContext';
import CardSwap, { Card } from '../../components/reactbits/CardSwap';
import { CardSkeleton } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const CATEGORIES = ['All', 'Fruits', 'Indian Dishes', 'Grains'];
const FOOD_TYPES = ['All', 'Vegetarian', 'Non-Vegetarian'];
const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=70';

export function Foods() {
  const { isDark } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const swapRef = useRef(null);

  const [foods, setFoods] = useState([]);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [category, setCategory] = useState('All');
  const [foodType, setFoodType] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setSearchTerm(q);
  }, [searchParams]);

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
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to fetch foods.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm]);

  const filteredFoods = useMemo(() => {
    let list = [...foods];
    if (category !== 'All') {
      list = list.filter((f) => f.category === category);
    }
    if (foodType !== 'All') {
      list = list.filter((f) => f.foodType === foodType);
    }
    if (sortBy === 'cal-asc') {
      list.sort((a, b) => (Number(a.calories) || 0) - (Number(b.calories) || 0));
    } else if (sortBy === 'cal-desc') {
      list.sort((a, b) => (Number(b.calories) || 0) - (Number(a.calories) || 0));
    }
    return list;
  }, [foods, category, foodType, sortBy]);

  useEffect(() => {
    setActiveIndex(0);
  }, [filteredFoods]);

  const activeFood = filteredFoods[activeIndex] || filteredFoods[0] || null;
  const swapKey = filteredFoods.map((f) => f._id).join('-') || 'empty';

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header-row">
        <div>
          <h1>Explore Foods</h1>
          <p>Drag, click, or cycle through the interactive food card stack</p>
        </div>
        <span style={{ fontSize: '0.88rem', color: 'var(--color-muted)', fontWeight: 600 }}>
          {filteredFoods.length} food item(s)
        </span>
      </div>

      <div className="filter-toolbar">
        <div className="input-with-icon filter-search">
          <Search size={17} className="input-icon-left" />
          <input
            type="search"
            className="form-input"
            placeholder="Search by food name..."
            value={searchTerm}
            onChange={handleSearchChange}
            aria-label="Search foods by name"
          />
        </div>

        <div className="filter-chips" role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-chip ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="filter-chips" role="group" aria-label="Filter by dietary type">
          {FOOD_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`filter-chip ${foodType === type ? 'active' : ''}`}
              onClick={() => setFoodType(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 180 }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort foods"
        >
          <option value="default">Sort: Default</option>
          <option value="cal-asc">Calories: Low to High</option>
          <option value="cal-desc">Calories: High to Low</option>
        </select>
      </div>

      {error && (
        <div className="alert-banner alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <CardSkeleton count={3} />
      ) : filteredFoods.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No matching foods found"
          description="Try clearing your search query or adjusting the category and dietary filters."
          action={
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearchTerm('');
                setSearchParams({}, { replace: true });
                setCategory('All');
                setFoodType('All');
                setSortBy('default');
              }}
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="cardswap-showcase card">
          {activeFood && (
            <div className="cardswap-info-panel">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-category">{activeFood.category}</span>
                <span
                  className={`badge ${
                    activeFood.foodType === 'Vegetarian' ? 'badge-veg' : 'badge-nonveg'
                  }`}
                >
                  <Leaf size={12} />
                  {activeFood.foodType}
                </span>
              </div>

              <div>
                <span className="cardswap-counter">
                  Item {activeIndex + 1} of {filteredFoods.length}
                </span>
                <h2 style={{ fontSize: '1.75rem', marginTop: 4 }}>{activeFood.name}</h2>
                <p style={{ color: 'var(--color-muted)', marginTop: 4 }}>
                  Per {activeFood.servingSize} {activeFood.servingUnit} serving
                </p>
              </div>

              <div className="food-macro-pills">
                <div>
                  <strong>{roundNum(activeFood.calories, 0)}</strong>
                  <span>kcal</span>
                </div>
                <div>
                  <strong>{roundNum(activeFood.protein, 1)}g</strong>
                  <span>Protein</span>
                </div>
                <div>
                  <strong>{roundNum(activeFood.carbs, 1)}g</strong>
                  <span>Carbs</span>
                </div>
                <div>
                  <strong>{roundNum(activeFood.fats, 1)}g</strong>
                  <span>Fats</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <Link
                  to={`/foods/${encodeURIComponent(activeFood.name)}`}
                  className="btn btn-primary"
                >
                  <Flame size={16} />
                  View Details
                  <ArrowRight size={15} />
                </Link>

                <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => swapRef.current?.prev()}
                    aria-label="Previous food card"
                  >
                    <ChevronLeft size={16} />
                    Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => swapRef.current?.next()}
                    aria-label="Next food card"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="cardswap-deck-panel">
            <CardSwap
              key={swapKey}
              ref={swapRef}
              width={400}
              height={320}
              cardDistance={50}
              verticalDistance={58}
              depth={90}
              skewAmount={6}
              visibleCards={Math.min(4, filteredFoods.length)}
              cardRadius={18}
              delay={5000}
              speed={2.2}
              bounce={0.22}
              parallax={0.3}
              hoverSpread={0.1}
              dim={0.5}
              autoplay
              pauseOnHover
              draggable
              theme={isDark ? 'dark' : 'light'}
              onChange={(idx) => setActiveIndex(idx)}
            >
              {filteredFoods.map((food) => {
                const isVeg = food.foodType === 'Vegetarian';
                return (
                  <Card key={food._id}>
                    <div className="card-swap-item">
                      <div className="card-swap-head">
                        <span className="card-swap-icon">
                          <Leaf size={13} />
                        </span>
                        <span className="card-swap-title">{food.name}</span>
                        <span
                          className={`badge ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}
                          style={{ marginLeft: 'auto', fontSize: '0.68rem', padding: '2px 8px' }}
                        >
                          {roundNum(food.calories, 0)} kcal
                        </span>
                      </div>
                      <div className="card-swap-media">
                        <img
                          src={food.image || FALLBACK_FOOD_IMG}
                          alt={food.name}
                          draggable={false}
                          onError={(e) => {
                            if (e.currentTarget.src !== FALLBACK_FOOD_IMG) {
                              e.currentTarget.src = FALLBACK_FOOD_IMG;
                            }
                          }}
                        />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </CardSwap>
          </div>
        </div>
      )}
    </div>
  );
}

export default Foods;
