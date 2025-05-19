# Feature Timeline Collection Architecture

## 1. Data Structure Design
We'll use the following JSON structure in feature-timelines.json:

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
          "duration": number
        }
      ],
      "currentState": string,
      "currentColumn": string,
      "productArea": string,
      "createdBy": string,
      "engineeringOwner": string,
      "targetDate": string (ISO date)
    }
  ],
  "metadata": {
    "lastUpdated": string (ISO date),
    "projectName": "CESEC-Shiproom",
    "totalFeatures": number
  }
}
```

## 2. Implementation Flow

```mermaid
sequenceDiagram
    participant Script
    participant ADO API
    participant Storage

    Script->>ADO API: Get all Features from CESEC-Shiproom
    ADO API-->>Script: Features List
    loop For each Feature
        Script->>ADO API: Get Feature Revisions
        ADO API-->>Script: Revision History
        Script->>Script: Process Revisions
        Note right of Script: Extract state changes<br/>and column movements
    end
    Script->>Storage: Save to feature-timelines.json
```

## 3. Required API Endpoints

1. Work Items Query API:
   - `GET https://dev.azure.com/{organization}/{project}/_apis/wit/wiql`
   - To fetch all features using a WIQL query

2. Work Item Revisions API:
   - `GET https://dev.azure.com/{organization}/{project}/_apis/wit/workitems/{id}/revisions`
   - To get complete revision history for each feature

## 4. Implementation Steps

1. Create authentication setup
   - Use Azure DevOps Personal Access Token (PAT)
   - Configure API client with proper credentials

2. Build Feature Collection:
   - Query all features in CESEC-Shiproom project
   - Filter for work item type "Feature"
   - Collect base feature data (ID, title, current state)

3. Process Feature History:
   - Fetch revision history for each feature
   - Track state changes and board column movements
   - Calculate duration between transitions
   - Store in our structured format

4. Output Generation:
   - Collect all processed features
   - Add metadata
   - Write to feature-timelines.json

## 5. Technical Considerations

1. Rate Limiting:
   - Implement proper rate limiting for API calls
   - Use batch operations where possible
   - Add retry logic for failed requests

2. Performance:
   - Process features in parallel batches to improve speed
   - Implement checkpointing for large datasets
   - Cache results during processing

3. Error Handling:
   - Log failed API calls
   - Continue processing on individual feature failures
   - Maintain error list in metadata

4. Data Validation:
   - Validate required fields
   - Handle missing or null values
   - Ensure date format consistency

## Next Steps

1. Switch to Code mode to implement the solution
2. Create the base script structure
3. Implement feature collection
4. Add revision processing
5. Build output generation
6. Add error handling and logging
7. Test with sample features
8. Run full collection