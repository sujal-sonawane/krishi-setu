import { useState, useEffect } from "react";

export type ConnectionStatus = "online" | "weak" | "offline";

export function useConnection() {
  const [status, setStatus] = useState<ConnectionStatus>("online");

  useEffect(() => {
    const updateStatus = () => {
      if (!navigator.onLine) {
        setStatus("offline");
        return;
      }

      // Check for weak connection via Network Information API if available
      const conn = (navigator as any).connection;
      if (conn && conn.effectiveType) {
        if (conn.effectiveType === "2g" || conn.effectiveType === "slow-2g") {
          setStatus("weak");
          return;
        }
      }

      setStatus("online");
    };

    // Initial check
    updateStatus();

    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);

    const conn = (navigator as any).connection;
    if (conn) {
      conn.addEventListener("change", updateStatus);
    }

    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
      if (conn) {
        conn.removeEventListener("change", updateStatus);
      }
    };
  }, []);

  return status;
}
