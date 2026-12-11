import { useState } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal } from 'lucide-react';
import { roundNum } from '../../utils/nutrition';

export function CalorieProgress({ consumed = 0, target = 2200, onTargetChange }) {
  const [editing, setEditing] = useState(false);
  const [draftTarget, setDraftTarget] = useState(String(target));

  const safeTarget = Math.max(Number(target) || 2200, 500);
  const safeConsumed = Math.max(Number(consumed) || 0, 0);
  const remaining = Math.max(safeTarget - safeConsumed, 0);
  const over = Math.max(safeConsumed - safeTarget, 0);
  const pct = Math.min((safeConsumed / safeTarget) * 100, 100);

  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const handleSave = (e) => {
    e.preventDefault();
    const parsed = Number(draftTarget);
    if (parsed >= 800 && parsed <= 6000) {
      onTargetChange?.(parsed);
      setEditing(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Daily Calorie Progress</h3>
          <p className="card-subtitle">Today&apos;s intake vs. your configurable frontend target</p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => {
            setDraftTarget(String(safeTarget));
            setEditing((v) => !v);
          }}
        >
          <SlidersHorizontal size={14} />
          {editing ? 'Cancel' : 'Set Target'}
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          style={{
            display: 'flex',
            gap: 10,
            marginBottom: 18,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <input
            type="number"
            min="800"
            max="6000"
            step="50"
            className="form-input"
            style={{ maxWidth: 160 }}
            value={draftTarget}
            onChange={(e) => setDraftTarget(e.target.value)}
            aria-label="Daily calorie target"
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Save Target (kcal)
          </button>
        </form>
      )}

      <div className="calorie-ring-layout">
        <div className="calorie-ring-wrap">
          <svg width="190" height="190" viewBox="0 0 190 190">
            <circle
              cx="95"
              cy="95"
              r={radius}
              fill="none"
              stroke="#fee2e2"
              strokeWidth="14"
            />
            <motion.circle
              cx="95"
              cy="95"
              r={radius}
              fill="none"
              stroke={over > 0 ? '#c53030' : '#15803d'}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              transform="rotate(-90 95 95)"
            />
          </svg>
          <div className="calorie-ring-center">
            <strong>{roundNum(safeConsumed, 0)}</strong>
            <span>of {safeTarget} kcal</span>
          </div>
        </div>

        <div className="calorie-meta-list">
          <div className="calorie-meta-item">
            <span>Calories Consumed</span>
            <strong>{roundNum(safeConsumed, 0)} kcal</strong>
          </div>
          <div className="calorie-meta-item">
            <span>Daily Target (Frontend Goal)</span>
            <strong>{safeTarget} kcal</strong>
          </div>
          <div className="calorie-meta-item">
            <span>{over > 0 ? 'Over Target' : 'Remaining Calories'}</span>
            <strong style={{ color: over > 0 ? 'var(--color-warning)' : 'var(--color-primary)' }}>
              {roundNum(over > 0 ? over : remaining, 0)} kcal
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CalorieProgress;
