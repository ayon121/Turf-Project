// Same values as the backend Role enum (Backend/src/app/Modules/user/user.interface.ts)
export type Role = "USER" | "TURF_OWNER" | "ADMIN";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  address?: string;
  picture?: string;
  isActive: "ACTIVE" | "INACTIVE" | "BLOCKED";
  isVerified: boolean;
  createdAt: string;
  auths: { provider: "google" | "credentials"; providerid: string }[];
  hasPassword: boolean; // only from GET /user/me: true -> "Change password", false -> "Set password"
}

// What is inside our JWT (Backend/src/app/utils/usertoken.ts -> CreateUserToken)
export interface ITokenUser {
  userId: string;
  email: string;
  role: Role;
}

// Shape of every successful backend response (sendResponse)
export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
  meta?: { page: number; limit: number; total: number; totalPage: number };
}

// What every form server action returns to useActionState
export interface ActionState {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>; // typed values sent back, so the form is not emptied on error
  needsRelogin?: boolean; // set password: the backend wants a fresh Google login first
}
