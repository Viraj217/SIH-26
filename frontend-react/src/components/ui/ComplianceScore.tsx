import { cn, getScoreColor } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ComplianceScoreProps {
  score: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: { radius: 24, stroke: 4, text: 'text-lg', labelText: 'text-xs' },
  md: { radius: 36, stroke: 6, text: 'text-2xl', labelText: 'text-sm' },
  lg: { radius: 48, stroke: 8, text: 'text-4xl', labelText: 'text-sm' },
  xl: { radius: 64, stroke: 10, text: 'text-5xl', labelText: 'text-base' },
};

export default function ComplianceScore({
  score,
  label,
  size = 'lg',
  className,
}: ComplianceScoreProps) {
  const { radius, stroke, text, labelText } = sizeMap[size];
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const colorClass = getScoreColor(score);
  
  // Need raw colors for SVG stroke since we can't easily use Tailwind text classes for stroke
  // without relying on currentColor, which we do below.

  return (
    <div className={cn('flex flex-col items-center justify-center', className)}>
      <div className="relative flex items-center justify-center" style={{ width: radius * 2, height: radius * 2 }}>
        {/* Background Circle */}
        <svg
          height={radius * 2}
          width={radius * 2}
          className="absolute transform -rotate-90"
        >
          <circle
            stroke="currentColor"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="text-surface-elevated"
          />
        </svg>

        {/* Animated Progress Circle */}
        <svg
          height={radius * 2}
          width={radius * 2}
          className="absolute transform -rotate-90"
        >
          <motion.circle
            stroke="currentColor"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className={colorClass}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>

        {/* Score Text */}
        <div className={cn('absolute font-bold tabular-nums', colorClass, text)}>
          {score}%
        </div>
      </div>
      
      {label && (
        <div className={cn('mt-3 font-medium text-text-muted uppercase tracking-wider', labelText)}>
          {label}
        </div>
      )}
    </div>
  );
}
