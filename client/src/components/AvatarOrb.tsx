import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface AvatarOrbProps {
  growthLevel: number;
  className?: string;
  onLeafPop?: () => void;
}

export function AvatarOrb({ growthLevel, className = "", onLeafPop }: AvatarOrbProps) {
  const [showParticle, setShowParticle] = useState(false);
  const [prevGrowth, setPrevGrowth] = useState(growthLevel);

  useEffect(() => {
    if (growthLevel > prevGrowth) {
      setShowParticle(true);
      onLeafPop?.();
      setTimeout(() => setShowParticle(false), 1500);
    }
    setPrevGrowth(growthLevel);
  }, [growthLevel, prevGrowth, onLeafPop]);

  const leafCount = Math.floor((growthLevel / 100) * 12);
  const treeScale = 0.5 + (growthLevel / 100) * 0.5;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <motion.div
        className="relative w-64 h-64"
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full"
          style={{ filter: "drop-shadow(0 4px 12px rgba(31, 135, 117, 0.2))" }}
        >
          <defs>
            <radialGradient id="orbGradient" cx="50%" cy="50%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
              <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="0.1" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.05" />
            </radialGradient>
          </defs>

          <circle
            cx="100"
            cy="100"
            r="85"
            fill="url(#orbGradient)"
            stroke="hsl(var(--primary))"
            strokeWidth="2"
            strokeDasharray="6,4"
            opacity="0.4"
          />

          <circle
            cx="100"
            cy="100"
            r="70"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="1.5"
            opacity="0.3"
          />

          <g transform={`translate(100, 120) scale(${treeScale})`}>
            <path
              d="M0,-40 Q-5,-30 -8,-20 Q-10,-10 -12,0 L-12,20 M0,-40 Q5,-30 8,-20 Q10,-10 12,0 L12,20"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {Array.from({ length: leafCount }).map((_, i) => {
              const angle = (i / leafCount) * Math.PI * 2;
              const radius = 20 + Math.random() * 15;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius - 20;

              return (
                <motion.circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="4"
                  fill="hsl(var(--primary))"
                  opacity="0.7"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.7 }}
                  transition={{
                    duration: 0.6,
                    delay: i * 0.05,
                    type: "spring",
                    stiffness: 200,
                  }}
                />
              );
            })}
          </g>
        </svg>

        {showParticle && (
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            initial={{ y: 0, scale: 1, opacity: 1 }}
            animate={{ y: -50, scale: 0, opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          >
            <div className="text-primary font-handwritten text-xl">+1</div>
          </motion.div>
        )}
      </motion.div>

      <div className="absolute -bottom-6 text-center">
        <div className="text-sm font-semibold text-muted-foreground">
          Level {growthLevel}
        </div>
      </div>
    </div>
  );
}
