import { QueryCollector } from './query-collector';
import * as fs from 'fs/promises';
import * as path from 'path';

async function main() {
    try {
        const collector = new QueryCollector();

        console.log('\n╔═══════════════════════════════════════════════════╗');
        console.log('║     Scenario Dashboard Query Generator            ║');
        console.log('╚═══════════════════════════════════════════════════╝\n');

        // Target area paths
        const areaPaths = [
            'os\\Microsoft Security\\Microsoft Threat Protection (MTP)\\MTP Ex\\MTP OneSoc Ex',
            'os\\Microsoft Security\\Microsoft Threat Protection (MTP)\\MTP Ex\\MTP MDC Ex'
        ];

        console.log('Querying Scenarios from MTP Ex areas...\n');

        let allFeatures: any[] = [];

        // Query both area paths
        for (const areaPath of areaPaths) {
            console.log(`  • Querying: ${areaPath}`);
            try {
                const results = await collector.queryFeatures({
                    areaPath: areaPath,
                    workItemType: 'Scenario',
                    top: 200
                });
                allFeatures = [...allFeatures, ...results.features];
            } catch (error) {
                console.log(`    ⚠️  No results for this path`);
            }
        }

        console.log(`\n✓ Found ${allFeatures.length} Scenarios\n`);

        // Extract unique values for filters
        const uniqueTags = new Set<string>();
        const uniqueSubAreas = new Set<string>();
        const uniqueRisks = new Set<string>();
        const uniqueStates = new Set<string>();
        const uniquePriorities = new Set<string>();

        allFeatures.forEach((feature: any) => {
            // Tags
            if (feature.tags && Array.isArray(feature.tags)) {
                feature.tags.forEach((tag: string) => uniqueTags.add(tag));
            }

            // Sub-area (last node of area path)
            if (feature.areaPath) {
                const parts = feature.areaPath.split('\\');
                const lastNode = parts[parts.length - 1];
                uniqueSubAreas.add(lastNode);
            }

            // Risk Assessment
            if (feature.riskAssessment) {
                uniqueRisks.add(feature.riskAssessment);
            }

            // State
            if (feature.state) {
                uniqueStates.add(feature.state);
            }

            // Priority (if exists)
            if (feature.priority) {
                uniquePriorities.add(feature.priority);
            }
        });

        // Extract unique area paths from actual features (for case-sensitive matching)
        const actualAreaPaths = new Set<string>();
        allFeatures.forEach(f => actualAreaPaths.add(f.areaPath));

        // Save dashboard data
        const dashboardData = {
            timestamp: new Date().toISOString(),
            title: 'Scenario Dashboard - MTP Ex',
            workItemType: 'Scenario',
            areaPaths: areaPaths,
            totalCount: allFeatures.length,
            features: allFeatures,
            filterOptions: {
                areaPaths: Array.from(actualAreaPaths).sort(),
                tags: Array.from(uniqueTags).sort(),
                risks: Array.from(uniqueRisks).sort(),
                states: Array.from(uniqueStates).sort(),
                priorities: Array.from(uniquePriorities).sort()
            }
        };

        await collector.saveQueryResults(dashboardData, 'scenario-dashboard.json');

        console.log('═══════════════════════════════════════════════════');
        console.log('✅ Query completed successfully!\n');
        console.log('📊 Data available:');
        console.log(`   • Scenarios: ${dashboardData.totalCount}`);
        console.log(`   • Tags: ${dashboardData.filterOptions.tags.length}`);
        console.log(`   • Risk Levels: ${dashboardData.filterOptions.risks.length}`);
        console.log(`   • States: ${dashboardData.filterOptions.states.length}`);
        console.log(`   • Priorities: ${dashboardData.filterOptions.priorities.length}`);
        console.log('\n📄 Saved to: scenario-dashboard.json');
        console.log('\n▶️  Next: Run "npm run serve" then open:');
        console.log('   http://127.0.0.1:8080/src/dashboard/scenario-dashboard.html\n');
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

main().catch(console.error);
