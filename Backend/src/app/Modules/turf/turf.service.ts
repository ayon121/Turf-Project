import { QueryFilter } from "mongoose";
import AppError from "../../ErrorHelpers/AppError";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { Role } from "../user/user.interface";
import { ITurf, SportType } from "./turf.interface";
import { Turf } from "./turf.model";

// only these sort values are allowed from the URL
const allowedSorts = ["-createdAt", "pricePerHour", "-pricePerHour", "name"]

const createTurfService = async (ownerId: string, payload: Partial<ITurf>) => {
    // the owner always comes from the token, never from the request body
    return Turf.create({ ...payload, owner: ownerId })
}

// Public list: /turf?searchTerm=mirpur&sportType=FOOTBALL&minPrice=500&maxPrice=2000&sort=pricePerHour&page=1&limit=9
// We pick the allowed params one by one, so nobody can filter on other fields (e.g. ?isDeleted=true).
const getAllTurfsService = async (query: Record<string, string>) => {
    const conditions: QueryFilter<ITurf> = { isDeleted: false }

    if (Object.values(SportType).includes(query.sportType as SportType)) {
        conditions.sportType = query.sportType as SportType
    }

    const minPrice = Number(query.minPrice)
    const maxPrice = Number(query.maxPrice)
    if (minPrice > 0 || maxPrice > 0) {
        conditions.pricePerHour = {
            ...(minPrice > 0 && { $gte: minPrice }),
            ...(maxPrice > 0 && { $lte: maxPrice }),
        }
    }

    const sort = allowedSorts.includes(query.sort) ? query.sort : "-createdAt"

    const queryBuilder = new QueryBuilder(Turf.find(), { ...query, sort })
        .where(conditions)
        .search(["name", "location", "address"])
        .sort()
        .paginate()

    const [data, meta] = await Promise.all([
        queryBuilder.build().populate("owner", "name"),
        queryBuilder.getMeta(),
    ])

    return { data, meta }
}

const getTurfByIdService = async (id: string) => {
    const turf = await Turf.findOne({ _id: id, isDeleted: false }).populate("owner", "name phone")

    if (!turf) {
        throw new AppError(404, "Turf not found")
    }
    return turf
}

// "My turfs" for the owner dashboard
const getMyTurfsService = async (ownerId: string) => {
    return Turf.find({ owner: ownerId, isDeleted: false }).sort("-createdAt")
}

// Loads a turf and makes sure the logged-in owner really owns it.
// This is the server-side ownership check: hiding buttons on the frontend is not enough.
const findOwnedTurf = async (id: string, ownerId: string) => {
    const turf = await Turf.findOne({ _id: id, isDeleted: false })

    if (!turf) {
        throw new AppError(404, "Turf not found")
    }
    if (turf.owner.toString() !== ownerId) {
        throw new AppError(403, "You can only manage your own turfs")
    }
    return turf
}

const updateTurfService = async (id: string, ownerId: string, payload: Partial<ITurf>) => {
    const turf = await findOwnedTurf(id, ownerId)

    // one hour may be new and the other saved, so compare the final values
    const openingHour = payload.openingHour ?? turf.openingHour
    const closingHour = payload.closingHour ?? turf.closingHour
    if (openingHour >= closingHour) {
        throw new AppError(400, "Closing hour must be after opening hour")
    }

    turf.set(payload)
    await turf.save()
    return turf
}

// Soft delete: the turf disappears from lists, but old bookings keep their turf reference.
// The owner can delete their own turf; an admin can remove any turf.
const deleteTurfService = async (id: string, user: { userId: string, role: Role }) => {
    const turf = user.role === Role.ADMIN
        ? await Turf.findOne({ _id: id, isDeleted: false })
        : await findOwnedTurf(id, user.userId)

    if (!turf) {
        throw new AppError(404, "Turf not found")
    }

    turf.isDeleted = true
    await turf.save()
    return null
}

const getMyTurfStatsService = async (ownerId: string) => {
    const total = await Turf.countDocuments({ owner: ownerId, isDeleted: false })
    return { total }
}

export const TurfServices = {
    createTurfService,
    getAllTurfsService,
    getTurfByIdService,
    getMyTurfsService,
    updateTurfService,
    deleteTurfService,
    getMyTurfStatsService,
}
