import apiClient from "./apiClient";

export async function signUp({ role, userName, email, password, contactNo }) {
  const response = await apiClient.post("/auth/signup", {
    role,
    userName,
    email,
    password,
    contactNo,
  });
  return response.data;
}

export async function logIn({ role, email, password }) {
  const response = await apiClient.post("/auth/login", {
    role,
    email,
    password,
  });
  return response.data;
}

export async function sendOtp(email, userName) {
  const response = await apiClient.post("/auth/send-otp", { email, userName });
  return response.data;
}

export async function verifyOtp(email, otp) {
  const response = await apiClient.post("/auth/verify-otp", { email, otp });
  return response.data;
}

export async function checkSession() {
  try {
    const response = await apiClient.get("/auth/check-session");
    return response.data;
  } catch (err) {
    return { authenticated: false, isVerified: false };
  }
}

export async function logoutUser() {
  try {
    await apiClient.post("/auth/logout");
  } catch (err) {
    console.warn("Logout error:", err.message);
  }

  // Clear all auth and session keys in localStorage & sessionStorage
  localStorage.removeItem("gruhinezz_token");
  localStorage.removeItem("gruhinezz_user");
  localStorage.removeItem("gruhinezz_session");
  try {
    sessionStorage.clear();
  } catch (e) {}

  // Clear all accessible browser cookies
  try {
    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      if (name) {
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;`;
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname};`;
      }
    }
  } catch (e) {
    console.warn("Error clearing document cookies:", e);
  }

  // Notify any in-app listeners of auth state change
  window.dispatchEvent(new Event("gruhinezz_auth_change"));

  // Automatically and directly redirect to /login
  window.location.replace("/login");
}
