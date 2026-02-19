/**
 * OpenClaw Plugin for Alchemyst AI
 * 
 * This plugin integrates Alchemyst AI's context and memory capabilities with OpenClaw,
 * providing automatic context recall, conversation capture, and AI tools for memory management.
 */

import 'dotenv/config';
import { AlchemystClient } from './client';
import { registerTools } from './tools/index';
import { registerCaptureHook } from './hooks/capture';
import { registerRecallHook } from './hooks/recall';
import { registerSlashCommands } from './commands/slash';
import { registerCliCommands } from './commands/cli';
import type { OpenClawPlugin, OpenClawPluginApi, AlchemystConfig } from './types';

/**
 * Main plugin export
 */
const plugin: OpenClawPlugin = {
    id: 'openclaw-alchemyst',
    name: 'OpenClaw Alchemyst',
    kind: 'memory',

    register(api: OpenClawPluginApi) {
        api.logger.info('[Alchemyst] Initializing plugin...');

        // Get configuration from OpenClaw config or environment
        const config: AlchemystConfig = {
            apiKey: api.config?.apiKey || process.env.ALCHEMYST_API_KEY,
            baseUrl: api.config?.baseUrl,
            withMemory: api.config?.withMemory ?? true,
            similarityThreshold: api.config?.similarityThreshold ?? 0.7,
            minimumSimilarityThreshold: api.config?.minimumSimilarityThreshold ?? 0.5,
            maxMemories: api.config?.maxMemories ?? 10,
            scope: api.config?.scope ?? 'internal',
            contextType: api.config?.contextType ?? 'conversation',
            metadata: api.config?.metadata,
            debug: api.config?.debug ?? false,
        };

        // Validate API key
        if (!config.apiKey) {
            throw new Error(
                'Alchemyst API key is required. Set ALCHEMYST_API_KEY environment variable, ' +
                'or configure it in openclaw.json under plugins.alchemyst-memory.config.apiKey'
            );
        }

        // Initialize client
        const client = new AlchemystClient(config);
        api.logger.info('[Alchemyst] Client initialized');

        // Register components
        try {
            // Register AI tools (reusing from aisdk)
            registerTools(api, config.apiKey);

            // Register lifecycle hooks
            registerRecallHook(api, client);
            registerCaptureHook(api, client);

            // Register user commands
            registerSlashCommands(api, client);
            registerCliCommands(api, client);

            api.logger.info('[Alchemyst] Plugin registered successfully ✓');

            if (config.debug) {
                api.logger.debug('[Alchemyst] Configuration:', {
                    withMemory: config.withMemory,
                    similarityThreshold: config.similarityThreshold,
                    maxMemories: config.maxMemories,
                    scope: config.scope,
                });
            }
        } catch (error) {
            api.logger.error('[Alchemyst] Failed to register plugin:', error);
            throw error;
        }
    },
};

export default plugin;
