import axios, { AxiosInstance } from 'axios';
import { WorkItem, WorkItemRevision, WorkItemQueryResponse, WorkItemRevisionsResponse, WorkItemQueryResult } from './types';

interface WorkItemQueryParams {
    project: string;
    conditions?: {
        workItemType?: string | string[];
        state?: string | string[];
        assignedTo?: string;
        createdBy?: string;
        areaPath?: string;
        iterationPath?: string;
        tags?: string[];
        title?: string;
    };
    orderBy?: Array<{
        field: string;
        descending?: boolean;
    }>;
    top?: number;
}

interface WorkItemRevisionParams {
    project: string;
    workItemId: number;
    top?: number;
    skip?: number;
}

export class ADOClient {
    private readonly baseUrl: string;
    private readonly axiosInstance: AxiosInstance;

    constructor() {
        // Get PAT and organization from environment variables
        const pat = process.env.ADO_PAT;
        const organization = process.env.ADO_ORGANIZATION || 'microsoft';

        if (!pat) {
            throw new Error('ADO_PAT environment variable is required');
        }

        this.baseUrl = `https://dev.azure.com/${organization}`;
        this.axiosInstance = axios.create({
            baseURL: this.baseUrl,
            auth: {
                username: '',
                password: pat
            },
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    /**
     * Query work items using Azure DevOps REST API
     */
    async queryWorkItems(params: WorkItemQueryParams): Promise<WorkItemQueryResponse> {
        try {
            // Build WIQL query
            const wiql = this.buildWiqlQuery(params);
            
            // Execute WIQL query
            const response = await this.axiosInstance.post<WorkItemQueryResult>(
                `/${params.project}/_apis/wit/wiql?api-version=7.0`,
                { query: wiql }
            );

            // Get work items details
            const workItemRefs = response.data.workItems || [];
            const workItems = await this.getWorkItemsDetails(params.project, workItemRefs.map(ref => ref.id));

            return { workItems };
        } catch (error) {
            console.error('Error in queryWorkItems:', error);
            throw error;
        }
    }

    /**
     * Get work item revisions using Azure DevOps REST API
     */
    async getWorkItemRevisions(params: WorkItemRevisionParams): Promise<WorkItemRevisionsResponse> {
        try {
            const response = await this.axiosInstance.get<{ count: number; value: WorkItemRevision[] }>(
                `/${params.project}/_apis/wit/workitems/${params.workItemId}/revisions?api-version=7.0`,
                {
                    params: {
                        $top: params.top,
                        $skip: params.skip
                    }
                }
            );

            const revisions = response.data.value;
            return {
                count: response.data.count,
                value: revisions,
                revisions: revisions // Keep both for backward compatibility
            };
        } catch (error) {
            console.error('Error in getWorkItemRevisions:', error);
            throw error;
        }
    }

    /**
     * Build WIQL query from parameters
     */
    private buildWiqlQuery(params: WorkItemQueryParams): string {
        const conditions: string[] = [];
        const { conditions: queryConditions } = params;

        // Add work item type condition
        if (queryConditions?.workItemType) {
            const types = Array.isArray(queryConditions.workItemType) 
                ? queryConditions.workItemType 
                : [queryConditions.workItemType];
            conditions.push(`[System.WorkItemType] IN (${types.map(t => `'${t}'`).join(', ')})`);
        }

        // Add state condition
        if (queryConditions?.state) {
            const states = Array.isArray(queryConditions.state)
                ? queryConditions.state
                : [queryConditions.state];
            conditions.push(`[System.State] IN (${states.map(s => `'${s}'`).join(', ')})`);
        }

        // Add other conditions as needed
        if (queryConditions?.assignedTo) {
            conditions.push(`[System.AssignedTo] = '${queryConditions.assignedTo}'`);
        }

        // Add project condition
        conditions.push(`[System.TeamProject] = '${params.project}'`);

        // Build order by clause
        const orderBy = params.orderBy?.map(order => 
            `[${order.field}] ${order.descending ? 'DESC' : 'ASC'}`
        ).join(', ') || '[System.Id] ASC';

        // Construct WIQL query
        return `
            SELECT [System.Id], [System.Title], [System.State], [System.BoardColumn],
                   [System.AreaPath], [System.CreatedBy], [System.ChangedDate],
                   [Microsoft.VSTS.Common.ActivatedBy], [Microsoft.VSTS.Scheduling.TargetDate]
            FROM WorkItems
            WHERE ${conditions.join(' AND ')}
            ORDER BY ${orderBy}
        `;
    }

    /**
     * Get detailed work item information
     */
    private async getWorkItemsDetails(project: string, ids: number[]): Promise<WorkItem[]> {
        if (ids.length === 0) return [];

        try {
            const response = await this.axiosInstance.get<{ count: number; value: WorkItem[] }>(
                `/${project}/_apis/wit/workitems?ids=${ids.join(',')}&api-version=7.0&$expand=all`
            );

            return response.data.value || [];
        } catch (error) {
            console.error('Error getting work items details:', error);
            throw error;
        }
    }
}