import { ADOClient } from './ado-client';

async function main() {
    try {
        const adoClient = new ADOClient();
        
        // Query specific scenario by ID
        const response = await adoClient.queryWorkItems({
            project: 'os',
            conditions: { 
                workItemType: 'Scenario',
                areaPath: 'os\\Microsoft Security\\Microsoft Threat Protection (MTP)\\MTP Ex\\MTP OneSoc Ex'
            },
            top: 1
        });

        if (response.workItems.length === 0) {
            console.log('No scenarios found');
            return;
        }

        const scenario = response.workItems[0];
        console.log('\n🔍 Scenario ID:', scenario.id);
        console.log('Title:', scenario.fields['System.Title']);
        
        console.log('\n📋 All fields containing "Status", "Risk", or "Track":');
        Object.keys(scenario.fields).forEach(key => {
            const lowerKey = key.toLowerCase();
            if (lowerKey.includes('status') || lowerKey.includes('risk') || lowerKey.includes('track')) {
                console.log(`  ${key}: ${JSON.stringify(scenario.fields[key])}`);
            }
        });

        console.log('\n📋 Sample of first 20 fields:');
        Object.keys(scenario.fields).slice(0, 20).forEach(key => {
            const val = scenario.fields[key];
            if (typeof val === 'string' && val.length < 50) {
                console.log(`  ${key}: ${val}`);
            }
        });

    } catch (error) {
        console.error('❌ Error:', error);
    }
}

main().catch(console.error);
