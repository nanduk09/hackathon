import axiosInstance from "./axiosInstance";

export async function login(username, password) {
  const { data } = await axiosInstance.post("/auth/login", {
    username,
    password,
  });
  return {
    access_token: data.access_token,
    officer: data.officer,
  };
}

export async function getMe() {
  const { data } = await axiosInstance.get("/auth/me");
  return data;
}
