"use server";

import { redirect } from "next/navigation";
import { deleteCookie } from "./tokenHandlers";

// The tokens live in our own cookies, so logging out = deleting them
export const logoutUser = async () => {
  await deleteCookie("accesstoken");
  await deleteCookie("refreshtoken");
  redirect("/login");
};
