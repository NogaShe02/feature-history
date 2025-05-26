# Feature Timeline Collection Architecture

## 1. System Overview

The Feature History Dashboard consists of two main components:
1. Data Collection Service - Fetches and processes feature data from Azure DevOps
2. Visualization Dashboard - Interactive web interface for analyzing feature timelines

## 2. Data Structure Design

The following JSON structure is used in feature-timelines.json:

```json
{
  "features": [
    {
      "id": number,
      "title": string,
      "transitions": [
        {
          "timestamp": string (ISO date),
          "fromState": string | null,
          "toState": string,
          "fromColumn": string | null,
          "toColumn": string,
          "duration": number,
          "comments": string[],
          "changedBy": string
        }
      ],
      "currentState": string,
      "currentColumn": string,
      "productArea": string,
      "createdBy": string,
      "engineeringOwner": string,
      "pmOwner": string,
      "targetDate": string (ISO date),
      "totalDuration": number,
      "startDate": string (ISO date),
      "completedDate": string (ISO date) | null
    }
  ],
  "metadata": {
    "lastUpdated": string (ISO date),
    "projectName": string,
    "totalFeatures": number,
    "activeFeatures": number,
    "completedFeatures": number
  }
}
```

## 3. Implementation Flow

```mermaid
sequenceDiagram
    participant Script
    participant ADO API
    participant Storage
    participant Dashboard

    Script->>ADO API: Get all Features from Project
    ADO API-->>Script: Features List
    loop For each Feature
        Script->>ADO API: Get Feature Revisions
        ADO API-->>Script: Revision History
        Script->>Script: Process Revisions
        Note right of Script: Extract state changes,<br/>column movements,<br/>and comments
    end
    Script->>Storage: Save to feature-timelines.json
    Dashboard->>Storage: Load feature data
    Dashboard->>Dashboard: Process and visualize data
    Note right of Dashboard: Apply filters,<br/>calculate statistics,<br/>render timeline
```

## 4. Core Components

### 4.1 Data Collection Service
- **ado-client.ts**: Handles Azure DevOps API communication
  - Authentication using PAT
  - Rate limiting and retry logic
  - API endpoint interactions
- **feature-timeline-collector.ts**: Processes work item data
  - Feature data extraction
  - State transition analysis
  - Duration calculations
- **types.ts**: TypeScript interfaces and type definitions
- **index.ts**: Main orchestration and entry point

### 4.2 Visualization Dashboard
- **feature-dash.html**: Single-page web application
  - Interactive timeline visualization
  - Filtering and sorting capabilities
  - Real-time statistics
  - Dark/light theme support

## 5. Data Collection Process

1. Authentication Setup:
   - Use Azure DevOps Personal Access Token (PAT)
   - Configure API client with credentials

2. Feature Collection:
   - Query all features in specified project
   - Filter for work item type "Feature"
   - Collect base feature data

3. History Processing:
   - Fetch revision history for each feature
   - Track state changes and board column movements
   - Extract comments and change authors
   - Calculate transition durations
   - Store in structured format

4. Output Generation:
   - Aggregate processed features
   - Calculate metadata and statistics
   - Write to feature-timelines.json

## 6. Dashboard Features

1. Timeline Visualization:
   - Interactive timeline display
   - Visual state transition markers
   - Hover tooltips with details
   - Responsive layout

2. Data Analysis:
   - Filter by product area
   - Filter by current state
   - Sort by date/duration/transitions
   - Real-time statistics

3. User Experience:
   - Dark/light theme toggle
   - Responsive design
   - Interactive elements
   - Real-time updates

## 7. Technical Considerations

1. Performance Optimization:
   - Parallel processing of features
   - Efficient data structures
   - Client-side caching
   - Throttled API requests

2. Error Handling:
   - Graceful API failure recovery
   - Data validation
   - User feedback
   - Logging and monitoring

3. Data Consistency:
   - Date format standardization
   - Null value handling
   - State name normalization
   - Duration calculations

4. Security:
   - Secure token handling
   - Environment variable management
   - Access control
   - Data validation