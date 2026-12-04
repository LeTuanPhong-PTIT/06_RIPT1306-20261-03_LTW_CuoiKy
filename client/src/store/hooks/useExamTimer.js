import { useEffect, useRef, useState } from 'react';

export const useExamTimer = (startedAt, durationMinutes, onExpire, isActive) => {
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const computeRemaining = () => {
    if (!startedAt || !durationMinutes) return 0;
    const endTime = new Date(startedAt).getTime() + durationMinutes * 60 * 1000;
    return Math.max(0, Math.floor((endTime - Date.now()) / 1000));
  };

  const [secondsLeft, setSecondsLeft] = useState(computeRemaining);

  useEffect(() => {
    if (!isActive) return undefined;
    setSecondsLeft(computeRemaining());

    const intervalId = setInterval(() => {
      const remaining = computeRemaining();
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(intervalId);
        onExpireRef.current?.();
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [startedAt, durationMinutes, isActive]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  return { secondsLeft, formatted: `${mins}:${secs}` };
};
