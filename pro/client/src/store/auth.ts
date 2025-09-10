import { create } from "zustand";
import { api } from "../lib/api";

type User = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "student";
};

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    name: string,
    email: string,
    password: string,
    role?: "admin" | "student"
  ) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("token"),
  loading: false,
  async login(email, password) {
    set({ loading: true });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      set({ user: data.user, token: data.token });
    } finally {
      set({ loading: false });
    }
  },
  async signup(name, email, password, role = "student") {
    set({ loading: true });
    try {
      const { data } = await api.post("/auth/signup", {
        name,
        email,
        password,
        role,
      });
      localStorage.setItem("token", data.token);
      set({ user: data.user, token: data.token });
    } finally {
      set({ loading: false });
    }
  },
  logout() {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },
  async fetchMe() {
    const token = localStorage.getItem("token");
    if (!token) return;
    const { data } = await api.get("/auth/me");
    set({ user: data.user, token });
  },
}));
