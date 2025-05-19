# Feature History Dashboard

A tool for collecting feature history and timeline data from Azure DevOps work items.

## Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- Azure DevOps account with appropriate permissions

## Installation

1. Clone this repository:
```bash
git clone <repository-url>
cd feature-history
```

2. Install dependencies:
```bash
npm install
```

## Environment Configuration

1. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

2. Configure your Azure DevOps settings in the `.env` file:

### Getting an Azure DevOps Personal Access Token (PAT)

1. Go to [Azure DevOps PAT Settings](https://dev.azure.com/{your-organization}/_usersSettings/tokens)
2. Click "New Token"
3. Configure the token:
   - Give it a name (e.g., "Feature History Tool")
   - Select the following scopes:
     - Work Items: Read
     - Project and Team: Read
4. Click "Create" and copy the generated token

### Required Environment Variables

```env
# Replace with your values
ADO_PAT=your_personal_access_token
ADO_ORGANIZATION=your_organization_name
ADO_PROJECT=your_project_name

# Optional Settings
NODE_ENV=development
LOG_LEVEL=info
```

## Running the Application

### Development Mode

Run the application with hot-reloading:
```bash
npm run dev
```

### Production Mode

1. Build the application:
```bash
npm run build
```

2. Start the application:
```bash
npm start
```

## Available Scripts

- `npm run build` - Compiles TypeScript code
- `npm run start` - Runs the compiled application
- `npm run dev` - Runs the application in development mode with hot-reloading

## Features

- Collects feature history data from Azure DevOps work items
- Generates JSON output with feature history data in `feature-timelines.json`

## Usage

After setting up your environment variables, run the tool to collect feature data:
```bash
npm run dev
```

This will:
1. Fetch work item data from Azure DevOps
2. Generate feature history data in `feature-timelines.json`

The output file `feature-timelines.json` will contain structured historical data for features in your Azure DevOps project.

## Tech Stack

- TypeScript
- Node.js
- Azure DevOps REST API
- axios for HTTP requests