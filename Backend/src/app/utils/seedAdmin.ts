/* eslint-disable no-console */
import { envVars } from "../Config/env"
import { IAuthProvider, IUser, Role } from "../Modules/user/user.interface";
import { User } from "../Modules/user/user.model"
import bcrypt from "bcryptjs";

// Creates the first admin from env variables, so a fresh database always has one admin
export const seedAdmin = async () => {
    try {
        const isAdminExist = await User.findOne({ email: envVars.ADMIN_EMAIL })

        if (isAdminExist) {
            console.log("Admin Exists");
            return
        }
        console.log("Creating Admin ........");

        const hashPassword = await bcrypt.hash(envVars.ADMIN_PASS, Number(envVars.BCRYPT_SALT))

        const authProvider: IAuthProvider = {
            provider: "credentials",
            providerid: envVars.ADMIN_EMAIL,
        }

        const payload: IUser = {
            name: "Admin",
            email: envVars.ADMIN_EMAIL,
            role: Role.ADMIN,
            password: hashPassword,
            isVerified: true,
            auths: [authProvider]
        }

        await User.create(payload)
        console.log("Admin Created");
    } catch (err) {
        console.log(err);
    }
}
