/**
 * Simple verification script for OpenClaw-Alchemyst integration
 */

import { generateTextWithMemory } from './alchemyst-wrapper';

async function verify() {
    console.log('Testing generateTextWithMemory import...');
    if (typeof generateTextWithMemory === 'function') {
        console.log('✓ generateTextWithMemory is a function');
    } else {
        console.error('✗ generateTextWithMemory is not a function');
        process.exit(1);
    }

    console.log('Verification successful! Code structure and imports are correct.');
}

verify().catch(err => {
    console.error('Verification failed:', err);
    process.exit(1);
});
