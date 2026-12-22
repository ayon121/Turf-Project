// What we send to SSLCommerz to open the payment page
export interface ISSLCommerz {
    amount: number,
    transactionId: string,
    name: string,
    email: string,
    phoneNumber: string,
    address: string,
    productName: string,  // shown on the SSLCommerz page, e.g. "Green Field Arena 18:00-19:00"
}

// The part of the validation API answer that we check
export interface ISSLValidation {
    status: string,       // "VALID" or "VALIDATED" = real, successful payment
    tran_id: string,
    amount: string,
    currency_type: string,
    [key: string]: unknown,
}
