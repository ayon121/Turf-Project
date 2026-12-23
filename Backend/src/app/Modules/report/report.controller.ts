import { Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { ReportServices } from "./report.service";

// A PDF is a file, not JSON, so these two don't use sendResponse.
// "attachment" makes the browser download it with this file name.
const sendPdf = (res: Response, pdf: Buffer, fileName: string) => {
    res.setHeader("Content-Type", "application/pdf")
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`)
    res.send(pdf)
}

const downloadReceipt = catchAsync(async (req: Request, res: Response) => {
    const { userId, role } = req.user as JwtPayload
    const { pdf, fileName } = await ReportServices.getReceiptService(req.params.bookingId as string, userId, role)
    sendPdf(res, pdf, fileName)
})

const downloadMonthlyReport = catchAsync(async (req: Request, res: Response) => {
    const month = typeof req.query.month === "string" ? req.query.month : undefined
    const { pdf, fileName } = await ReportServices.getMonthlyReportService((req.user as JwtPayload).userId, month)
    sendPdf(res, pdf, fileName)
})

const getOwnerInsights = catchAsync(async (req: Request, res: Response) => {
    const insights = await ReportServices.getOwnerInsightsService((req.user as JwtPayload).userId)

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Insights retrieved successfully",
        data: insights,
    })
})

export const ReportControllers = {
    downloadReceipt,
    downloadMonthlyReport,
    getOwnerInsights,
}
