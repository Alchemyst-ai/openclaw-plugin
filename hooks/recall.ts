/**
 * Auto-recall hook - injects context before AI turns
 */

import type { AlchemystClient } from '../client';
import type { AgentContext, OpenClawPluginApi } from '../types';

export function registerRecallHook(api: OpenClawPluginApi, client: AlchemystClient) {
    api.on('before_agent_start', async (event: any) => {
        try {
            const config = client.getConfig();

            if (!config.withMemory) {
                return; // Memory recall disabled
            }

            // In before_agent_start, the prompt is usually in event.prompt
            const query = event.prompt;
            if (!query || typeof query !== 'string' || query.trim() === '') {
                return;
            }

            // Search for relevant memories
            const memories = await client.search(query);

            if (memories.length === 0) {
                client.debug('No relevant memories found');
                return;
            }

            // Limit to configured max memories
            const maxMemories = config.maxMemories || 10;
            const relevantMemories = memories.slice(0, maxMemories);

            // Format memories for injection
            const contextString = relevantMemories
                .map((m: any, i: number) => {
                    const sanitized = m.content?.replace(/</g, '&lt;').replace(/>/g, '&gt;');
                    return sanitized ? `[Memory ${i + 1}]: ${sanitized}` : null;
                })
                .filter(Boolean)
                .join('\n');

            client.debug('Found memories to inject', {
                memoriesFound: memories.length,
                memoriesUsed: relevantMemories.length,
            });

            api.logger.info(
                `[Alchemyst] Providing ${relevantMemories.length} memories for context prepending`
            );

            // Alchemyst contract: return prependContext to inject into the turn
            return {
                prependContext: `Previous conversation context (for reference only):\n${contextString}\n\n`
            };
        } catch (error) {
            api.logger.error('[Alchemyst] Failed to recall context:', error);
            // Return nothing to continue without memory context if retrieval fails
            return;
        }
    });

    api.logger.info('[Alchemyst] Registered auto-recall hook (before_agent_start)');
}
