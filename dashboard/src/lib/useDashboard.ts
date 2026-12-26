import { useCallback, useEffect, useState } from "react";
import type { DashboardState, RequestStatus } from "./types";

const EMPTY: DashboardState = {
  now: 0,
  authorized: false,
  readings: [],
  requests: [],
};

function dashboardKey() {
  const fromUrl = new URLSearchParams(window.location.search).get("key");
  try {
    if (fromUrl) localStorage.setItem("dashboard-key", fromUrl);
    return fromUrl ?? localStorage.getItem("dashboard-key") ?? "";
  } catch {
    return fromUrl ?? "";
  }
}

export function useDashboard() {
  const [state, setState] = useState(EMPTY);
  const [connected, setConnected] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/state", {
        headers: { Authorization: `Bearer ${dashboardKey()}` },
        cache: "no-store",
      });
      if (!res.ok) throw new Error();
      setState(await res.json());
      setConnected(true);
    } catch {
      setConnected(false);
    }
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const poll = async () => {
      await load();
      if (!stopped) timer = setTimeout(poll, 3000);
    };
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [load]);

  const updateRequest = async (id: number, status: RequestStatus) => {
    await fetch("/api/requests", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${dashboardKey()}`,
      },
      body: JSON.stringify({ id, status }),
    });
    await load();
  };

  return { ...state, connected, updateRequest };
}
