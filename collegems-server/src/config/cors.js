const LOCAL_FRONTEND_ORIGIN = "http://localhost:5173";
const PRODUCTION_FRONTEND_ORIGIN = "https://collegems-zeta.vercel.app";

const normalizeOrigin = (value) => {
  try {
    return new URL(value).origin;
  } catch {
    return value;
  }
};

const isLocalOrigin = (origin) => {
  try {
    const hostname = new URL(origin).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

export const getAllowedOrigins = () => {
  const isDevelopment = ["development", "test"].includes(process.env.NODE_ENV);
  const configuredOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map(normalizeOrigin);
  const defaultOrigins = [
    PRODUCTION_FRONTEND_ORIGIN,
    ...(isDevelopment ? [LOCAL_FRONTEND_ORIGIN] : []),
  ];

  return [...new Set([...defaultOrigins, ...configuredOrigins])].filter(
    (origin) => isDevelopment || !isLocalOrigin(origin),
  );
};

export const isAllowedOrigin = (origin) =>
  !origin || getAllowedOrigins().includes(origin);
