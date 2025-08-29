"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle, XCircle, Phone, Upload, Download, Mail } from "lucide-react"
import { useSettings } from "@/contexts/settings-context"
import { SettingsDialog } from "@/components/settings-dialog"
import { ConfigurationStatus } from "@/components/configuration-status"

interface ValidationResult {
  phoneNumber?: string
  email?: string
  isPhoneValid?: boolean
  isEmailValid?: boolean
  isMobile?: boolean
  carrier?: string
  countryCode?: string
  nationalFormat?: string
  emailRisk?: string
  emailSuggestion?: string
  error?: string
}

export default function TwilioPhoneValidator() {
  const [file, setFile] = useState<File | null>(null)
  const [results, setResults] = useState<ValidationResult[]>([])
  const [isValidating, setIsValidating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const { settings } = useSettings()

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (selectedFile && selectedFile.type === "text/csv") {
      setFile(selectedFile)
      setError(null)
    } else {
      setError("Please select a valid CSV file")
    }
  }

  const validateData = async () => {
    if (!file) return

    setIsValidating(true)
    setProgress(0)
    setError(null)
    setResults([])

    try {
      const text = await file.text()
      const lines = text.split("\n").filter((line) => line.trim())
      const dataRows = lines
        .map((line) => {
          const columns = line.split(",").map((col) => col.trim())
          return {
            phoneNumber: columns[0] || "",
            email: columns[1] || "",
          }
        })
        .filter((row) => row.phoneNumber || row.email)

      const validationResults: ValidationResult[] = []

      for (let i = 0; i < dataRows.length; i++) {
        const { phoneNumber, email } = dataRows[i]
        const result: ValidationResult = {}

        if (phoneNumber) {
          try {
            const phoneResponse = await fetch("/api/validate-phone", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ 
                phoneNumber,
                settings: {
                  twilioAccountSid: settings.twilioAccountSid,
                  twilioAuthToken: settings.twilioAuthToken,
                }
              }),
            })
            const phoneResult = await phoneResponse.json()

            result.phoneNumber = phoneNumber
            result.isPhoneValid = phoneResult.isValid
            result.isMobile = phoneResult.isMobile
            result.carrier = phoneResult.carrier
            result.countryCode = phoneResult.countryCode
            result.nationalFormat = phoneResult.nationalFormat
            if (phoneResult.error) result.error = phoneResult.error
          } catch (err) {
            result.phoneNumber = phoneNumber
            result.isPhoneValid = false
            result.error = "Phone validation failed"
          }
        }

        if (email) {
          try {
            const emailResponse = await fetch("/api/validate-email", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ 
                email,
                settings: {
                  sendgridApiKey: settings.sendgridApiKey,
                }
              }),
            })
            const emailResult = await emailResponse.json()

            result.email = email
            result.isEmailValid = emailResult.isValid
            result.emailRisk = emailResult.risk
            result.emailSuggestion = emailResult.suggestion
            if (emailResult.error && !result.error) result.error = emailResult.error
          } catch (err) {
            result.email = email
            result.isEmailValid = false
            if (!result.error) result.error = "Email validation failed"
          }
        }

        validationResults.push(result)
        setProgress(((i + 1) / dataRows.length) * 100)
      }

      setResults(validationResults)
    } catch (err) {
      setError("Failed to process CSV file")
    } finally {
      setIsValidating(false)
    }
  }

  const downloadResults = () => {
    const csvContent = [
      "Phone Number,Email,Phone Valid,Email Valid,Mobile,Carrier,Country Code,National Format,Email Risk,Email Suggestion,Error",
      ...results.map(
        (result) =>
          `"${result.phoneNumber || ""}","${result.email || ""}",${result.isPhoneValid || false},${result.isEmailValid || false},${result.isMobile || false},"${result.carrier || ""}","${result.countryCode || ""}","${result.nationalFormat || ""}","${result.emailRisk || ""}","${result.emailSuggestion || ""}","${result.error || ""}"`,
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "validation-results.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const validPhoneCount = results.filter((r) => r.isPhoneValid).length
  const validEmailCount = results.filter((r) => r.isEmailValid).length
  const mobileCount = results.filter((r) => r.isMobile).length

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Phone & Email Validator</h1>
          <p className="text-muted-foreground">
            Upload a CSV file with phone numbers (column 1) and email addresses (column 2) to validate them using Twilio
            and SendGrid APIs
          </p>
        </div>
        <SettingsDialog />
      </div>

      <ConfigurationStatus />

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload CSV File
            </CardTitle>
            <CardDescription>
              Select a CSV file with phone numbers in column 1 and email addresses in column 2
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="csv-file">CSV File</Label>
              <Input id="csv-file" type="file" accept=".csv" onChange={handleFileChange} disabled={isValidating} />
            </div>

            {error && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button onClick={validateData} disabled={!file || isValidating} className="w-full">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <Mail className="h-4 w-4" />
              </div>
              {isValidating ? "Validating..." : "Validate Phone Numbers & Emails"}
            </Button>

            {isValidating && (
              <div className="space-y-2">
                <Progress value={progress} className="w-full" />
                <p className="text-sm text-muted-foreground text-center">{Math.round(progress)}% complete</p>
              </div>
            )}
          </CardContent>
        </Card>

        {results.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Validation Results</CardTitle>
                  <CardDescription>{results.length} records processed</CardDescription>
                </div>
                <Button onClick={downloadResults} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Download CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{validPhoneCount}</div>
                  <div className="text-sm text-muted-foreground">Valid Phones</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{validEmailCount}</div>
                  <div className="text-sm text-muted-foreground">Valid Emails</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{mobileCount}</div>
                  <div className="text-sm text-muted-foreground">Mobile Numbers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {results.length - Math.max(validPhoneCount, validEmailCount)}
                  </div>
                  <div className="text-sm text-muted-foreground">Invalid Records</div>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Phone Number</TableHead>
                      <TableHead>Email Address</TableHead>
                      <TableHead>Phone Status</TableHead>
                      <TableHead>Email Status</TableHead>
                      <TableHead>Mobile</TableHead>
                      <TableHead>Carrier</TableHead>
                      <TableHead>Country</TableHead>
                      <TableHead>National Format</TableHead>
                      <TableHead>Email Risk</TableHead>
                      <TableHead>Email Suggestion</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((result, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          {result.phoneNumber ? (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              {result.phoneNumber}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">
                          {result.email ? (
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              {result.email}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.phoneNumber ? (
                            <div className="flex items-center gap-2">
                              {result.isPhoneValid ? (
                                <>
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                  <Badge variant="default" className="bg-green-100 text-green-800">
                                    Valid
                                  </Badge>
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4 text-red-600" />
                                  <Badge variant="destructive">Invalid</Badge>
                                </>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.email ? (
                            <div className="flex items-center gap-2">
                              {result.isEmailValid ? (
                                <>
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                  <Badge variant="default" className="bg-green-100 text-green-800">
                                    Valid
                                  </Badge>
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4 text-red-600" />
                                  <Badge variant="destructive">Invalid</Badge>
                                </>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.isMobile ? (
                            <Badge variant="default" className="bg-purple-100 text-purple-800">
                              Mobile
                            </Badge>
                          ) : result.phoneNumber ? (
                            <Badge variant="outline">Landline</Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.carrier ? (
                            <Badge variant="secondary">{result.carrier}</Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.countryCode ? (
                            <Badge variant="outline">{result.countryCode}</Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-48">
                          {result.nationalFormat ? (
                            <span className="text-sm">{result.nationalFormat}</span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.emailRisk ? (
                            <Badge
                              variant={
                                result.emailRisk === "high"
                                  ? "destructive"
                                  : result.emailRisk === "medium"
                                    ? "secondary"
                                    : "outline"
                              }
                              className={result.emailRisk === "low" ? "bg-green-100 text-green-800" : ""}
                            >
                              {result.emailRisk} risk
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-48">
                          {result.emailSuggestion ? (
                            <span className="text-sm text-blue-600">{result.emailSuggestion}</span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-48">
                          {result.error ? (
                            <span className="text-sm text-red-600">{result.error}</span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
