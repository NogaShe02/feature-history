# Feature History Dashboard

A tool for collecting feature history and timeline data from Azure DevOps work items.

👉 [Quick Start Guide](QUICKSTART.md) for minimal setup instructions.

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

## Usage Workflow

1. **Collect Feature Data**
   - For development: `npm run dev`
   - For production: `npm run build` followed by `npm start`
   
   This will generate the `feature-timelines.json` file with your feature data.

2. **View the Dashboard**
   - Run: `npm run serve`
   - Open: http://localhost:8080/feature-dash.html
   
   The dashboard will display your collected feature data in an interactive visualization.

## Commands Overview

This application has two main components:
1. **Data Collector**: Fetches and processes feature data from Azure DevOps
2. **Dashboard**: Visualizes the collected data

### Data Collection Commands

- `npm run dev`
  - Purpose: Development mode for data collection
  - What it does:
    - Runs the TypeScript code directly using ts-node
    - Watches for code changes and reloads automatically
    - Fetches data from Azure DevOps
    - Generates feature-timelines.json
  - Use when: Developing or making one-time data collection

- `npm run build`
  - Purpose: Compiles the TypeScript code
  - What it does: Creates JavaScript files in the dist/ directory
  - Use when: Preparing for production deployment

- `npm start`
  - Purpose: Production mode for data collection
  - What it does:
    - Runs the compiled JavaScript code
    - Fetches data from Azure DevOps
    - Generates feature-timelines.json
  - Use when: Running in production environment

### Dashboard Commands

- `npm run serve`
  - Purpose: Starts the dashboard web server
  - What it does:
    - Starts a local HTTP server on port 8080
    - Serves the feature timeline visualization dashboard
    - Disables caching for development convenience
  - Use when: Viewing the feature timeline visualization
  - Access at: http://localhost:8080/feature-dash.html

## Features

- Collects feature history data from Azure DevOps work items
- Generates JSON output with feature history data in `feature-timelines.json`
- Interactive visualization dashboard for feature timelines
- Real-time filtering and sorting capabilities
- Dark mode support for comfortable viewing

## Data Collection

After setting up your environment variables, the tool will:
1. Fetch work item data from Azure DevOps
2. Process and analyze the work item transitions
3. Generate feature history data in `feature-timelines.json`

For detailed command usage, see the [Commands Overview](#commands-overview) section above.

Note: Make sure to run the data collection command before viewing the dashboard, as the dashboard requires the `feature-timelines.json` file to be present.

## Feature Timeline Dashboard

### Running the Dashboard

1. Start the local server:
```bash
npm run serve
```

2. Open your browser and navigate to:
```
http://localhost:8080/src/dashboard/feature-dash.html
```

Note: The dashboard HTML file is located in the `src/dashboard/` directory. The server will automatically serve files from the project root, so make sure to include the full path when accessing the dashboard.

### Dashboard Features

#### Timeline Visualization
- Interactive timeline display showing feature progression
- Visual representation of state transitions
- Tooltips showing detailed transition information
- Responsive design that adapts to screen size

#### Filtering and Analysis
- Filter features by product area
- Filter by current state
- Sort features by:
  - Risk (stuck features first)
  - Date
  - Duration
  - Number of transitions
- Real-time statistics including:
  - Total features
  - Average duration
  - At-risk features count
  - Completed features count
  - Active features count

#### User Experience
- Visual indicators for at-risk features
  - Red highlighting for features stuck over 20 days
  - "Stuck for X days" badges showing stagnation duration
- Dark/light theme toggle for comfortable viewing
- Responsive layout for desktop and mobile
- Interactive hover states for detailed information
- Real-time updates when applying filters

### Using the Dashboard

1. **View Timeline**: Each row represents a feature with its state transitions
2. **Filter Data**: Use dropdown menus to filter by product area or state
3. **Sort Results**: Choose sorting criteria to analyze features by different metrics
4. **View Details**: Hover over transition points to see detailed information
5. **Toggle Theme**: Switch between light and dark themes using the theme toggle button

The visualization helps analyze feature timelines by:
- Identifying bottlenecks in feature development
- Highlighting features that need attention (stuck > 20 days)
- Comparing feature completion times
- Tracking state transition patterns
- Monitoring active vs completed features
- Understanding product area performance

## Tech Stack

- TypeScript
- Node.js
- Azure DevOps REST API
- axios for HTTP requests
- HTML5 & CSS3 for visualization
- http-server for local development