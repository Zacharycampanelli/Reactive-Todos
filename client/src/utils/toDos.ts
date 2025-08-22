import { Todo } from "../../src/types";

const API_URL = import.meta.env.VITE_API_URL;

// Token validation helper
const handleTokenError = (response: Response) => {
  if (response.status === 401) {
    console.warn("🚨 Token expired or invalid");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
    return true;
  }
  return false;
};

export const initialToDos = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!token || token === "null") {
      console.warn("🚨 No valid token found");
      return [];
    }

    const response = await fetch(`${API_URL}/toDos/user`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (handleTokenError(response)) {
      return [];
    }

    const data = await response.json();

    if (!response.ok) throw new Error(data.message);
    return data.todos;
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error("An unknown error occurred");
    }
    return [];
  }
};

export const addToDoHandler = async (
  title: string,
  completed: boolean,
  userId: string,
): Promise<Todo | null> => {
  try {
    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      console.warn("🚨 No valid token found");
      return null;
    }

    const response = await fetch(`${API_URL}/toDos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, completed, userId }),
    });

    if (handleTokenError(response)) {
      return null;
    }

    if (!response.ok) {
      throw new Error((await response.json()).message || "Failed to add todo");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("🚨 Error adding todo:", error);
    return null;
  }
};

export const editToDoHandler = async (
  todoid: string,
  newText?: string,
  completed?: boolean,
) => {
  const updateBody = {
    todoid,
    newText,
    completed,
  };
  console.log(todoid);
  if (!todoid) {
    console.error("🚨 Missing todo ID");
    return;
  }
  try {
    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      console.warn("🚨 No valid token found");
      return null;
    }
    const response = await fetch(`${API_URL}/toDos/${todoid}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updateBody),
    });
    if (handleTokenError(response)) {
      return null;
    }

    if (!response.ok) {
      throw new Error(
        (await response.json()).message || "Failed to update todo",
      );
    }

    const updatedToDo = await response.json();
    return updatedToDo;
  } catch (error) {
    console.error("🚨 Error updating todo:", error);
  }
};

export const removeToDoHandler = async (todoid: string) => {
  try {
    const token = localStorage.getItem("token");
    if (!token || token === "null") {
      console.warn("🚨 No valid token found");
      return null;
    }

    const response = await fetch(`${API_URL}/toDos/${todoid}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (handleTokenError(response)) {
      return null;
    }

    if (!response.ok) {
      throw new Error(
        (await response.json()).message || "Failed to remove todo",
      );
    }
    return await response.json();
  } catch (error) {
    console.error("🚨 Error removing todo:", error);
  }
};
