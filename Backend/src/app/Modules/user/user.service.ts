import { envVars } from "../../Config/env";
import AppError from "../../ErrorHelpers/AppError";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { IAuthProvider, IsActive, IUser, Role } from "./user.interface";
import { User } from "./user.model";
import bcrypt from "bcryptjs";

const createUserService = async (payload: Partial<IUser>) => {
    const { email, password, ...rest } = payload;

    const isUserExist = await User.findOne({ email })
    if (isUserExist) {
        throw new AppError(409, "User already exists")
    }

    const hashPassword = await bcrypt.hash(password as string, Number(envVars.BCRYPT_SALT))

    const authProvider: IAuthProvider = { provider: "credentials", providerid: email as string }
    const user = await User.create({
        ...rest,
        email,
        password: hashPassword,
        auths: [authProvider],
    })

    // never send the password hash back to the client
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _password, ...userWithoutPassword } = user.toObject()
    return userWithoutPassword
}

// Admin list: ?searchTerm=rahim&role=USER&sort=-createdAt&page=1&limit=10
const getAllUserService = async (query: Record<string, string>) => {
    const queryBuilder = new QueryBuilder(User.find(), query)
        .search(["name", "email"])
        .filter()
        .sort()
        .paginate()

    const [data, meta] = await Promise.all([
        queryBuilder.build(),
        queryBuilder.getMeta(),
    ])

    return { data, meta }
}

// A user updates only their own profile: the id comes from the token, never from the URL
const updateMyProfileService = async (userId: string, payload: Partial<IUser>) => {
    const user = await User.findByIdAndUpdate(userId, payload, { new: true, runValidators: true })

    if (!user) {
        throw new AppError(404, "User not found")
    }

    return user
}

const updateUserRoleService = async (targetUserId: string, role: Role, adminId: string) => {
    if (targetUserId === adminId) {
        throw new AppError(400, "You cannot change your own role")
    }

    const user = await User.findByIdAndUpdate(targetUserId, { role }, { new: true, runValidators: true })

    if (!user) {
        throw new AppError(404, "User not found")
    }

    return user
}

const updateUserStatusService = async (targetUserId: string, isActive: IsActive, adminId: string) => {
    if (targetUserId === adminId) {
        throw new AppError(400, "You cannot block yourself")
    }

    const user = await User.findByIdAndUpdate(targetUserId, { isActive }, { new: true, runValidators: true })

    if (!user) {
        throw new AppError(404, "User not found")
    }

    return user
}

// Admin overview numbers. countDocuments runs in MongoDB, so we never load all users into memory.
const getUserStatsService = async () => {
    const notDeleted = { isDelete: { $ne: true } }

    const [total, players, owners, admins, blocked] = await Promise.all([
        User.countDocuments(notDeleted),
        User.countDocuments({ ...notDeleted, role: Role.USER }),
        User.countDocuments({ ...notDeleted, role: Role.TURF_OWNER }),
        User.countDocuments({ ...notDeleted, role: Role.ADMIN }),
        User.countDocuments({ ...notDeleted, isActive: IsActive.BLOCKED }),
    ])

    return { total, players, owners, admins, blocked }
}

// hasPassword tells the profile page to show "Change password" or "Set password".
// We read the hash only to turn it into true/false, the hash itself is never sent.
const getMe = async (userId: string) => {
    const user = await User.findById(userId).select("+password")

    if (!user) {
        throw new AppError(404, "User not found")
    }

    const { password, ...rest } = user.toObject()
    return { ...rest, hasPassword: !!password }
};


export const UserServices = {
    createUserService,
    getAllUserService,
    updateMyProfileService,
    updateUserRoleService,
    updateUserStatusService,
    getUserStatsService,
    getMe
}

// route => controller => service => model => DB
