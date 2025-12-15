# Playwright MCP Setup Guide

This guide will help you set up the Playwright MCP (Model Context Protocol) server in Cursor.

## Prerequisites

✅ **Node.js 18+**: You have Node.js v24.9.0 installed (meets requirement)

## Setup Steps

### Step 1: Verify Playwright MCP is Accessible

The Playwright MCP server can be run via npx:
```bash
npx @playwright/mcp@latest
```

### Step 2: Configure in Cursor

1. **Open Cursor Settings**
   - Go to `Cursor Settings` → `MCP` → `Add new MCP Server`

2. **Configure the Server**
   - **Name**: `playwright` (or any name you prefer)
   - **Type**: `command`
   - **Command**: `npx`
   - **Arguments**: `@playwright/mcp@latest`

3. **Optional: Advanced Configuration**
   - Click `Edit` to add command-line arguments:
     - `--browser <browser>`: Specify browser (chromium, firefox, webkit)
     - `--headless`: Run in headless mode
     - `--user-data-dir <path>`: Specify user data directory

### Step 3: Verify Installation

After configuring, restart Cursor and verify the connection by asking the AI to list available MCP tools. You should see Playwright-related tools available.

## Optional: Install Playwright for Testing

If you want to use Playwright for end-to-end testing in your project:

```bash
npm install -D @playwright/test
npx playwright install
```

This will add Playwright as a dev dependency and install browser binaries.

## Usage

Once configured, you can use Playwright MCP tools through the AI assistant in Cursor. The MCP server provides tools for:
- Browser automation
- Web scraping
- Testing web applications
- Interacting with web pages

## Troubleshooting

- **Command not found**: Ensure Node.js is in your PATH
- **Connection issues**: Restart Cursor after configuration
- **Browser errors**: May need to install Playwright browsers: `npx playwright install`

## Resources

- [Playwright MCP GitHub](https://github.com/microsoft/playwright-mcp)
- [Playwright Documentation](https://playwright.dev/)


