export interface PingSample {
  id: number;
  /** When the ping finished, in milliseconds since 1970. */
  measuredAt: number;
  milliseconds: number | null;
  underLoad: boolean;
}
