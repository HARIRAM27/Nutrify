/**
 * Shared nutrition calculation & date formatting helpers.
 */

export const DEFAULT_DAILY_CALORIE_TARGET = 2200;

export function buildFoodMap(foods = []) {
  const map = new Map();
  for (const food of foods) {
    if (food?._id) {
      map.set(food._id, food);
    }
  }
  return map;
}

export function calculateFoodNutrition(food, quantity = 1) {
  const qty = Number(quantity) || 0;
  if (!food) {
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      sugar: 0,
      saturatedFat: 0,
      cholesterol: 0,
      sodium: 0,
      potassium: 0,
      vitaminC: 0,
      calcium: 0,
      iron: 0,
    };
  }
  return {
    calories: (Number(food.calories) || 0) * qty,
    protein: (Number(food.protein) || 0) * qty,
    carbs: (Number(food.carbs) || 0) * qty,
    fats: (Number(food.fats) || 0) * qty,
    fiber: (Number(food.fiber) || 0) * qty,
    sugar: (Number(food.sugar) || 0) * qty,
    saturatedFat: (Number(food.saturatedFat) || 0) * qty,
    cholesterol: (Number(food.cholesterol) || 0) * qty,
    sodium: (Number(food.sodium) || 0) * qty,
    potassium: (Number(food.potassium) || 0) * qty,
    vitaminC: (Number(food.vitaminC) || 0) * qty,
    calcium: (Number(food.calcium) || 0) * qty,
    iron: (Number(food.iron) || 0) * qty,
  };
}

export function aggregateTrackNutrition(tracks = [], foodMap = new Map()) {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0,
    sugar: 0,
    saturatedFat: 0,
    cholesterol: 0,
    sodium: 0,
    potassium: 0,
    vitaminC: 0,
    calcium: 0,
    iron: 0,
  };

  for (const track of tracks) {
    const foodId = typeof track.foodId === 'object' ? track.foodId?._id : track.foodId;
    const food = foodMap.get(foodId) || (typeof track.foodId === 'object' ? track.foodId : null);
    if (!food) continue;
    const itemTotals = calculateFoodNutrition(food, track.quantity);
    for (const key of Object.keys(totals)) {
      totals[key] += itemTotals[key];
    }
  }

  return totals;
}

/**
 * Formats a Date object as YYYY-MM-DD for <input type="date"> and API :date param.
 */
export function toIsoDateInput(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a Date object to match the backend's D/M/YYYY format.
 */
export function toBackendDateString(date = new Date()) {
  const d = new Date(date);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

/**
 * Formats a Date object as M/D/YYYY (US locale default on Linux/Render).
 */
export function toUsDateString(date = new Date()) {
  const d = new Date(date);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

/**
 * Checks whether a track record belongs to targetIsoDate (YYYY-MM-DD).
 * Handles both createdAt timestamps and D/M/YYYY vs M/D/YYYY date strings.
 */
export function isTrackOnDate(track, targetIsoDate) {
  if (!track || !targetIsoDate) return false;
  if (track.createdAt) {
    const createdIso = toIsoDateInput(new Date(track.createdAt));
    if (createdIso === targetIsoDate) return true;
  }
  const [y, m, d] = targetIsoDate.split('-').map(Number);
  const dmy = `${d}/${m}/${y}`;
  const mdy = `${m}/${d}/${y}`;
  return track.date === dmy || track.date === mdy;
}

/**
 * Merges two track arrays and deduplicates by _id.
 */
export function mergeTracksUnique(primary = [], secondary = []) {
  const seen = new Map();
  for (const item of [...primary, ...secondary]) {
    if (item?._id && !seen.has(item._id)) {
      seen.set(item._id, item);
    }
  }
  return Array.from(seen.values());
}

export function formatReadableDate(date = new Date()) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function roundNum(value, decimals = 1) {
  const factor = Math.pow(10, decimals);
  return Math.round((Number(value) || 0) * factor) / factor;
}
