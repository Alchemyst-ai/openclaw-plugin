/**
 * Alchemyst SDK client wrapper for OpenClaw
 */

import 'dotenv/config';
import { AlchemystAI } from '@alchemystai/sdk';
import type { AlchemystConfig } from './types';

export class AlchemystClient {
    private client: AlchemystAI;
    private config: AlchemystConfig;

    constructor(config: AlchemystConfig) {
        const apiKey = config.apiKey || process.env.ALCHEMYST_API_KEY;

        if (!apiKey) {
            throw new Error(
                'Alchemyst API key is required. Set ALCHEMYST_API_KEY environment variable, or provide it in config.'
            );
        }

        this.config = {
            similarityThreshold: 0.7,
            minimumSimilarityThreshold: 0.5,
            maxMemories: 10,
            scope: 'internal',
            contextType: 'conversation',
            withMemory: true,
            debug: false,
            ...config,
        };

        this.client = new AlchemystAI({
            apiKey,
            ...(config.baseUrl ? { baseUrl: config.baseUrl } : {}),
        });
    }

    /**
     * Search for relevant context and memories
     */
    async search(query: string, options?: {
        similarity_threshold?: number;
        minimum_similarity_threshold?: number;
        scope?: 'internal' | 'external';
    }) {
        const response = await this.client.v1.context.search({
            query,
            similarity_threshold: options?.similarity_threshold ?? this.config.similarityThreshold ?? 0.7,
            minimum_similarity_threshold: options?.minimum_similarity_threshold ?? this.config.minimumSimilarityThreshold ?? 0.5,
            scope: options?.scope ?? this.config.scope,
        });

        return response.contexts || [];
    }

    async store(documents: Array<{ content: string; metadata?: Record<string, unknown> }>, options?: {
        source?: string;
        context_type?: 'resource' | 'conversation' | 'instruction';
        scope?: 'internal' | 'external';
    }) {
        // Map documents to the format expected by the Alchemyst API
        // Per-document metadata must be strings and at the top level of the document object
        const apiDocuments = documents.map(doc => {
            const document: any = { content: doc.content };
            if (doc.metadata) {
                Object.entries(doc.metadata).forEach(([key, value]) => {
                    document[key] = String(value);
                });
            }
            return document;
        });

        await this.client.v1.context.add({
            documents: apiDocuments,
            source: options?.source || 'openclaw',
            context_type: options?.context_type || this.config.contextType || 'conversation',
            scope: options?.scope || this.config.scope || 'internal',
            metadata: {
                ...this.config.metadata,
            },
        });
    }

    /**
     * Add to memory storage
     */
    async addMemory(params: {
        sessionId: string;
        contents: Array<{
            content: string;
            metadata?: Record<string, unknown>;
        }>;
    }) {
        await this.client.v1.context.memory.add(params);
    }

    /**
     * Delete memory by ID
     */
    async deleteMemory(params: {
        memoryId: string;
        organization_id: string;
        user_id?: string;
    }) {
        await this.client.v1.context.memory.delete({
            memoryId: params.memoryId,
            organization_id: params.organization_id,
            user_id: params.user_id ?? undefined,
        });
    }

    /**
     * Delete context by source
     */
    async deleteContext(params: {
        source: string;
        organization_id: string;
        user_id?: string;
    }) {
        await this.client.v1.context.delete({
            ...params,
            by_doc: true,
            by_id: false,
        });
    }

    /**
     * Get configuration
     */
    getConfig(): AlchemystConfig {
        return { ...this.config };
    }

    /**
     * Log debug message if debug mode is enabled
     */
    debug(message: string, ...args: any[]) {
        if (this.config.debug) {
            console.log(`[Alchemyst] ${message}`, ...args);
        }
    }
}

