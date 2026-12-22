/* eslint-disable no-console */
import { envVars } from "../Config/env"
import { IAuthProvider, IUser, Role } from "../Modules/user/user.interface";
import { User } from "../Modules/user/user.model"
import bcrypt from "bcryptjs";

// Creates one user if that email is not in the database yet.
// If the user already exists, nothing changes (a new password in .env is NOT applied to an existing user).
export const seedUser = async (name: string, email: string, password: string, role: Role) => {
    const isUserExist = await User.findOne({ email })

    if (isUserExist) {
        console.log(`${role} exists: ${email}`);
        return
    }

    const hashPassword = await bcrypt.hash(password, Number(envVars.BCRYPT_SALT))

    const authProvider: IAuthProvider = {
        provider: "credentials",
        providerid: email,
    }

    const payload: IUser = {
        name,
        email,
        role,
        password: hashPassword,
        isVerified: true,
        auths: [authProvider]
    }

    await User.create(payload)
    console.log(`${role} created: ${email}`);
}

// Runs on every server start, so a fresh database always has one login for each role.
// ADMIN can only be created here (register allows USER / TURF_OWNER only).
// The demo player and owner are the test logins the task brief asks for.
export const seedUsers = async () => {
    try {
        await seedUser("Admin", envVars.ADMIN_EMAIL, envVars.ADMIN_PASS, Role.ADMIN)
        await seedUser("Demo Player", envVars.DEMO_USER_EMAIL, envVars.DEMO_USER_PASS, Role.USER)
        await seedUser("Demo Turf Owner", envVars.DEMO_OWNER_EMAIL, envVars.DEMO_OWNER_PASS, Role.TURF_OWNER)
    } catch (err) {
        console.log(err);
    }
}
