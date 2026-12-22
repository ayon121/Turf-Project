import { Role } from "../Modules/user/user.interface";

// What we send to Google in the OAuth "state" and get back unchanged on the callback:
// - role: which account type to create if this Google user is new (only USER or TURF_OWNER)
// - redirect: the frontend page to open after login
export interface IGoogleState {
    role: Role.USER | Role.TURF_OWNER,
    redirect: string,
}

// only paths on our own frontend (blocks "//evil.com" style redirects)
const safePath = (redirect: unknown): string =>
    typeof redirect === "string" && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : ""

export const createGoogleState = (role: unknown, redirect: unknown): string => {
    const state: IGoogleState = {
        // nobody can become ADMIN through Google, anything else falls back to USER
        role: role === Role.TURF_OWNER ? Role.TURF_OWNER : Role.USER,
        redirect: safePath(redirect),
    }
    return JSON.stringify(state)
}

// The state comes back in the URL, so never trust it: check every field again
export const parseGoogleState = (state: unknown): IGoogleState => {
    try {
        const parsed = JSON.parse(String(state))
        return {
            role: parsed.role === Role.TURF_OWNER ? Role.TURF_OWNER : Role.USER,
            redirect: safePath(parsed.redirect),
        }
    } catch {
        return { role: Role.USER, redirect: "" }
    }
}
