// Relworx Payment Integration Utilities

export interface RelworxConfig {
  apiKey: string
  accountNo: string
  webhookKey: string
}

export interface ValidatePhoneResponse {
  success: boolean
  message: string
  customer_name?: string
}

export interface RequestPaymentResponse {
  success: boolean
  message: string
  internal_reference?: string
}

export interface CheckStatusResponse {
  success: boolean
  status: string
  message: string
  customer_reference?: string
  internal_reference?: string
  msisdn?: string
  amount?: number
  currency?: string
  provider?: string
  charge?: number
  request_status?: string
  provider_transaction_id?: string
  completed_at?: string
}

export interface SendPaymentResponse {
  success: boolean
  message: string
  internal_reference?: string
}

const RELWORX_API_BASE = "https://payments.relworx.com/api"

export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters except +
  let cleaned = phone.replace(/[^\d+]/g, "")

  // If it starts with 0, replace with +256
  if (cleaned.startsWith("0")) {
    cleaned = "+256" + cleaned.substring(1)
  }

  // If it doesn't start with +, add +256
  if (!cleaned.startsWith("+")) {
    cleaned = "+256" + cleaned
  }

  return cleaned
}

export function isValidUgandanPhone(phone: string): boolean {
  const formatted = formatPhoneNumber(phone)
  // Valid Ugandan numbers: +256 followed by 9 digits (7XX, 3XX, 4XX for MTN/Airtel)
  return /^\+256[734]\d{8}$/.test(formatted)
}

export async function validatePhoneNumber(msisdn: string, apiKey: string): Promise<ValidatePhoneResponse> {
  const formattedPhone = formatPhoneNumber(msisdn)

  console.log("[v0] Validating phone:", { original: msisdn, formatted: formattedPhone })

  if (!isValidUgandanPhone(formattedPhone)) {
    return {
      success: false,
      message: "Invalid Ugandan phone number. Must be MTN or Airtel (07XX, 03XX, 04XX)",
    }
  }

  try {
    const response = await fetch(`${RELWORX_API_BASE}/mobile-money/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/vnd.relworx.v2",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ msisdn: formattedPhone }),
    })

    const data = await response.json()
    console.log("[v0] Validate response:", { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `Validation failed with status ${response.status}`,
      }
    }

    return data
  } catch (error) {
    console.error("[v0] Validate phone error:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Network error during validation",
    }
  }
}

export async function requestPayment(
  accountNo: string,
  reference: string,
  msisdn: string,
  amount: number,
  description: string,
  apiKey: string,
): Promise<RequestPaymentResponse> {
  const formattedPhone = formatPhoneNumber(msisdn)

  console.log("[v0] Relworx requestPayment called with:", {
    accountNo,
    reference,
    msisdn: formattedPhone,
    amount,
    description,
    hasApiKey: !!apiKey,
    apiKeyPrefix: apiKey?.substring(0, 10) + "...",
  })

  if (!isValidUgandanPhone(formattedPhone)) {
    return {
      success: false,
      message: "Invalid phone number format",
    }
  }

  try {
    const requestBody = {
      account_no: accountNo,
      reference,
      msisdn: formattedPhone,
      currency: "UGX",
      amount: Number(amount),
      description,
    }

    console.log("[v0] Request body:", requestBody)

    const response = await fetch(`${RELWORX_API_BASE}/mobile-money/request-payment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/vnd.relworx.v2",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    })

    console.log("[v0] Relworx API response status:", response.status)

    const data = await response.json()
    console.log("[v0] Relworx API response data:", data)

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `Payment request failed with status ${response.status}`,
      }
    }

    return data
  } catch (error) {
    console.error("[v0] Relworx API error:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Network error",
    }
  }
}

export async function checkPaymentStatus(
  accountNo: string,
  internalReference: string,
  apiKey: string,
): Promise<CheckStatusResponse> {
  try {
    const url = `${RELWORX_API_BASE}/mobile-money/check-request-status?account_no=${accountNo}&internal_reference=${internalReference}`

    console.log("[v0] Checking payment status:", { accountNo, internalReference })

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/vnd.relworx.v2",
        Authorization: `Bearer ${apiKey}`,
      },
    })

    const data = await response.json()
    console.log("[v0] Status check response:", { status: response.status, data })

    if (!response.ok) {
      return {
        success: false,
        status: "error",
        message: data.message || `Status check failed with status ${response.status}`,
      }
    }

    return data
  } catch (error) {
    console.error("[v0] Check status error:", error)
    return {
      success: false,
      status: "error",
      message: error instanceof Error ? error.message : "Network error",
    }
  }
}

export async function sendPayment(
  accountNo: string,
  reference: string,
  msisdn: string,
  amount: number,
  description: string,
  apiKey: string,
): Promise<SendPaymentResponse> {
  const formattedPhone = formatPhoneNumber(msisdn)

  console.log("[v0] Relworx sendPayment called with:", {
    accountNo,
    reference,
    msisdn: formattedPhone,
    amount,
    description,
    hasApiKey: !!apiKey,
  })

  if (!isValidUgandanPhone(formattedPhone)) {
    return {
      success: false,
      message: "Invalid phone number format",
    }
  }

  try {
    const requestBody = {
      account_no: accountNo,
      reference,
      msisdn: formattedPhone,
      currency: "UGX",
      amount: Number(amount),
      description,
    }

    console.log("[v0] Send payment request body:", requestBody)

    const response = await fetch(`${RELWORX_API_BASE}/mobile-money/send-payment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/vnd.relworx.v2",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    })

    console.log("[v0] Send payment response status:", response.status)

    const data = await response.json()
    console.log("[v0] Send payment response data:", data)

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `Send payment failed with status ${response.status}`,
      }
    }

    return data
  } catch (error) {
    console.error("[v0] Send payment error:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "Network error",
    }
  }
}

export function generateSignature(
  webhookKey: string,
  timestamp: string,
  url: string,
  params: Record<string, any>,
): string {
  const crypto = require("crypto")

  let signedData = url
  signedData += timestamp

  // Sort params by key
  const sortedKeys = Object.keys(params).sort()
  for (const key of sortedKeys) {
    signedData += String(key)
    signedData += String(params[key])
  }

  return crypto.createHmac("sha256", webhookKey).update(signedData).digest("hex")
}
