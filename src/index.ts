import { FeatureTimelineCollector } from './feature-timeline-collector';

async function main() {
    try {
        console.log('Starting feature timeline collection...');
        const collector = new FeatureTimelineCollector();
        await collector.collectFeatures();
        console.log('Feature timeline collection completed successfully');
    } catch (error) {
        console.error('Error in main:', error);
        process.exit(1);
    }
}

main().catch(console.error);