import axios from "axios";
import { getToken } from "../utils/auth";

const createClient = (baseURL: string) => {
  const client = axios.create({ baseURL });

  client.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  return client;
};

const authBase = import.meta.env.VITE_AUTH_URL || "http://localhost:3001";
const bookBase = import.meta.env.VITE_BOOK_URL || "http://localhost:3002";
const borrowBase = import.meta.env.VITE_BORROW_URL || "http://localhost:3003";

export const authClient = createClient(authBase);
export const bookClient = createClient(bookBase);
export const borrowClient = createClient(borrowBase);
