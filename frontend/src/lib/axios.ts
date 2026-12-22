import axios from "axios";

// One shared axios instance for every API call.
// withCredentials: true makes the browser send the httpOnly JWT cookies to the backend.
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});
