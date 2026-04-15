// Production/Dev URI
const PRODUCT_URI = "https://api.cling.app";
const LOCAL_URI = "http://localhost:3000";

// Determine Environment
export const BASE_URL = __DEV__ ? LOCAL_URI : PRODUCT_URI;

export const REQUEST_TIMEOUT_MS = 5000;

/**
 * API Path Prefix Configuration
 */
export const API_PREFIX = "/api/v1";
