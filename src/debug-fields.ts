import { ADOClient } from './ado-client';

async function main() {
    try {
        const adoClient = new ADOClient();
        
        // Query a single scenario to see all available fields
        const response = await adoClient.queryWorkItems({
            project: 'os',
            conditions: { workItemType: 'Scenario' },
            top: 1
        });

        if (response.workItems.length === 0) {
            console.log('No scenarios found');
            return;
        }

        const scenario = response.workItems[0];
        console.log('\n📋 Available fields in Scenario work item:');
        console.log('ID:', scenario.id);
        console.log('Title:', scenario.fields['System.Title']);
        console.log('\n🔍 All fields with "Risk" in the name:');
        
        Object.keys(scenario.fields).forEach(key => {
            if (key.toLowerCase().includes('risk')) {
                console.log(`  ${key}: ${scenario.fields[key]}`);
            }
        });

        console.log('\n🔍 All custom fields:');
        Object.keys(scenario.fields).forEach(key => {
            if (key.startsWith('Custom.')) {
                console.log(`  ${key}: ${scenario.fields[key]}`);
            }
        });

        console.log('\n🔍 All fields (first 30):');
        Object.keys(scenario.fields).slice(0, 30).forEach(key => {
            console.log(`  ${key}: ${scenario.fields[key]}`);
        });

    } catch (error) {
        console.error('❌ Error:', error);
    }
}

main().catch(console.error);
