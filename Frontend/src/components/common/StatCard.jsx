import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import PixelCard from '../reactbits/PixelCard';

export function AnimatedNumber({ value = 0, decimals = 0, suffix = '' }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frameId;
    const duration = 600;
    const start = performance.now();
    const initial = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(initial + (target - initial) * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  const formatted =
    decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString();

  return (
    <>
      {formatted}
      {suffix}
    </>
  );
}

export function StatCard({
  label,
  value,
  unit = '',
  subtitle,
  icon: Icon,
  decimals = 0,
  delay = 0,
}) {
  const { isDark } = useTheme();
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      style={{ height: '100%' }}
    >
      <PixelCard
        colors={['#FEE2E2', '#DC2626', '#15803D']}
        glowColor="#C53030"
        shape="square"
        origin="center"
        gap={5}
        pixelSize={2}
        speed={35}
        revealDuration={600}
        spotlight={0.5}
        glow={0.5}
        opacity={0.35}
        fade={0.7}
        trigger="hover"
        radius={20}
        clickPulse
        intro
        introDelay={delay * 1000}
        theme={isDark ? 'dark' : 'light'}
        className="stat-pixel-card"
      >
        <div className="stat-card-inner">
          <div className="stat-card-top">
            <span className="stat-label">{label}</span>
            {Icon && (
              <div className="stat-icon">
                <Icon size={20} />
              </div>
            )}
          </div>
          <div className="stat-value">
            <AnimatedNumber value={value} decimals={decimals} suffix={unit ? ` ${unit}` : ''} />
          </div>
          {subtitle && <div className="stat-sub">{subtitle}</div>}
        </div>
      </PixelCard>
    </motion.div>
  );
}

export default StatCard;
