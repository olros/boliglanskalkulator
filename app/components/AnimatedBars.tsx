import React, { useEffect, useState } from 'react';

const AnimatedBars = () => {
  const [numberOfBars, setNumberOfBars] = useState(0);

  useEffect(() => {
    const calculateBars = () => {
      // Bar width (2rem = 32px) + gap (1rem = 16px) = 48px per bar
      const barWidth = 32;
      const gapWidth = 16;
      const totalWidth = window.innerWidth;
      // Calculate how many bars can fit, accounting for the side margins (2rem = 32px on each side)
      const availableWidth = totalWidth - 64; // 32px margin on each side
      const bars = Math.floor(availableWidth / (barWidth + gapWidth));
      setNumberOfBars(bars);
    };

    calculateBars();
    window.addEventListener('resize', calculateBars);
    return () => window.removeEventListener('resize', calculateBars);
  }, []);

  // Generate bars with random timing variations
  const bars = Array.from({ length: numberOfBars }, () => ({
    duration: 3 + Math.random() * 4.5, // Random duration between 3-7.5s (50% slower)
    delay: Math.random() * 2, // Random delay between 0-2s
  }));

  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute bottom-0 left-8 right-8 flex justify-between gap-4">
        {bars.map((bar, index) => (
          <div
            key={`bar-${index}`}
            className="w-8 bg-white/40 backdrop-blur-md"
            style={{
              height: '20vh',
              borderTopLeftRadius: '16px',
              borderTopRightRadius: '16px',
              animation: `expandUp ${bar.duration}s ease-in-out infinite`,
              animationDelay: `${bar.delay}s`,
              transformOrigin: 'bottom',
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default AnimatedBars; 