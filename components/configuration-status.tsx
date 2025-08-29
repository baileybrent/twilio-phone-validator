"use client"

import React from "react"
import { useSettings } from "@/contexts/settings-context"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, AlertTriangle, Info } from "lucide-react"

export function ConfigurationStatus() {
  const { settings } = useSettings()

  const hasEnvironmentVars = 
    (typeof process !== 'undefined' && process.env?.TWILIO_ACCOUNT_SID) ||
    (typeof process !== 'undefined' && process.env?.TWILIO_AUTH_TOKEN) ||
    (typeof process !== 'undefined' && process.env?.SENDGRID_API_KEY)

  const hasUISettings = 
    settings.twilioAccountSid || 
    settings.twilioAuthToken || 
    settings.sendgridApiKey

  const twilioConfigured = 
    (typeof process !== 'undefined' && process.env?.TWILIO_ACCOUNT_SID && process.env?.TWILIO_AUTH_TOKEN) ||
    (settings.twilioAccountSid && settings.twilioAuthToken)

  const sendGridConfigured = 
    (typeof process !== 'undefined' && process.env?.SENDGRID_API_KEY) ||
    settings.sendgridApiKey

  if (!twilioConfigured && !sendGridConfigured) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          No API credentials configured. Please configure your API keys in the Settings dialog or set environment variables.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert className="mb-4">
      <Info className="h-4 w-4" />
      <AlertDescription className="flex items-center gap-2 flex-wrap">
        <span>API Configuration Status:</span>
        <Badge variant={twilioConfigured ? "default" : "secondary"} className="flex items-center gap-1">
          {twilioConfigured ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
          Twilio: {twilioConfigured ? "Configured" : "Not Configured"}
        </Badge>
        <Badge variant={sendGridConfigured ? "default" : "secondary"} className="flex items-center gap-1">
          {sendGridConfigured ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
          SendGrid: {sendGridConfigured ? "Configured" : "Not Configured"}
        </Badge>
        {hasUISettings && !hasEnvironmentVars && (
          <Badge variant="outline">Using UI Settings</Badge>
        )}
        {hasEnvironmentVars && (
          <Badge variant="outline">Using Environment Variables</Badge>
        )}
      </AlertDescription>
    </Alert>
  )
}
