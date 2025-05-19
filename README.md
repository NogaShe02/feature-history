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
- Interactive visualization dashboard for feature timelines
- Real-time filtering and sorting capabilities
- Dark mode support for comfortable viewing

## Data Collection

After setting up your environment variables, run the tool to collect feature data:
```bash
npm run dev
```

This will:
1. Fetch work item data from Azure DevOps
2. Generate feature history data in `feature-timelines.json`

## Feature Timeline Dashboard

### Running the Dashboard

1. Start the local server:
```bash
npm run serve
```

2. Open your browser and navigate to:
```
http://localhost:8080/feature-dash.html
```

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
  - Date
  - Duration
  - Number of transitions
- Real-time statistics including:
  - Total features
  - Average duration
  - Completed features count
  - Active features count

#### User Experience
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