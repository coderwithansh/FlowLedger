
export const APP_CONFIG = {
  name: "FlowLedger",
  apiUrl:
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5001/api/v1",
};

export const API_ENDPOINTS = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    me: "/auth/me",
  },
};

