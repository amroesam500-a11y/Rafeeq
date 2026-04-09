import * as Network from "expo-network";
import { useEffect, useState } from "react";

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const state = await Network.getNetworkStateAsync();
        if (!cancelled) {
          setIsOnline(state.isConnected === true && state.isInternetReachable !== false);
        }
      } catch {
        if (!cancelled) setIsOnline(false);
      }
    }

    check();
    const interval = setInterval(check, 8000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return isOnline;
}
