import api from "./api";

/**
 * LOGIN API
 * Backend expects:
 * POST /login
 * Body: { email, password }
 */
export const loginUser = async (credentials) => {
  return await api.post("/auth/login", credentials);
};

/**
 * CHANGE PASSWORD (First Login)
 * Backend expects:
 * POST /change-password
 * Body: { newPassword }
 * JWT should be sent in Authorization header
 */
export const changePassword = async (data) => {
  return await api.put("/auth/change-password", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};7