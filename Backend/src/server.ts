/* eslint-disable no-console */
import mongoose from "mongoose";
import { Server } from "http";
import app from "./app";
import { envVars } from "./app/Config/env";
import { seedUsers } from "./app/utils/seedUsers";
import { seedTurfs } from "./app/utils/seedTurfs";
import { startBookingCron } from "./app/Modules/booking/booking.cron";

let server: Server;

const startServer = async () => {
    try {
        await mongoose.connect(envVars.DB_URL)
        console.log("Connected to DB!!");

        // every hour: cancel approved bookings that were not paid in time
        startBookingCron()

        server = app.listen(envVars.PORT, () => {
            console.log(`Server is listening to port ${envVars.PORT}`);
        });
    } catch (error) {
        // No database = the app cannot work, so stop instead of running half-broken
        console.log("Failed to start server", error);
        process.exit(1)
    }
}

(async () => {
    await startServer()
    await seedUsers()
    await seedTurfs()
})()

// Close the server first so running requests can finish, then exit
const shutdown = (reason: string, exitCode: number) => {
    console.log(`${reason}... Server shutting down..`);

    if (server) {
        server.close(() => process.exit(exitCode));
    } else {
        process.exit(exitCode)
    }
}

process.on("SIGTERM", () => shutdown("SIGTERM signal received", 0))
process.on("SIGINT", () => shutdown("SIGINT signal received", 0))

process.on("unhandledRejection", (err) => {
    console.log("Unhandled Rejection detected", err);
    shutdown("Unhandled Rejection", 1)
})

process.on("uncaughtException", (err) => {
    console.log("Uncaught Exception detected", err);
    shutdown("Uncaught Exception", 1)
})
