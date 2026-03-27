# rss-to-kindle

Transform an RSS feed into mini ebooks and send them directly to your Kindle device.

## Overview

This application automatically:
1. Fetches articles from an RSS feed
2. Converts each article into an EPUB ebook
3. Sends the EPUB to your Kindle email address
4. Tracks which articles have been sent to avoid duplicates

## Features

- ✅ TypeScript implementation for type safety
- ✅ Automatic duplicate detection
- ✅ Persistent tracking of sent articles
- ✅ Support for any RSS/Atom feed
- ✅ Direct Kindle email delivery
- ✅ Detailed logging and error handling

## Prerequisites

- Node.js 18 or higher
- A Kindle device or Kindle app with an associated email address
- An SMTP email account (Gmail recommended)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/miguelriosoliveira/rss-to-kindle.git
cd rss-to-kindle
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` file with your configuration:
```env
# RSS Feed Configuration
RSS_FEED_URL=https://example.com/feed.xml

# Kindle Email Configuration
KINDLE_EMAIL=your-kindle@kindle.com

# Email SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Storage for tracking sent articles
STORAGE_FILE=.sent-articles.json
```

## Configuration Guide

### Finding Your Kindle Email

1. Go to Amazon's [Manage Your Content and Devices](https://www.amazon.com/mycd)
2. Click on the **Preferences** tab
3. Scroll to **Personal Document Settings**
4. Find your Kindle's email address (e.g., `username@kindle.com`)

### Setting Up Gmail SMTP

1. Enable 2-Factor Authentication on your Google account
2. Go to your [Google Account settings](https://myaccount.google.com/)
3. Navigate to **Security** → **App passwords**
4. Create a new app password for "Mail"
5. Use this app password in your `.env` file as `SMTP_PASS`

**Important:** You must also add your sender email to your Kindle's approved email list:
1. Go to [Manage Your Content and Devices](https://www.amazon.com/mycd)
2. Click **Preferences** → **Personal Document Settings**
3. Under **Approved Personal Document E-mail List**, add your sender email

## Usage

### Development Mode

Run directly with TypeScript:
```bash
npm run dev
```

### Production Mode

Build and run:
```bash
npm run build
npm start
```

### Quick Check

Build and run in one command:
```bash
npm run check
```

## How It Works

1. **Configuration Loading**: Reads environment variables and validates configuration
2. **RSS Fetching**: Downloads and parses the RSS feed
3. **Duplicate Detection**: Checks against stored history to find new articles
4. **EPUB Generation**: Converts each new article into an EPUB format
5. **Email Delivery**: Sends the EPUB to your Kindle email via SMTP
6. **Tracking**: Records sent articles to avoid future duplicates

## Project Structure

```
rss-to-kindle/
├── src/
│   ├── config.ts           # Configuration management
│   ├── rss-fetcher.ts      # RSS feed parsing
│   ├── epub-generator.ts   # EPUB creation
│   ├── email-sender.ts     # Email/SMTP handling
│   ├── storage.ts          # Article tracking
│   └── index.ts            # Main application
├── dist/                   # Compiled JavaScript
├── .env                    # Configuration (not in git)
├── .env.example            # Configuration template
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies and scripts
```

## Automation

To run this automatically, you can:

### Using Cron (Linux/Mac)

```bash
# Run every hour
0 * * * * cd /path/to/rss-to-kindle && npm start

# Run every 6 hours
0 */6 * * * cd /path/to/rss-to-kindle && npm start
```

### Using Task Scheduler (Windows)

Create a scheduled task that runs:
```cmd
npm start
```
in the project directory.

### Using GitHub Actions

Create `.github/workflows/rss-to-kindle.yml`:
```yaml
name: RSS to Kindle
on:
  schedule:
    - cron: '0 */6 * * *'  # Every 6 hours
  workflow_dispatch:  # Manual trigger

jobs:
  run:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
      - run: npm ci
      - run: npm start
        env:
          RSS_FEED_URL: ${{ secrets.RSS_FEED_URL }}
          KINDLE_EMAIL: ${{ secrets.KINDLE_EMAIL }}
          SMTP_HOST: ${{ secrets.SMTP_HOST }}
          SMTP_PORT: ${{ secrets.SMTP_PORT }}
          SMTP_SECURE: ${{ secrets.SMTP_SECURE }}
          SMTP_USER: ${{ secrets.SMTP_USER }}
          SMTP_PASS: ${{ secrets.SMTP_PASS }}
```

## Troubleshooting

### Email Not Sending

- Verify SMTP credentials are correct
- Ensure sender email is in Kindle's approved list
- Check that 2FA and app password are set up correctly
- Review firewall/network settings

### Articles Not Appearing on Kindle

- Check spam/junk folder in your email
- Verify Kindle email address is correct
- Ensure EPUB file size is under Amazon's limit (50MB)
- Check Kindle's Personal Document Service is enabled

### Build Errors

- Ensure Node.js version is 18 or higher
- Delete `node_modules` and run `npm install` again
- Check TypeScript version compatibility

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
