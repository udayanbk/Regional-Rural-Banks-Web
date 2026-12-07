const APP_BASE_PATH = process.env.NEXT_PUBLIC_APP_BASE_PATH || "/rrb";

export const appUrl = (path: string) =>
  `${APP_BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;