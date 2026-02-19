/**
 * TypeScript type definitions for OpenClaw Alchemyst plugin
 */

// Re-export types from aisdk
export type {
    AlchemystTools,
    ContextTools,
    MemoryTools,
    AddToContextResult,
    SearchContextResult,
    DeleteContextResult,
    AddToMemoryResult,
    DeleteMemoryResult,
} from '@alchemystai/aisdk';

// OpenClaw plugin configuration
export interface AlchemystConfig {
    apiKey?: string;
    baseUrl?: string;

    // Memory retrieval settings
    withMemory?: boolean;
    similarityThreshold?: number;
    minimumSimilarityThreshold?: number;
    maxMemories?: number;
    scope?: 'internal' | 'external';

    // Storage settings
    contextType?: 'resource' | 'conversation' | 'instruction';

    // Advanced options
    metadata?: Record<string, unknown> & {
        groupName?: string[];
        version?: string;
    };

    // Debug mode
    debug?: boolean;
}

// OpenClaw API types (these would normally come from @openclaw/types or similar)
export interface OpenClawPluginApi {
    registerTool: (tool: any) => void;
    on: (event: string, handler: (...args: any[]) => any | Promise<any>) => void;
    registerCommand: (command: any) => void;
    config: any;
    logger: {
        info: (message: string, ...args: any[]) => void;
        error: (message: string, ...args: any[]) => void;
        warn: (message: string, ...args: any[]) => void;
        debug: (message: string, ...args: any[]) => void;
    };
}

export interface OpenClawPlugin {
    id: string;
    name: string;
    kind: 'memory' | 'tool' | 'integration';
    register: (api: OpenClawPluginApi) => void;
}

// Event context types
export interface AgentContext {
    sessionId: string;
    userId?: string;
    messages: Array<{
        role: 'user' | 'assistant' | 'system';
        content: string;
    }>;
    metadata?: Record<string, unknown>;
}
