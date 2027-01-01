import { useEffect, useState } from "react";
import { getPortfolio } from "@/lib/portfolio.functions";
import type { Portfolio } from "@/lib/portfolio-types";

/** The first paint is instant. Live edits load after publish checks have finished. */
export function useLivePortfolio(initial: Portfolio): Portfolio {
  const [data, setData] = useState(initial);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      getPortfolio()
        .then(setData)
        .catch(() => undefined);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, []);
  return data;
}
