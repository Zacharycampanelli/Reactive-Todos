const API_URL = import.meta.env.VITE_API_URL;

const isTokenValid = (token: string | null): boolean => {
  if (!token || token === "null") return false;

  try {
    // Decode token to check expiration (without verification for client-side)

    const payload = JSON.parse(atob(token.split(".")[1]));
    const currentTime = Math.floor(Date.now() / 1000);

    return payload.exp > currentTime;
  } catch (error) {
    console.error("Token validation error:", error);
    return false;
  }
};

// Clear expired tokens from localStorage
export const clearExpiredTokens = () => {
  const token = localStorage.getItem("token");
  if (!isTokenValid(token)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    console.warn("🚨 Invalid or expired token found, clearing...");
  }
};

export const handleLogin = async (
  email: string,
  password: string,
  setMessage: (message: string) => void,
  login: (user: any, token: string) => void,
) => {
  try {
    const response = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (data.tokenExpired) {
        clearExpiredTokens();
        setMessage("Token expired, please log in again.");
      } else {
        setMessage(data.message || "Login failed");
      }
      throw new Error(data.message);
    }

    login(data.user, data.token);
    setMessage("Login successful!");
    return data.user;
  } catch (error) {
    if (error instanceof Error) {
      setMessage(error.message);
    } else {
      setMessage("An unknown error occurred.");
    }
  }
};

export const handleRegister = async (
  name: string,
  email: string,
  password: string,
  setMessage: (message: string) => void,
  login: (user: any, token: string) => void,
) => {
  try {
    const response = await fetch(`${API_URL}/users/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message || "Failed to register");

    login(data.user, data.token);
    setMessage(data.message);
    window.location.href = "/";
  } catch (error) {
    setMessage("Something went wrong. Try again.");
  }
};

export const fetchUserData = async () => {
  const token = localStorage.getItem("token");

  if (!isTokenValid(token)) {
    console.error("🚨 Invalid or expired token found, clearing...");
    clearExpiredTokens();
    return null;
  }

  try {
    const response = await fetch(`${API_URL}/users/user`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      const data = await response.json();
      if (data.tokenExpired) {
        console.warn("🚨 Token expired, clearing...");
        clearExpiredTokens();
        window.location.href = "/";
      }

      return null;
    }

    if (!response.ok) throw new Error("Failed to fetch user data");

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Error fetching user data:", error);
    return null;
  }
};
