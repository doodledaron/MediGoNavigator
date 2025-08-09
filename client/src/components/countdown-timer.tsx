import { useState, useEffect } from "react";

interface CountdownTimerProps {
  initialMinutes: number;
  initialSeconds?: number;
  onComplete?: () => void;
  className?: string;
}

export default function CountdownTimer({ 
  initialMinutes, 
  initialSeconds = 0, 
  onComplete, 
  className 
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({
    minutes: initialMinutes,
    seconds: initialSeconds
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds === 0) {
          if (prev.minutes === 0) {
            // Timer completed
            clearInterval(timer);
            onComplete?.();
            return { minutes: 0, seconds: 0 };
          }
          return {
            minutes: prev.minutes - 1,
            seconds: 59
          };
        } else {
          return {
            minutes: prev.minutes,
            seconds: prev.seconds - 1
          };
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onComplete]);

  const formatTime = (minutes: number, seconds: number) => {
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={className}>
      <div className="text-3xl font-bold text-medigo-blue-600" data-testid="countdown-display">
        {formatTime(timeLeft.minutes, timeLeft.seconds)}
      </div>
    </div>
  );
}
