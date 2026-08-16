import type { Phase0Api } from "@/lib/phase0";

declare global {
  interface Window {
    __FILEFLIP_PHASE0__?: Phase0Api;
  }
}

export {};
