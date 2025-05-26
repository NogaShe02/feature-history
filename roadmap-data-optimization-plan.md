# Roadmap Data Optimization Implementation Plan

## Overview

Transform the massive `feature-timelines.json` file (8000+ lines) into a lightweight roadmap-focused data structure that supports the `new-dash.html` grid dashboard while maintaining all necessary information for AI analysis.

## Current State Analysis

### Current Files
- **`feature-timelines.json`**: 8000+ lines with complete transition history
- **`new-dash.html`**: Static HTML roadmap grid (Private Preview, Public Preview, GA × Jan-May)
- **`feature-dash.html`**: Dynamic timeline dashboard (different from target dashboard)

### Current Data Structure
```json
{
  "features": [
    {
      "id": 3751,
      "title": "Advanced Hunting for Control Plane",
      "transitions": [ /* 10-50 transitions per feature */ ],
      "currentState": "Done",
      "currentColumn": "Done",
      "productArea": "CESEC-Shiproom",
      "engineeringOwner": "Yossi Haber",
      "pmOwner": "Eran Shitrit",
      "targetDate": "2024-11-06T00:00:00Z"
    }
  ]
}
```

### Target Dashboard Format
- **Grid Layout**: Stages (rows) × Months (columns)
- **Feature Display**: "Feature Title (PM: Name, Eng: Name)"
- **Data Mapping**: Use transition history to determine when features reached each stage

## Solution Architecture

### New File Structure

#### 1. `feature-roadmap-summary.json` (~1000 lines)
```typescript
interface RoadmapFeature {
    id: number;
    title: string;
    pmOwner: string;
    engineeringOwner: string;
    productArea: string;
    
    // When feature reached each stage (YYYY-MM format)
    stageTimeline: {
        privatePreview?: string;  // "2024-01"
        publicPreview?: string;   // "2024-03" 
        ga?: string;             // "2024-05"
    };
}

interface RoadmapData {
    features: RoadmapFeature[];
    
    // Pre-processed grid for direct dashboard consumption
    roadmapGrid: {
        "private-jan": RoadmapFeature[];
        "private-feb": RoadmapFeature[];
        "public-mar": RoadmapFeature[];
        "ga-may": RoadmapFeature[];
        // etc...
    };
    
    metadata: {
        lastUpdated: string;
        totalFeatures: number;
        timelineMonths: string[];  // ["jan", "feb", "mar", "apr", "may"]
        stages: string[];          // ["private", "public", "ga"]
    };
}
```

#### 2. Keep `feature-timelines.json` for detailed analysis
- Maintain backward compatibility
- Full transition history available when needed
- Used for deep analysis scenarios

## Implementation Plan

### Phase 1: Data Processing Logic

#### 1.1 Update `src/types.ts`
Add new interfaces:
```typescript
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
```

#### 1.2 Update `src/feature-timeline-collector.ts`
Add new methods:

```typescript
/**
 * Map feature transitions to roadmap timeline
 */
private mapFeatureToRoadmap(feature: Feature): RoadmapFeature {
    const stageTimeline: any = {};
    
    // Column name to stage mapping
    const stageMapping = {
        'private': 'privatePreview',
        'public': 'publicPreview', 
        'ga': 'ga'
    };
    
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
private detectStageFromColumn(columnName: string): string | null {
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
```

#### 1.3 Update `saveTimelineData()` method
```typescript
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
}
```

### Phase 2: Dashboard Updates

#### 2.1 Update `src/dashboard/new-dash.html`
Replace static content with dynamic loading:

```html
<!-- Keep existing CSS and structure -->

<div class="grid-container" id="roadmapGrid">
    <!-- Will be populated dynamically -->
</div>

<script>
async function loadRoadmapData() {
    try {
        const response = await fetch('../../feature-roadmap-summary.json');
        const data = await response.json();
        
        generateRoadmapGrid(data);
    } catch (error) {
        console.error('Error loading roadmap data:', error);
        // Fallback to static content if needed
    }
}

function generateRoadmapGrid(data) {
    const container = document.getElementById('roadmapGrid');
    
    // Generate header row
    const headerRow = `
        <div class="row-header"></div>
        ${data.metadata.timelineMonths.map(month => 
            `<div class="cell">${month.charAt(0).toUpperCase() + month.slice(1)}</div>`
        ).join('')}
    `;
    
    // Generate stage rows
    const stageRows = data.metadata.stages.map(stage => {
        const stageName = stage === 'private' ? 'Private Preview' : 
                         stage === 'public' ? 'Public Preview' : 'GA';
        
        const stageRow = `
            <div class="row-header stage-${stage}">${stageName}</div>
            ${data.metadata.timelineMonths.map(month => {
                const cellId = `${stage}-${month}`;
                const features = data.roadmapGrid[cellId] || [];
                
                if (features.length === 0) {
                    return `<div class="cell" id="${cellId}"></div>`;
                }
                
                return `
                    <div class="cell" id="${cellId}">
                        <span class="feature-count" onclick="toggleDropdown('${cellId}-list')">${features.length}</span>
                        <div class="dropdown" id="${cellId}-list">
                            ${features.map(feature => 
                                `<div class="feature-item">${feature.title} (PM: ${feature.pmOwner}, Eng: ${feature.engineeringOwner})</div>`
                            ).join('')}
                        </div>
                    </div>
                `;
            }).join('')}
        `;
        
        return stageRow;
    }).join('');
    
    container.innerHTML = headerRow + stageRows;
}

// Keep existing toggleDropdown and click handlers

// Load data on page load
document.addEventListener('DOMContentLoaded', loadRoadmapData);
</script>
```

### Phase 3: Testing & Validation

#### 3.1 Data Validation
- Verify stage detection logic works with actual column names
- Confirm date formatting produces correct month mapping
- Test grid generation with various feature scenarios

#### 3.2 Dashboard Testing
- Ensure dynamic grid matches current static layout
- Verify feature counts and dropdown functionality
- Test error handling for missing data

#### 3.3 Performance Testing
- Measure file size reduction (target: 87% smaller)
- Test dashboard load time improvement
- Validate AI context compatibility

## Expected Outcomes

### File Size Reduction
- **Before**: ~8,000 lines (complete transition history)
- **After**: ~1,000 lines (roadmap essentials only)
- **Reduction**: 87% smaller file size

### Data Structure Efficiency
- Pre-processed grid eliminates runtime computation
- Stage timeline mapping enables quick roadmap visualization
- Both PM and Engineering owners included for complete context

### AI Analysis Benefits
- Simplified structure fits within AI context limits
- Essential roadmap data preserved for analysis
- Detailed data still available when needed

## Migration Strategy

1. **Phase 1**: Implement dual file generation (both formats)
2. **Phase 2**: Update dashboard to use new format
3. **Phase 3**: Gradually migrate other consumers
4. **Phase 4**: Optional deprecation of original format

## Risk Mitigation

- **Backward Compatibility**: Keep original file format
- **Data Validation**: Extensive testing of stage detection logic
- **Fallback Options**: Dashboard gracefully handles missing data
- **Monitoring**: Log generation statistics for verification

## Success Metrics

- [ ] Roadmap summary file < 1,000 lines
- [ ] Dashboard loads dynamically from JSON
- [ ] All features correctly mapped to grid cells
- [ ] Both PM and Engineering owners displayed
- [ ] AI agents can analyze the simplified data structure
- [ ] Original detailed data remains accessible