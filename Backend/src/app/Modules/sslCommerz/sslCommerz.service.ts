import { envVars } from "../../Config/env";
import AppError from "../../ErrorHelpers/AppError";
import { ISSLCommerz, ISSLValidation } from "./sslCommerz.interface";

// SSLCommerz sends the player back to these backend routes after the payment page.
// The transactionId is in the URL too, so we know which payment it is.
const callbackUrl = (path: string, transactionId: string) =>
    `${envVars.BACKEND_URL}/api/v1/payment/${path}?transactionId=${transactionId}`

// Step 1: ask SSLCommerz for a payment page. Returns the GatewayPageURL the player is sent to.
const sslPaymentInit = async (payload: ISSLCommerz): Promise<string> => {
    const data = {
        store_id: envVars.SSL_STORE_ID,
        store_passwd: envVars.SSL_STORE_PASS,
        total_amount: String(payload.amount),
        currency: "BDT",
        tran_id: payload.transactionId,
        success_url: callbackUrl("success", payload.transactionId),
        fail_url: callbackUrl("fail", payload.transactionId),
        cancel_url: callbackUrl("cancel", payload.transactionId),
        ipn_url: envVars.SSL_IPN_URL,
        shipping_method: "NO",
        product_name: payload.productName,
        product_category: "Turf booking",
        product_profile: "non-physical-goods",
        cus_name: payload.name,
        cus_email: payload.email,
        cus_add1: payload.address,
        cus_city: "Dhaka",
        cus_country: "Bangladesh",
        cus_phone: payload.phoneNumber,
    }

    // SSLCommerz wants a normal HTML form body (x-www-form-urlencoded), not JSON
    const response = await fetch(envVars.SSL_PAYMENT_API, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(data),
    })
    const result = await response.json()

    if (result.status !== "SUCCESS" || !result.GatewayPageURL) {
        throw new AppError(502, `Could not start the payment: ${result.failedreason || "SSLCommerz error"}`)
    }
    return result.GatewayPageURL
}

// Step 2: ask SSLCommerz if a payment is real. The success page alone proves nothing,
// because anyone can send a fake POST to our success URL. Only this server-to-server answer counts.
const validatePayment = async (valId: string): Promise<ISSLValidation> => {
    const query = new URLSearchParams({
        val_id: valId,
        store_id: envVars.SSL_STORE_ID,
        store_passwd: envVars.SSL_STORE_PASS,
        format: "json",
    })

    const response = await fetch(`${envVars.SSL_VALIDATION_API}?${query.toString()}`)
    if (!response.ok) {
        throw new AppError(502, "Could not reach SSLCommerz to validate the payment")
    }
    return response.json()
}

export const SSLService = {
    sslPaymentInit,
    validatePayment,
}
