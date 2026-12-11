import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, Flame } from 'lucide-react';
import { roundNum } from '../../utils/nutrition';

const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=70';

export function FoodCard({ food, index = 0 }) {
  const [imgSrc, setImgSrc] = useState(food.image || FALLBACK_FOOD_IMG);
  const isVeg = food.foodType === 'Vegetarian';

  return (
    <motion.article
      className="food-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.32) }}
    >
      <div className="food-card-media">
        <img
          src={imgSrc}
          alt={food.name}
          className="food-card-img"
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_FOOD_IMG) {
              setImgSrc(FALLBACK_FOOD_IMG);
            }
          }}
        />
        <div className="food-card-badges">
          <span className="badge badge-category">{food.category}</span>
          <span className={`badge ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
            <Leaf size={12} />
            {food.foodType}
          </span>
        </div>
      </div>

      <div className="food-card-body">
        <div>
          <h3 className="food-card-title">{food.name}</h3>
          <p className="food-card-serving">
            Per {food.servingSize} {food.servingUnit} serving
          </p>
        </div>

        <div className="food-macro-pills">
          <div>
            <strong>{roundNum(food.calories, 0)}</strong>
            <span>kcal</span>
          </div>
          <div>
            <strong>{roundNum(food.protein, 1)}g</strong>
            <span>Protein</span>
          </div>
          <div>
            <strong>{roundNum(food.carbs, 1)}g</strong>
            <span>Carbs</span>
          </div>
          <div>
            <strong>{roundNum(food.fats, 1)}g</strong>
            <span>Fats</span>
          </div>
        </div>

        <Link
          to={`/foods/${encodeURIComponent(food.name)}`}
          className="btn btn-secondary btn-block"
          style={{ marginTop: 'auto' }}
        >
          <Flame size={16} />
          View Details
          <ArrowRight size={15} />
        </Link>
      </div>
    </motion.article>
  );
}

export default FoodCard;
