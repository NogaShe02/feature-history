// Azure DevOps API Response Types
export interface WorkItemFields {
    'System.Id': number;
    'System.Title': string;
    'System.State': string;
    'System.BoardColumn': string;
    'System.AreaPath': string;
    'System.CreatedBy': { displayName: string };
    'System.ChangedDate': string;
    'Microsoft.VSTS.Common.ActivatedBy'?: { displayName: string };
    'Microsoft.VSTS.Scheduling.TargetDate'?: string;
    // Allow any custom field
    [key: string]: any;
}

export interface Identity {
    displayName: string;
    id: string;
    uniqueName: string;
}

export interface WorkItem {
    id: number;
    rev: number;
    fields: WorkItemFields;
    url: string;
}

export interface WorkItemReference {
    id: number;
    url: string;
}

export interface WorkItemRevision {
    id: number;
    rev: number;
    fields: WorkItemFields;
    url: string;
}

export interface WorkItemQueryResult {
    queryType: string;
    queryResultType: string;
    asOf: string;
    columns: Array<{
        referenceName: string;
        name: string;
        url: string;
    }>;
    sortColumns: Array<{
        field: string;
        descending: boolean;
    }>;
    workItems: WorkItemReference[];
}

export interface WorkItemQueryResponse {
    workItems: WorkItem[];
}

export interface WorkItemRevisionsResponse {
    count?: number;
    value: WorkItemRevision[];
    revisions: WorkItemRevision[];
}

// Feature Timeline Types
export interface Transition {
    timestamp: string;
    fromState: string | null;
    toState: string;
    fromColumn: string | null;
    toColumn: string;
    duration: number; // in hours
}

export interface Feature {
    id: number;
    title: string;
    transitions: Transition[];
    currentState: string;
    currentColumn: string;
    productArea: string;
    createdBy: string;
    engineeringOwner: string;
    pmOwner: string;
    targetDate: string;
}

export interface TimelineMetadata {
    lastUpdated: string;
    projectName: string;
    totalFeatures: number;
}

export interface TimelineData {
    features: Feature[];
    metadata: TimelineMetadata;
}

// Roadmap Data Types
export interface RoadmapFeature {
    id: number;
    title: string;
    pmOwner: string;
    engineeringOwner: string;
    productArea: string;
    stageTimeline: {
        privatePreview?: string;
        publicPreview?: string;
        ga?: string;
    };
}

export interface RoadmapData {
    features: RoadmapFeature[];
    roadmapGrid: { [stageMonth: string]: RoadmapFeature[] };
    metadata: {
        lastUpdated: string;
        totalFeatures: number;
        timelineMonths: string[];
        stages: string[];
    };
}