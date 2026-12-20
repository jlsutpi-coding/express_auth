export type ApiResponse<T = null> =
  | {
      ok: true;
      msg: string;
      data?: T | null;
    }
  | {
      ok: false;
      msg: string;
      error?: unknown;
    };
