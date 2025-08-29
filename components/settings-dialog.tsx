"use client"

import React, { useState } from "react"
import { useSettings } from "@/contexts/settings-context"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Settings, Eye, EyeOff } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function SettingsDialog() {
  const { settings, updateSettings, clearSettings } = useSettings()
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState(settings)
  const [showTokens, setShowTokens] = useState({
    twilioAccountSid: false,
    twilioAuthToken: false,
    sendgridApiKey: false,
  })

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    updateSettings(formData)
    setIsOpen(false)
  }

  const handleClear = () => {
    const clearedData = {
      twilioAccountSid: "",
      twilioAuthToken: "",
      sendgridApiKey: "",
    }
    setFormData(clearedData)
    clearSettings()
  }

  const toggleShowToken = (field: keyof typeof showTokens) => {
    setShowTokens(prev => ({ ...prev, [field]: !prev[field] }))
  }

  // Reset form data when dialog opens
  React.useEffect(() => {
    if (isOpen) {
      setFormData(settings)
    }
  }, [isOpen, settings])

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Settings
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>API Settings</DialogTitle>
          <DialogDescription>
            Configure your API keys. These will be stored locally and used as fallbacks if environment variables are not set.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Alert>
            <AlertDescription>
              Settings are stored locally in your browser. Environment variables will always take precedence if available.
            </AlertDescription>
          </Alert>
          
          <div className="grid gap-2">
            <Label htmlFor="twilioAccountSid">Twilio Account SID</Label>
            <div className="relative">
              <Input
                id="twilioAccountSid"
                type={showTokens.twilioAccountSid ? "text" : "password"}
                placeholder="Enter your Twilio Account SID"
                value={formData.twilioAccountSid}
                onChange={(e) => handleInputChange("twilioAccountSid", e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => toggleShowToken("twilioAccountSid")}
              >
                {showTokens.twilioAccountSid ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="twilioAuthToken">Twilio Auth Token</Label>
            <div className="relative">
              <Input
                id="twilioAuthToken"
                type={showTokens.twilioAuthToken ? "text" : "password"}
                placeholder="Enter your Twilio Auth Token"
                value={formData.twilioAuthToken}
                onChange={(e) => handleInputChange("twilioAuthToken", e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => toggleShowToken("twilioAuthToken")}
              >
                {showTokens.twilioAuthToken ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="sendgridApiKey">SendGrid API Key</Label>
            <div className="relative">
              <Input
                id="sendgridApiKey"
                type={showTokens.sendgridApiKey ? "text" : "password"}
                placeholder="Enter your SendGrid API Key"
                value={formData.sendgridApiKey}
                onChange={(e) => handleInputChange("sendgridApiKey", e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => toggleShowToken("sendgridApiKey")}
              >
                {showTokens.sendgridApiKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
        <div className="flex justify-between">
          <Button variant="outline" onClick={handleClear}>
            Clear All
          </Button>
          <div className="space-x-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Settings
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
