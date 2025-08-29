import { type NextRequest, NextResponse } from "next/server"

// Helper function to get API credentials with fallback logic
function getApiCredentials(userSettings?: {
  sendgridApiKey?: string
}) {
  return {
    sendgridApiKey: process.env.SENDGRID_API_KEY || userSettings?.sendgridApiKey || "",
  }
}

export async function POST(request: NextRequest) {
  try {
    const { email, settings: userSettings } = await request.json()

    if (!email) {
      return NextResponse.json({ error: "Email address is required" }, { status: 400 })
    }

    const { sendgridApiKey } = getApiCredentials(userSettings)

    if (!sendgridApiKey) {
      return NextResponse.json(
        { 
          error: "SendGrid API key not configured. Please set it in environment variables or in settings." 
        }, 
        { status: 500 }
      )
    }

    // Call SendGrid Email Validation API
    const response = await fetch(`https://api.sendgrid.com/v3/validations/email`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${sendgridApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        source: "signup",
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return NextResponse.json({
        email,
        isValid: false,
        error: errorData.message || "Email validation failed",
      })
    }

    const data = await response.json()

    // Extract validation results from SendGrid response
    const isValid = data.result?.verdict === "Valid"
    const risk = data.result?.risk
    const suggestion = data.result?.suggestion

    return NextResponse.json({
      email,
      isValid,
      risk,
      suggestion,
    })
  } catch (error) {
    console.error("Email validation error:", error)
    return NextResponse.json(
      {
        email: "unknown",
        isValid: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
