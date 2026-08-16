"use client";

import { useEffect } from "react";
import type { Phase0Api } from "@/lib/phase0";

const HARNESS_PARAM = "e2e-harness";

export function Phase0Boot() {
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has(HARNESS_PARAM)) {
      return;
    }

    let cancelled = false;
    let api: Phase0Api | undefined;

    void import("@/lib/phase0").then(({ createPhase0Api }) => {
      if (cancelled) {
        return;
      }
      api = createPhase0Api();
      window.__FILEFLIP_PHASE0__ = api;
      void api.preloadWorker().catch(() => {
        // Tests can still use the main-thread convert path.
      });
    });

    return () => {
      cancelled = true;
      api?.revokeAll();
      api?.terminateWorker();
      delete window.__FILEFLIP_PHASE0__;
    };
  }, []);
  return null;
}
