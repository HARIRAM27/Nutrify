import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { roundNum } from '../../utils/nutrition';

const MACRO_COLORS = {
  Protein: '#15803d',
  Carbohydrates: '#c53030',
  Fats: '#ea580c',
};

export function MacroBreakdown({ protein = 0, carbs = 0, fats = 0 }) {
  const totalGrams = protein + carbs + fats;

  const chartData = [
    { name: 'Protein', value: roundNum(protein, 1) },
    { name: 'Carbohydrates', value: roundNum(carbs, 1) },
    { name: 'Fats', value: roundNum(fats, 1) },
  ];

  const hasData = totalGrams > 0;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Macronutrient Breakdown</h3>
          <p className="card-subtitle">Protein, carbohydrates &amp; fats distribution (grams)</p>
        </div>
      </div>

      {!hasData ? (
        <div style={{ padding: '32px 12px', textAlign: 'center', color: 'var(--color-muted)' }}>
          Log a meal today to visualize your macronutrient balance.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 16,
            alignItems: 'center',
          }}
        >
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={4}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={MACRO_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value} g`, 'Amount']}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2ebe4',
                    boxShadow: '0 8px 20px rgba(23,43,36,0.08)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {chartData.map((item) => {
              const pct = totalGrams > 0 ? Math.round((item.value / totalGrams) * 100) : 0;
              return (
                <div key={item.name}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.88rem',
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{item.name}</span>
                    <span style={{ color: 'var(--color-muted)' }}>
                      {item.value}g ({pct}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 999,
                      background: '#edf3ee',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: MACRO_COLORS[item.name],
                        transition: 'width 0.5s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default MacroBreakdown;
