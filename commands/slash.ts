/**
 * Slash commands for OpenClaw
 */

import type { AlchemystClient } from '../client';
import type { OpenClawPluginApi } from '../types';

export function registerSlashCommands(api: OpenClawPluginApi, client: AlchemystClient) {
    // /remember command - manually store information
    api.registerCommand({
        name: 'remember',
        description: 'Store information in Alchemyst memory',
        usage: '/remember <text>',
        handler: async (args: string, context: any) => {
            if (!args || args.trim() === '') {
                return 'Usage: /remember <text to remember>';
            }

            try {
                const sessionId = context?.sessionId || 'default';
                const timestamp = new Date().toISOString();

                await client.addMemory({
                    sessionId,
                    contents: [
                        {
                            content: args,
                            metadata: {
                                source: 'slash_command',
                                type: 'manual_memory',
                                messageId: `msg-slash-${Date.now()}`,
                                timestamp,
                                userId: context?.userId,
                            },
                        },
                    ],
                });

                return `✓ Stored in memory: "${args.substring(0, 100)}${args.length > 100 ? '...' : ''}"`;
            } catch (error) {
                api.logger.error('[Alchemyst] Failed to store memory:', error);
                return `✗ Failed to store memory: ${error instanceof Error ? error.message : String(error)}`;
            }
        },
    });

    // /recall command - search and display memories
    api.registerCommand({
        name: 'recall',
        description: 'Search Alchemyst memories',
        usage: '/recall <query>',
        handler: async (args: string) => {
            if (!args || args.trim() === '') {
                return 'Usage: /recall <search query>';
            }

            try {
                const results = await client.search(args);

                if (results.length === 0) {
                    return `No memories found for: "${args}"`;
                }

                const formatted = results
                    .slice(0, 5) // Limit to top 5 results
                    .map((r: any, i: number) => {
                        const content = r.content || 'No content';
                        const score = r.similarity_score ? ` (${(r.similarity_score * 100).toFixed(1)}%)` : '';
                        return `${i + 1}. ${content}${score}`;
                    })
                    .join('\n\n');

                return `Found ${results.length} memories:\n\n${formatted}${results.length > 5 ? '\n\n... and more' : ''}`;
            } catch (error) {
                api.logger.error('[Alchemyst] Failed to recall memories:', error);
                return `✗ Failed to search memories: ${error instanceof Error ? error.message : String(error)}`;
            }
        },
    });

    api.logger.info('[Alchemyst] Registered slash commands: /remember, /recall');
}
