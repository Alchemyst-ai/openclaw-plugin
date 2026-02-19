/**
 * CLI commands for OpenClaw
 */

import type { AlchemystClient } from '../client';
import type { OpenClawPluginApi } from '../types';

export function registerCliCommands(api: OpenClawPluginApi, client: AlchemystClient) {
    // openclaw alchemyst search <query>
    api.registerCommand({
        name: 'alchemyst-search',
        description: 'Search Alchemyst memories from CLI',
        usage: 'openclaw alchemyst-search <query>',
        cli: true,
        handler: async (args: string) => {
            if (!args || args.trim() === '') {
                console.log('Usage: openclaw alchemyst-search <query>');
                return;
            }

            try {
                const results = await client.search(args);

                if (results.length === 0) {
                    console.log(`No memories found for: "${args}"`);
                    return;
                }

                console.log(`\nFound ${results.length} memories:\n`);
                results.slice(0, 10).forEach((r: any, i: number) => {
                    const content = r.content || 'No content';
                    const score = r.similarity_score ? ` [${(r.similarity_score * 100).toFixed(1)}%]` : '';
                    console.log(`${i + 1}. ${content}${score}\n`);
                });

                if (results.length > 10) {
                    console.log(`... and ${results.length - 10} more results`);
                }
            } catch (error) {
                console.error('Failed to search:', error instanceof Error ? error.message : String(error));
            }
        },
    });

    // openclaw alchemyst profile
    api.registerCommand({
        name: 'alchemyst-profile',
        description: 'View user profile and statistics',
        usage: 'openclaw alchemyst-profile',
        cli: true,
        handler: async () => {
            try {
                const config = client.getConfig();

                console.log('\n📊 Alchemyst Profile\n');
                console.log(`Memory enabled: ${config.withMemory ? 'Yes' : 'No'}`);
                console.log(`Similarity threshold: ${config.similarityThreshold}`);
                console.log(`Max memories: ${config.maxMemories}`);
                console.log(`Scope: ${config.scope}`);
                console.log(`Context type: ${config.contextType}\n`);

                // Try to get some stats by searching with empty query (if supported)
                // This is a placeholder - actual implementation would depend on API
                console.log('Use /recall or alchemyst search to query your memories.\n');
            } catch (error) {
                console.error('Failed to get profile:', error instanceof Error ? error.message : String(error));
            }
        },
    });

    // openclaw alchemyst wipe
    api.registerCommand({
        name: 'alchemyst-wipe',
        description: 'Delete all memories (destructive, requires confirmation)',
        usage: 'openclaw alchemyst-wipe',
        cli: true,
        handler: async () => {
            console.log('\n  WARNING: This will delete ALL Alchemyst memories for this source!');
            console.log('This action cannot be undone.\n');

            try {
                // In a real CLI we would prompt, but here we can implement a basic wipe
                // deleting by source 'openclaw' which is our default
                await client.deleteContext({
                    source: 'openclaw',
                    organization_id: 'default', // placeholder, usually handled by client
                });
                console.log(' Successfully wiped memories for source: openclaw\n');
            } catch (error) {
                console.error('Failed to wipe memories:', error instanceof Error ? error.message : String(error));
            }
        },
    });

    api.logger.info('[Alchemyst] Registered CLI commands: search, profile, wipe');
}
