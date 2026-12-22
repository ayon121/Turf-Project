/* eslint-disable no-console */
import { envVars } from "../Config/env"
import { SportType } from "../Modules/turf/turf.interface"
import { Turf } from "../Modules/turf/turf.model"
import { Role } from "../Modules/user/user.interface"
import { User } from "../Modules/user/user.model"
import { seedUser } from "./seedUsers"

// demo photos are hosted on imgbb (direct image links)
// Two more demo owners, so the public list shows turfs from different owners.
// They use the same password as the main demo owner (DEMO_OWNER_PASS).
const extraOwners = [
    { name: "Rahim Uddin", email: "rahim.owner@turfbook.com" },
    { name: "Karim Hasan", email: "karim.owner@turfbook.com" },
]

// ownerEmail links each turf to one of the demo owners
const demoTurfs = [
    {
        ownerEmail: envVars.DEMO_OWNER_EMAIL,
        name: "Green Field Arena",
        description: "Full size artificial grass football turf with floodlights, changing rooms and free parking.",
        location: "Mirpur, Dhaka",
        address: "Road 3, Section 10, Mirpur, Dhaka 1216",
        sportType: SportType.FOOTBALL,
        pricePerHour: 1500,
        openingHour: 6,
        closingHour: 23,
        images: ["https://i.ibb.co.com/DH7pvHSz/green-field-arena-1.jpg", "https://i.ibb.co.com/Lzq4fWGG/green-field-arena-2.jpg"],
    },
    {
        ownerEmail: envVars.DEMO_OWNER_EMAIL,
        name: "Dhanmondi Cricket Nets",
        description: "Three practice nets with bowling machine. Bats and pads can be rented at the counter.",
        location: "Dhanmondi, Dhaka",
        address: "House 12, Road 27, Dhanmondi, Dhaka 1209",
        sportType: SportType.CRICKET,
        pricePerHour: 1200,
        openingHour: 7,
        closingHour: 22,
        images: ["https://i.ibb.co.com/dw4q9BMm/dhanmondi-cricket-nets-1.jpg", "https://i.ibb.co.com/8L9nhXDB/dhanmondi-cricket-nets-2.jpg"],
    },
    {
        ownerEmail: envVars.DEMO_OWNER_EMAIL,
        name: "Shuttle Point Badminton",
        description: "Indoor wooden badminton court, air conditioned. Rackets available.",
        location: "Mohammadpur, Dhaka",
        address: "Ring Road, Shyamoli, Mohammadpur, Dhaka 1207",
        sportType: SportType.BADMINTON,
        pricePerHour: 600,
        openingHour: 6,
        closingHour: 23,
        images: ["https://i.ibb.co.com/HpNkXNT4/shuttle-point-badminton-1.jpg"],
    },
    {
        ownerEmail: extraOwners[0].email,
        name: "Kickoff Turf Uttara",
        description: "7-a-side rooftop football turf with night lights and a small cafe.",
        location: "Uttara, Dhaka",
        address: "Sector 7, Road 15, Uttara, Dhaka 1230",
        sportType: SportType.FOOTBALL,
        pricePerHour: 1800,
        openingHour: 6,
        closingHour: 24,
        images: ["https://i.ibb.co.com/dwBvQBS2/kickoff-turf-uttara-1.jpg", "https://i.ibb.co.com/S44rwtJ8/kickoff-turf-uttara-2.jpg"],
    },
    {
        ownerEmail: extraOwners[0].email,
        name: "Uttara Tennis Club",
        description: "Two hard courts with coaching on weekends.",
        location: "Uttara, Dhaka",
        address: "Sector 4, Road 9, Uttara, Dhaka 1230",
        sportType: SportType.TENNIS,
        pricePerHour: 1000,
        openingHour: 6,
        closingHour: 21,
        images: ["https://i.ibb.co.com/4yghSJS/uttara-tennis-club-1.jpg", "https://i.ibb.co.com/JhVCrdq/uttara-tennis-club-2.jpg"],
    },
    {
        ownerEmail: extraOwners[0].email,
        name: "Hoop Zone Basketball",
        description: "Outdoor full court with new rings and lights for evening games.",
        location: "Banani, Dhaka",
        address: "Road 11, Block E, Banani, Dhaka 1213",
        sportType: SportType.BASKETBALL,
        pricePerHour: 800,
        openingHour: 8,
        closingHour: 23,
        images: ["https://i.ibb.co.com/gbBqZDBJ/hoop-zone-basketball-1.jpg", "https://i.ibb.co.com/r2g6XvNb/hoop-zone-basketball-2.jpg"],
    },
    {
        ownerEmail: extraOwners[1].email,
        name: "Bashundhara Sports Arena",
        description: "Large football turf, open until midnight. Good for tournaments and corporate matches.",
        location: "Bashundhara, Dhaka",
        address: "Block C, Bashundhara R/A, Dhaka 1229",
        sportType: SportType.FOOTBALL,
        pricePerHour: 2200,
        openingHour: 6,
        closingHour: 24,
        images: ["https://i.ibb.co.com/TBxcGQKR/bashundhara-sports-arena-1.jpg", "https://i.ibb.co.com/hxP6nNMX/bashundhara-sports-arena-2.jpg"],
    },
    {
        ownerEmail: extraOwners[1].email,
        name: "Agrabad Box Cricket",
        description: "Covered box cricket arena with soft ball and tennis ball games.",
        location: "Agrabad, Chattogram",
        address: "CDA Avenue, Agrabad, Chattogram 4100",
        sportType: SportType.CRICKET,
        pricePerHour: 1000,
        openingHour: 9,
        closingHour: 23,
        images: ["https://i.ibb.co.com/kVBVvRvS/agrabad-box-cricket-1.jpg"],
    },
    {
        ownerEmail: extraOwners[1].email,
        name: "Night Kick Futsal",
        description: "5-a-side futsal court for evening and late night games.",
        location: "Gulshan, Dhaka",
        address: "Road 90, Gulshan 2, Dhaka 1212",
        sportType: SportType.FOOTBALL,
        pricePerHour: 2000,
        openingHour: 16,
        closingHour: 24,
        images: ["https://i.ibb.co.com/gMvssMTT/night-kick-futsal-1.jpg"],
    },
]

// Runs on every server start after seedUsers(). A turf is only created if that owner
// has no turf with the same name yet, so restarting the server never makes duplicates,
// and a demo turf the owner deleted is not brought back.
export const seedTurfs = async () => {
    try {
        for (const owner of extraOwners) {
            await seedUser(owner.name, owner.email, envVars.DEMO_OWNER_PASS, Role.TURF_OWNER)
        }

        for (const { ownerEmail, ...turf } of demoTurfs) {
            const owner = await User.findOne({ email: ownerEmail })
            if (!owner) {
                continue
            }

            const isTurfExist = await Turf.exists({ owner: owner._id, name: turf.name })
            if (isTurfExist) {
                continue
            }

            await Turf.create({ ...turf, owner: owner._id })
            console.log(`Demo turf created: ${turf.name}`);
        }
    } catch (err) {
        console.log(err);
    }
}
