import * as fs from 'fs/promises';
import * as path from 'path';
import { ADOClient } from './ado-client';
import { WorkItem, WorkItemRevision, Feature, TimelineData, RoadmapFeature, RoadmapData, Transition } from './types';

export class FeatureTimelineCollector {
    private readonly projectName: string;
    private features: Feature[] = [];
    private adoClient: ADOClient;

    constructor() {
        this.adoClient = new ADOClient();
        const projectName = process.env.ADO_PROJECT;
        if (!projectName) {
            throw new Error('ADO_PROJECT environment variable is required');
        }
        this.projectName = projectName;
    }

    /**
     * Collect all features and their revision histories
     */
    public async collectFeatures(): Promise<void> {
        try {
            console.log(`Collecting features from ${this.projectName}...`);
            
            // Get all features from the project using ADO client
            const response = await this.adoClient.queryWorkItems({
                project: this.projectName,
                conditions: {
                    workItemType: "Feature"
                },
                orderBy: [{ field: "System.Id" }]
            });

            const features = response.workItems;
            console.log(`Found ${features.length} features`);
            
            // Process each feature in batches
            const batchSize = 5;
            for (let i = 0; i < features.length; i += batchSize) {
                const batch = features.slice(i, i + batchSize);
                console.log(`Processing batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(features.length/batchSize)}`);
                await Promise.all(batch.map(feature => this.processFeature(feature)));
            }

            // Generate and save the timeline data
            await this.saveTimelineData();
            console.log('Timeline data saved successfully');
        } catch (error) {
            console.error('Error collecting features:', error);
            throw error;
        }
    }

    /**
     * Process a single feature and its revision history
     */
    private async processFeature(workItem: WorkItem): Promise<void> {
        try {
            // Get feature revisions using ADO client
            const revisionResponse = await this.adoClient.getWorkItemRevisions({
                project: this.projectName,
                workItemId: workItem.id
            });

            const revisions = revisionResponse.revisions;

            // Process transitions
            const transitions = this.processTransitions(revisions);

            // Get the latest owner information from the most recent revision
            const latestRevision = revisions[revisions.length - 1] || workItem;
            const ownerFields = this.extractOwnerFields(latestRevision.fields);

            // Create feature object
            const feature: Feature = {
                id: workItem.id,
                title: workItem.fields['System.Title'],
                transitions,
                currentState: workItem.fields['System.State'],
                currentColumn: workItem.fields['System.BoardColumn'],
                productArea: workItem.fields['System.AreaPath'],
                createdBy: workItem.fields['System.CreatedBy'].displayName,
                engineeringOwner: ownerFields.engineeringOwner,
                pmOwner: ownerFields.pmOwner,
                targetDate: workItem.fields['Microsoft.VSTS.Scheduling.TargetDate'] || '',
            };

            this.features.push(feature);
            console.log(`Processed feature ${feature.id}: ${feature.title}`);
        } catch (error) {
            console.error(`Error processing feature ${workItem.id}:`, error);
            // Continue with other features
        }
    }

    /**
     * Process feature revisions into transitions
     */
    private processTransitions(revisions: WorkItemRevision[]): Transition[] {
        const transitions: Transition[] = [];
        
        for (let i = 0; i < revisions.length; i++) {
            const current = revisions[i];
            const prev = i > 0 ? revisions[i - 1] : null;

            // Check for state or column changes
            if (this.hasStateOrColumnChange(prev, current)) {
                const transition: Transition = {
                    timestamp: current.fields['System.ChangedDate'],
                    fromState: prev?.fields['System.State'] || null,
                    toState: current.fields['System.State'],
                    fromColumn: prev?.fields['System.BoardColumn'] || null,
                    toColumn: current.fields['System.BoardColumn'],
                    duration: this.calculateDuration(prev?.fields['System.ChangedDate'] || null, current.fields['System.ChangedDate']),
                };
                transitions.push(transition);
            }
        }

        return transitions;
    }

    /**
     * Check if there was a state or column change between revisions
     */
    private hasStateOrColumnChange(prev: WorkItemRevision | null, current: WorkItemRevision): boolean {
        if (!prev) return true; // First revision is always a transition

        return (
            prev.fields['System.State'] !== current.fields['System.State'] ||
            prev.fields['System.BoardColumn'] !== current.fields['System.BoardColumn']
        );
    }

   /**
    * Calculate duration between transitions in days
    */
   private calculateDuration(startDate: string | null, endDate: string): number {
       if (!startDate) return 0;

       const start = new Date(startDate).getTime();
       const end = new Date(endDate).getTime();
       const diffDays = (end - start) / (1000 * 60 * 60 * 24);
       
       return Math.round(diffDays * 100) / 100; // Round to 2 decimal places
   }

    /**
     * Extract owner fields from work item fields
     */
    private extractOwnerFields(fields: any): { engineeringOwner: string; pmOwner: string } {
        const getFieldValue = (fieldName: string): string => {
            const field = fields[fieldName];
            if (!field) return '';
            
            if (typeof field === 'object' && field.displayName) {
                return field.displayName;
            } else if (typeof field === 'string') {
                return field;
            }
            return '';
        };

        return {
            engineeringOwner: getFieldValue('Custom.Engineering_Owner'),
            pmOwner: getFieldValue('Custom.PM_Owner')
        };
    }

    /**
     * Map feature transitions to roadmap timeline
     */
    private mapFeatureToRoadmap(feature: Feature): RoadmapFeature {
        const stageTimeline: any = {};
        
        // Find first transition to each stage
        feature.transitions.forEach(transition => {
            const stage = this.detectStageFromColumn(transition.toColumn);
            if (stage && !stageTimeline[stage]) {
                stageTimeline[stage] = this.formatToMonthYear(transition.timestamp);
            }
        });
        
        return {
            id: feature.id,
            title: feature.title,
            pmOwner: feature.pmOwner,
            engineeringOwner: feature.engineeringOwner,
            productArea: feature.productArea,
            stageTimeline
        };
    }

    /**
     * Detect stage from column name
     */
    private detectStageFromColumn(columnName: string | null): string | null {
        if (!columnName) return null;
        const lower = columnName.toLowerCase();
        if (lower.includes('private')) return 'privatePreview';
        if (lower.includes('public')) return 'publicPreview';
        if (lower.includes('ga') || lower.includes('general availability')) return 'ga';
        return null;
    }

    /**
     * Format timestamp to YYYY-MM
     */
    private formatToMonthYear(timestamp: string): string {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    }

    /**
     * Generate pre-processed roadmap grid
     */
    private generateRoadmapGrid(features: RoadmapFeature[]): { [key: string]: RoadmapFeature[] } {
        const grid: { [key: string]: RoadmapFeature[] } = {};
        
        const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
        const stages = ['private', 'public', 'ga'];
        
        features.forEach(feature => {
            Object.entries(feature.stageTimeline).forEach(([stageKey, monthYear]) => {
                if (!monthYear) return;
                
                const [year, month] = monthYear.split('-');
                const monthName = monthNames[parseInt(month) - 1];
                const stageName = stageKey.replace('Preview', '').toLowerCase(); // privatePreview -> private
                
                const cellKey = `${stageName}-${monthName}`;
                
                if (!grid[cellKey]) {
                    grid[cellKey] = [];
                }
                grid[cellKey].push(feature);
            });
        });
        
        return grid;
    }

    /**
     * Generate roadmap summary data
     */
    private generateRoadmapSummary(): RoadmapData {
        const roadmapFeatures = this.features.map(f => this.mapFeatureToRoadmap(f));
        const roadmapGrid = this.generateRoadmapGrid(roadmapFeatures);
        
        return {
            features: roadmapFeatures,
            roadmapGrid,
            metadata: {
                lastUpdated: new Date().toISOString(),
                totalFeatures: roadmapFeatures.length,
                timelineMonths: ['jan', 'feb', 'mar', 'apr', 'may'],
                stages: ['private', 'public', 'ga']
            }
        };
    }

    /**
     * Save the collected data to feature-timelines.json and feature-roadmap-summary.json
     */
    private async saveTimelineData(): Promise<void> {
        // Save original detailed file
        const timelineData: TimelineData = {
            features: this.features,
            metadata: {
                lastUpdated: new Date().toISOString(),
                projectName: this.projectName,
                totalFeatures: this.features.length,
            },
        };

        try {
            await fs.writeFile(
                path.join(process.cwd(), 'feature-timelines.json'),
                JSON.stringify(timelineData, null, 2)
            );

            // Save new roadmap summary
            const roadmapData = this.generateRoadmapSummary();
            await fs.writeFile(
                path.join(process.cwd(), 'feature-roadmap-summary.json'),
                JSON.stringify(roadmapData, null, 2)
            );

            console.log(`Generated roadmap summary: ${roadmapData.features.length} features`);
            console.log(`Grid cells populated: ${Object.keys(roadmapData.roadmapGrid).length}`);
        } catch (error) {
            console.error('Error saving timeline data:', error);
            throw error;
        }
    }
}