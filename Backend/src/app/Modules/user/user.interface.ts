import { Types } from "mongoose"

// 3 roles of the app: a player books turfs, an owner lists turfs, an admin manages everything
export enum Role {
    USER = "USER",
    TURF_OWNER = "TURF_OWNER",
    ADMIN = "ADMIN",
}


export interface IAuthProvider {
    provider : "google" | "credentials",
    providerid : string,
}

export enum IsActive {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    BLOCKED = "BLOCKED"
}
export interface IUser {
    _id ?: Types.ObjectId
    name : string,
    email : string ,
    password ?: string,
    phone ?: string ,
    picture ?: string,
    address ?: string ,
    isDelete ?: boolean,
    isActive ?: IsActive,
    isVerified ?: boolean,

    auths : IAuthProvider[],
    role : Role,
}
