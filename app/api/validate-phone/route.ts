import { type NextRequest, NextResponse } from "next/server"

// Helper function to get API credentials with fallback logic
function getApiCredentials(userSettings?: {
  twilioAccountSid?: string
  twilioAuthToken?: string
}) {
  return {
    twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || userSettings?.twilioAccountSid || "",
    twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || userSettings?.twilioAuthToken || "",
  }
}

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, settings: userSettings } = await request.json()

    if (!phoneNumber) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 })
    }

    const { twilioAccountSid, twilioAuthToken } = getApiCredentials(userSettings)

    if (!twilioAccountSid || !twilioAuthToken) {
      return NextResponse.json(
        { 
          error: "Twilio credentials not configured. Please set them in environment variables or in settings." 
        }, 
        { status: 500 }
      )
    }

    // Create basic auth header
    const auth = Buffer.from(`${twilioAccountSid}:${twilioAuthToken}`).toString("base64")

    // Call Twilio Lookup v2 API
    const response = await fetch(
      `https://lookups.twilio.com/v2/PhoneNumbers/${encodeURIComponent(phoneNumber)}?Fields=line_type_intelligence`,
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
      },
    )

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return NextResponse.json({
        phoneNumber,
        isValid: false,
        isMobile: false,
        error: errorData.message || "Invalid phone number",
      })
    }

    const data = await response.json()

    // Extract validation results
    const isValid = data.valid || false
    const lineType = data.line_type_intelligence?.type
    const isMobile = lineType === "mobile" || lineType === "wireless"
    const carrier = data.carrier?.name
    const countryCode = data.country_code
    const nationalFormat = data.national_format

    return NextResponse.json({
      phoneNumber,
      isValid,
      isMobile,
      carrier,
      countryCode,
      nationalFormat,
    })
  } catch (error) {
    console.error("Phone validation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
