import { useEffect } from 'react';

export const useTabVisibility = (onLeaveTab, isActive) => {
  useEffect(() => {
    if (!isActive) return undefined;

    const handleVisibilityChange = () => {
      if (document.hidden) onLeaveTab();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [onLeaveTab, isActive]);
};
