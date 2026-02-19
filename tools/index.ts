/**
 * Tools adapter - maps aisdk tools to OpenClaw format
 */

import { alchemystTools } from '@alchemystai/aisdk';
import { zodToJsonSchema as convertZodToJsonSchema } from 'zod-to-json-schema';
import type { OpenClawPluginApi } from '../types';

/**
 * Convert Zod schema to JSON Schema for OpenClaw
 */
function zodToJsonSchema(zodSchema: any): any {
    try {
        if (zodSchema && typeof zodSchema === 'object') {
            const converted = convertZodToJsonSchema(zodSchema) as any;
            // Ensure properties exists
            if (converted.type === 'object' && !converted.properties) {
                converted.properties = {};
            }
            return converted;
        }
    } catch (e) {
        console.warn('[Alchemyst] Failed to convert Zod schema to JSON Schema, using fallback', e);
    }
    return { type: 'object', properties: {} };
}

/**
 * Register Alchemyst tools with OpenClaw
 */
export function registerTools(api: OpenClawPluginApi, apiKey: string) {
    const tools = alchemystTools({
        apiKey,
        withContext: true,
        withMemory: true,
    });

    const toolMappings = [
        { from: 'search_context', to: 'alchemyst_search', desc: 'Search stored context documents in Alchemyst AI' },
        { from: 'add_to_context', to: 'alchemyst_store', desc: 'Add context documents to Alchemyst AI' },
        { from: 'delete_context', to: 'alchemyst_forget_context', desc: 'Delete context data from Alchemyst AI' },
        { from: 'add_to_memory', to: 'alchemyst_remember', desc: 'Add memory context data to Alchemyst AI' },
        { from: 'delete_memory', to: 'alchemyst_forget_memory', desc: 'Delete memory context data from Alchemyst AI' },
    ];

    toolMappings.forEach(mapping => {
        if (mapping.from in tools) {
            const tool = tools[mapping.from as keyof typeof tools];

            api.registerTool({
                name: mapping.to,
                description: tool.description || mapping.desc,
                parameters: zodToJsonSchema((tool as any).inputSchema),
                execute: tool.execute,
            });
        }
    });

    api.logger.info(`[Alchemyst] Registered ${toolMappings.length} tools`);
}
