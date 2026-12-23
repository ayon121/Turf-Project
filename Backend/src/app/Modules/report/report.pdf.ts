import PDFDocument from "pdfkit";
import { IMonthlyReportData, IReceiptData } from "./report.interface";

// pdfkit's built-in Helvetica has no "৳" sign, so the PDFs write "BDT 1,200"
const money = (amount: number) => `BDT ${amount.toLocaleString("en-US")}`

// 6 -> "6:00 AM", 13 -> "1:00 PM", 24 -> "12:00 AM"
const hourLabel = (hour: number) => {
    const suffix = hour < 12 || hour === 24 ? "AM" : "PM"
    const twelveHour = hour % 12 === 0 ? 12 : hour % 12
    return `${twelveHour}:00 ${suffix}`
}

// "2026-12-24" -> "24 Dec 2026"
const dateLabel = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

const BRAND = "#057744"
const GRAY = "#6b7280"

// pdfkit writes the PDF as a stream of chunks. We collect them into one Buffer,
// so the controller can send it with the right headers in one go.
const toBuffer = (doc: PDFKit.PDFDocument): Promise<Buffer> =>
    new Promise((resolve, reject) => {
        const chunks: Buffer[] = []
        doc.on("data", (chunk: Buffer) => chunks.push(chunk))
        doc.on("end", () => resolve(Buffer.concat(chunks)))
        doc.on("error", reject)
        doc.end()
    })

// green band with the name at the top of every PDF
const drawHeader = (doc: PDFKit.PDFDocument, title: string, subtitle: string) => {
    doc.rect(0, 0, doc.page.width, 90).fill(BRAND)
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(22).text("TurfBook", 50, 28)
    doc.font("Helvetica").fontSize(10).text("Turf & court booking", 50, 56)
    doc.font("Helvetica-Bold").fontSize(14).text(title, 50, 30, { align: "right" })
    doc.font("Helvetica").fontSize(10).text(subtitle, 50, 52, { align: "right" })
    doc.fillColor("#111827")
    doc.y = 120
}

// "Label ........ value" line
const drawRow = (doc: PDFKit.PDFDocument, label: string, value: string) => {
    const y = doc.y
    doc.font("Helvetica").fontSize(10).fillColor(GRAY).text(label, 50, y, { width: 160 })
    doc.font("Helvetica-Bold").fillColor("#111827").text(value, 210, y, { width: 335 })
    doc.moveDown(0.6)
}

const drawSectionTitle = (doc: PDFKit.PDFDocument, title: string) => {
    doc.moveDown(0.5)
    doc.font("Helvetica-Bold").fontSize(12).fillColor(BRAND).text(title, 50)
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).strokeColor("#d1fae1").stroke()
    doc.moveDown(0.8)
}

const drawFooter = (doc: PDFKit.PDFDocument, text: string) => {
    // the footer sits inside the bottom margin; without this pdfkit would start a new page for it
    doc.page.margins.bottom = 0
    doc.font("Helvetica").fontSize(8).fillColor(GRAY).text(text, 50, doc.page.height - 60, { width: 495, align: "center" })
}

// Receipt for one paid booking
export const buildReceiptPdf = (data: IReceiptData) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 })
    drawHeader(doc, "Payment receipt", `Booking #${data.bookingId.slice(-8).toUpperCase()}`)

    // big PAID stamp with the amount
    const boxY = doc.y
    doc.roundedRect(50, boxY, 495, 60, 8).fill("#ecfdf3")
    doc.fillColor(BRAND).font("Helvetica-Bold").fontSize(20).text("PAID", 70, boxY + 20)
    doc.text(money(data.amount), 50, boxY + 20, { width: 475, align: "right" })
    doc.fillColor("#111827")
    doc.y = boxY + 80

    drawSectionTitle(doc, "Booking")
    drawRow(doc, "Turf", data.turfName)
    drawRow(doc, "Address", data.turfAddress)
    drawRow(doc, "Date", dateLabel(data.date))
    drawRow(doc, "Time", `${hourLabel(data.startHour)} - ${hourLabel(data.endHour)} (1 hour)`)
    drawRow(doc, "Turf owner", data.ownerPhone ? `${data.ownerName} (${data.ownerPhone})` : data.ownerName)

    drawSectionTitle(doc, "Player")
    drawRow(doc, "Name", data.playerName)
    drawRow(doc, "Email", data.playerEmail)
    if (data.playerPhone) drawRow(doc, "Phone", data.playerPhone)

    drawSectionTitle(doc, "Payment")
    drawRow(doc, "Amount", money(data.amount))
    drawRow(doc, "Transaction ID", data.transactionId)
    if (data.method) drawRow(doc, "Paid with", data.method)
    if (data.paidAt) drawRow(doc, "Paid at", data.paidAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }) + " (Dhaka)")
    drawRow(doc, "Booking ID", data.bookingId)

    drawFooter(doc, "Payment verified with SSLCommerz (sandbox). Show this receipt at the turf if asked.")
    return toBuffer(doc)
}

// Monthly bookings of one owner: summary + a table of every booking
export const buildMonthlyReportPdf = (data: IMonthlyReportData) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 })
    const monthName = new Date(`${data.month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
    drawHeader(doc, "Monthly bookings", monthName)

    drawSectionTitle(doc, "Summary")
    drawRow(doc, "Turf owner", data.ownerName)
    drawRow(doc, "Bookings", String(data.totalBookings))
    drawRow(doc, "Paid bookings", String(data.paidBookings))
    drawRow(doc, "Revenue (paid)", money(data.revenue))
    const statusText = Object.entries(data.countByStatus)
        .filter(([, count]) => count > 0)
        .map(([status, count]) => `${status.toLowerCase()}: ${count}`)
        .join(", ")
    drawRow(doc, "By status", statusText || "-")

    drawSectionTitle(doc, "All bookings")

    // simple table: fixed column x positions
    const columns = [
        { title: "Date", x: 50, width: 70 },
        { title: "Time", x: 120, width: 85 },
        { title: "Turf", x: 205, width: 120 },
        { title: "Player", x: 325, width: 90 },
        { title: "Status", x: 415, width: 65 },
        { title: "Amount", x: 480, width: 65 },
    ]
    const drawTableHeader = () => {
        const y = doc.y
        doc.font("Helvetica-Bold").fontSize(9).fillColor(GRAY)
        for (const column of columns) {
            doc.text(column.title, column.x, y, { width: column.width, align: column.title === "Amount" ? "right" : "left" })
        }
        doc.moveDown(0.8)
    }

    if (data.rows.length === 0) {
        doc.font("Helvetica").fontSize(10).fillColor(GRAY).text("No bookings in this month.", 50)
    } else {
        drawTableHeader()
        data.rows.forEach((row, index) => {
            // start a new page before the bottom margin, and repeat the header there
            if (doc.y > doc.page.height - 90) {
                doc.addPage()
                doc.y = 50
                drawTableHeader()
            }
            const y = doc.y
            if (index % 2 === 0) doc.rect(45, y - 3, 505, 16).fill("#f7f9f8")
            const status = row.paymentStatus === "PAID" ? `${row.status.toLowerCase()} (paid)` : row.status.toLowerCase()
            const cells = [
                dateLabel(row.date),
                `${hourLabel(row.startHour)}-${hourLabel(row.endHour)}`,
                row.turfName,
                row.playerName,
                status,
                money(row.amount),
            ]
            doc.font("Helvetica").fontSize(8).fillColor("#111827")
            columns.forEach((column, i) => {
                doc.text(cells[i], column.x, y, { width: column.width, align: i === 5 ? "right" : "left", lineBreak: false, ellipsis: true })
            })
            doc.y = y + 16
        })
    }

    drawFooter(doc, `Generated by TurfBook. Revenue counts paid bookings only. Dates are the playing dates (Bangladesh time).`)
    return toBuffer(doc)
}
