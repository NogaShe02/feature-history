import * as fs from 'fs/promises';
import * as path from 'path';
import { ADOClient } from './ado-client';
import { WorkItem, Feature, Transition } from './types';

export interface QueryOptions {
    areaPath?: string;
    state?: string;
    assignedTo?: string;
    tags?: string[];
    title?: string;
    workItemType?: string;
    top?: number;
}

export class QueryCollector {
    private adoClient: ADOClient;
    private projectName: string;

    constructor() {
        this.adoClient = new ADOClient();
        const projectName = process.env.ADO_PROJECT;
        if (!projectName) {
            throw new Error('ADO_PROJECT environment variable is required');
        }
        this.projectName = projectName;
    }

    /**
     * Query features based on area path and other filters
     */
    public async queryFeatures(options: QueryOptions): Promise<any> {
        try {
            console.log(`Querying features from ${this.projectName}...`);
            console.log(`Options:`, options);

            // Build query conditions
            const conditions: any = {
                workItemType: options.workItemType || "Feature"
            };

            if (options.areaPath) {
                conditions.areaPath = options.areaPath;
            }
            if (options.state) {
                conditions.state = options.state;
            }
            if (options.assignedTo) {
                conditions.assignedTo = options.assignedTo;
            }
            if (options.tags && options.tags.length > 0) {
                conditions.tags = options.tags;
            }
            if (options.title) {
                conditions.title = options.title;
            }

            // Query work items
            const response = await this.adoClient.queryWorkItems({
                project: this.projectName,
                conditions: conditions,
                orderBy: [{ field: "System.Id" }],
                top: options.top || 100
            });

            const features = response.workItems;
            console.log(`Found ${features.length} features matching criteria`);

            // Transform to simple format for dashboard
            const dashboardData = {
                timestamp: new Date().toISOString(),
                query: options,
                projectName: this.projectName,
                totalCount: features.length,
                features: features.map((f: WorkItem) => ({
                    id: f.id,
                    title: f.fields['System.Title'],
                    state: f.fields['System.State'],
                    workItemType: f.fields['System.WorkItemType'],
                    areaPath: f.fields['System.AreaPath'],
                    iterationPath: f.fields['System.IterationPath'],
                    assignedTo: f.fields['System.AssignedTo']?.displayName || 'Unassigned',
                    createdDate: f.fields['System.CreatedDate'],
                    changedDate: f.fields['System.ChangedDate'],
                    tags: f.fields['System.Tags'] ? f.fields['System.Tags'].split(';').map((t: string) => t.trim()) : [],
                    riskAssessment: f.fields['OSG.RiskAssessment'] || f.fields['Custom.RiskAssessment'] || f.fields['Microsoft.VSTS.Common.Risk'] || 'Not Set',
                    url: f.url
                }))
            };

            return dashboardData;
        } catch (error) {
            console.error('Error querying features:', error);
            throw error;
        }
    }

    /**
     * Get all unique area paths in the project
     */
    public async getAreaPaths(): Promise<string[]> {
        try {
            console.log(`Fetching all area paths from ${this.projectName}...`);

            const response = await this.adoClient.queryWorkItems({
                project: this.projectName,
                conditions: {
                    workItemType: "Feature"
                },
                top: 500
            });

            const areaPaths = new Set<string>();
            response.workItems.forEach((feature: WorkItem) => {
                if (feature.fields['System.AreaPath']) {
                    areaPaths.add(feature.fields['System.AreaPath']);
                }
            });

            const sortedPaths = Array.from(areaPaths).sort();
            console.log(`Found ${sortedPaths.length} unique area paths`);
            return sortedPaths;
        } catch (error) {
            console.error('Error fetching area paths:', error);
            throw error;
        }
    }

    /**
     * Save query results to JSON file
     */
    public async saveQueryResults(data: any, filename: string = 'query-results.json'): Promise<void> {
        try {
            const outputPath = path.join(process.cwd(), filename);
            await fs.writeFile(outputPath, JSON.stringify(data, null, 2));
            console.log(`Query results saved to ${filename}`);
        } catch (error) {
            console.error('Error saving query results:', error);
            throw error;
        }
    }
}
