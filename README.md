# Phone & Email Validator

A Next.js application that validates phone numbers using Twilio and email addresses using SendGrid APIs.

## Screenshots

### Main Interface
![Main Application Interface](https://via.placeholder.com/800x600/f8fafc/475569?text=Phone+%26+Email+Validator+UI)
*Upload CSV files and view validation results - Replace with actual screenshot*

### Settings Dialog  
![Settings Configuration](https://via.placeholder.com/600x400/f8fafc/475569?text=API+Settings+Dialog)
*Configure API credentials through the UI - Replace with actual screenshot*

### Validation Results
![Validation Results Table](https://via.placeholder.com/800x500/f8fafc/475569?text=Validation+Results+Table)
*Detailed validation results with export functionality - Replace with actual screenshot*

> **Note**: Replace placeholder images above with actual screenshots. See `docs/screenshots/README.md` for instructions.

## Features

- **CSV File Processing**: Upload CSV files with phone numbers (column 1) and email addresses (column 2)
- **Phone Validation**: Validates phone numbers using Twilio Lookup API v2
- **Email Validation**: Validates email addresses using SendGrid Email Validation API
- **UI Settings**: Configure API credentials through a user-friendly settings dialog
- **Environment Variables Support**: Fallback to environment variables when UI settings are not configured
- **Results Export**: Download validation results as a CSV file

## Getting Started

### Prerequisites

- Node.js 18.18.0 or higher
- npm or pnpm package manager

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd twilio-phone-validator
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
```

3. Configure API credentials (choose one method):

#### Method 1: Environment Variables (Recommended for production)
Create a `.env.local` file in the root directory:
```env
# Twilio API Credentials
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here

# SendGrid API Key
SENDGRID_API_KEY=your_sendgrid_api_key_here
```

#### Method 2: UI Settings (Good for development/testing)
- Run the application
- Click the "Settings" button in the top-right corner
- Enter your API credentials in the dialog
- Credentials are stored locally in your browser

### Running the Application

#### Development Mode
```bash
npm run dev
# or
pnpm dev
```

The application will be available at `http://localhost:3000`

#### Production Build
```bash
npm run build
npm start
# or
pnpm build
pnpm start
```

## API Credentials Setup

### Getting Twilio Credentials

1. Sign up for a Twilio account at [https://www.twilio.com/](https://www.twilio.com/)
2. Go to your [Twilio Console](https://console.twilio.com/)
3. Find your **Account SID** and **Auth Token** in the Account Info section

### Getting SendGrid API Key

1. Sign up for a SendGrid account at [https://sendgrid.com/](https://sendgrid.com/)
2. Go to your [SendGrid Dashboard](https://app.sendgrid.com/)
3. Navigate to Settings > API Keys
4. Create a new API key with at least "Mail Send" permissions

## Usage

1. **Prepare your CSV file**:
   - Column 1: Phone numbers (e.g., +1234567890)
   - Column 2: Email addresses (e.g., user@example.com)
   - No headers required

2. **Upload and validate**:
   - Click "Upload CSV File" and select your file
   - Click "Validate Phone Numbers & Emails"
   - Monitor the progress bar

3. **Review results**:
   - View validation statistics
   - See detailed results in the table
   - Download results as a CSV file

## Configuration Priority

The application uses the following priority for API credentials:

1. **Environment Variables** (highest priority)
2. **UI Settings** (fallback)

Environment variables will always take precedence if they are set.

## CSV Format Example

```csv
+1234567890,user1@example.com
+44207123456,user2@example.com
+33123456789,user3@example.com
```

## API Endpoints

- `POST /api/validate-phone` - Validates phone numbers
- `POST /api/validate-email` - Validates email addresses

Both endpoints accept settings in the request body for credential fallback.

## Troubleshooting

### Node.js Version Error
If you see a Node.js version error, ensure you have Node.js 18.18.0 or higher installed.

### API Credential Errors
- Check that your API keys are correctly entered
- Verify that your Twilio account has sufficient credits
- Ensure your SendGrid API key has the correct permissions

### CSV Upload Issues
- Ensure your file is saved as a CSV format
- Check that phone numbers and emails are in the correct columns
- Verify that the file is not corrupted

## Development

### Project Structure
```
app/
├── api/
│   ├── validate-phone/route.ts    # Phone validation endpoint
│   └── validate-email/route.ts    # Email validation endpoint
├── layout.tsx                     # Root layout with providers
└── page.tsx                      # Main application page

components/
├── settings-dialog.tsx           # Settings configuration UI
├── configuration-status.tsx      # API status indicator
└── ui/                          # Reusable UI components

contexts/
└── settings-context.tsx         # Settings state management
```

### Key Features

- **Credential Management**: Seamless fallback between environment variables and UI settings
- **Local Storage**: UI settings are persisted in browser's local storage
- **Real-time Status**: Configuration status is displayed to users
- **Secure Storage**: Sensitive data is masked in the UI and stored securely

## License

This project is licensed under the MIT License.
