// server-only: these helpers run only on the Next.js server. Without "use server" they are NOT
// exposed as actions, so browser code can never call getCookie() and read the httpOnly token.
import "server-only";

import { getUserFromToken } from "./tokenHandlers";

// Fast check of who is logged in (no backend call): { userId, email, role } or null.
// Used by the navbar and the role layouts.
export const getUserInfo = async () => getUserFromToken();
