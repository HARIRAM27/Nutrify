import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlusSquare, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { foodService } from '../../services/foodService';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  name: '',
  category: 'Indian Dishes',
  image: '',
  servingSize: '100',
  servingUnit: 'g',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  fiber: '',
  sugar: '',
  saturatedFat: '',
  cholesterol: '',
  sodium: '',
  potassium: '',
  vitaminC: '',
  calcium: '',
  iron: '',
  foodType: 'Vegetarian',
};

const NUMERIC_FIELDS = [
  { key: 'servingSize', label: 'Serving Size', step: '0.1' },
  { key: 'calories', label: 'Calories (kcal)', step: '1' },
  { key: 'protein', label: 'Protein (g)', step: '0.1' },
  { key: 'carbs', label: 'Carbohydrates (g)', step: '0.1' },
  { key: 'fats', label: 'Fats (g)', step: '0.1' },
  { key: 'fiber', label: 'Fiber (g)', step: '0.1' },
  { key: 'sugar', label: 'Sugar (g)', step: '0.1' },
  { key: 'saturatedFat', label: 'Saturated Fat (g)', step: '0.1' },
  { key: 'cholesterol', label: 'Cholesterol (mg)', step: '0.1' },
  { key: 'sodium', label: 'Sodium (mg)', step: '0.1' },
  { key: 'potassium', label: 'Potassium (mg)', step: '0.1' },
  { key: 'vitaminC', label: 'Vitamin C (mg)', step: '0.1' },
  { key: 'calcium', label: 'Calcium (mg)', step: '0.1' },
  { key: 'iron', label: 'Iron (mg)', step: '0.1' },
];

export function AddDish() {
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [imgError, setImgError] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    if (field === 'image') setImgError(false);
  };

  const validate = () => {
    if (form.name.trim().length < 2) {
      return 'Food name must contain at least 2 characters.';
    }
    if (!form.image.trim()) {
      return 'Image URL is required.';
    }
    if (!form.servingUnit.trim()) {
      return 'Serving unit is required.';
    }
    for (const f of NUMERIC_FIELDS) {
      const val = form[f.key];
      if (val === '' || Number(val) < 0 || Number.isNaN(Number(val))) {
        return `${f.label} must be a non-negative number.`;
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationErr = validate();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      image: form.image.trim(),
      servingSize: Number(form.servingSize),
      servingUnit: form.servingUnit.trim(),
      calories: Number(form.calories),
      protein: Number(form.protein),
      carbs: Number(form.carbs),
      fats: Number(form.fats),
      fiber: Number(form.fiber),
      sugar: Number(form.sugar),
      saturatedFat: Number(form.saturatedFat),
      cholesterol: Number(form.cholesterol),
      sodium: Number(form.sodium),
      potassium: Number(form.potassium),
      vitaminC: Number(form.vitaminC),
      calcium: Number(form.calcium),
      iron: Number(form.iron),
      foodType: form.foodType,
    };

    setSubmitting(true);
    try {
      await foodService.addNewFood(payload);
      toast.success(`"${payload.name}" added to the Nutrify food catalog!`);
      setForm(INITIAL_FORM);
      navigate('/foods');
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Failed to add dish. Ensure the food name is unique.')
      );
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
          <h1>Add New Dish</h1>
          <p>Publish a verified food item with complete macro &amp; micronutrient values</p>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div className="two-col-studio">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="dish-name">
                Food Name
              </label>
              <input
                id="dish-name"
                type="text"
                className="form-input"
                placeholder="e.g., Paneer Tikka"
                value={form.name}
                onChange={handleChange('name')}
                required
              />
            </div>

            <div className="auth-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="dish-category">
                  Category
                </label>
                <select
                  id="dish-category"
                  className="form-select"
                  value={form.category}
                  onChange={handleChange('category')}
                >
                  <option value="Fruits">Fruits</option>
                  <option value="Indian Dishes">Indian Dishes</option>
                  <option value="Grains">Grains</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dish-type">
                  Food Type
                </label>
                <select
                  id="dish-type"
                  className="form-select"
                  value={form.foodType}
                  onChange={handleChange('foodType')}
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="dish-image">
                Image URL
              </label>
              <input
                id="dish-image"
                type="url"
                className="form-input"
                placeholder="https://images.unsplash.com/..."
                value={form.image}
                onChange={handleChange('image')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="dish-unit">
                Serving Unit
              </label>
              <input
                id="dish-unit"
                type="text"
                className="form-input"
                placeholder="g, ml, bowl, piece"
                value={form.servingUnit}
                onChange={handleChange('servingUnit')}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">Live Image Preview</span>
            <div className="dish-preview-box">
              {form.image.trim() && !imgError ? (
                <img
                  src={form.image}
                  alt="Dish preview"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: 16 }}>
                  <ImageIcon size={28} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
                  <p>
                    {imgError
                      ? 'Could not load image from this URL'
                      : 'Enter an image URL to preview'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '1.05rem', marginBottom: 14 }}>Nutritional Information</h3>
          <div className="dish-form-grid">
            {NUMERIC_FIELDS.map((field) => (
              <div key={field.key} className="form-group">
                <label className="form-label" htmlFor={`dish-${field.key}`}>
                  {field.label}
                </label>
                <input
                  id={`dish-${field.key}`}
                  type="number"
                  min="0"
                  step={field.step}
                  className="form-input"
                  placeholder="0"
                  value={form[field.key]}
                  onChange={handleChange(field.key)}
                  required
                />
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setForm(INITIAL_FORM)}
          >
            Reset Form
          </button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            <PlusSquare size={18} />
            {submitting ? 'Adding Dish...' : 'Add Dish to Catalog'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

export default AddDish;
