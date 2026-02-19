/**
 * Auto-capture hook - stores conversations after AI turns
 */

import type { AlchemystClient } from '../client';
import type { AgentContext, OpenClawPluginApi } from '../types';

export function registerCaptureHook(api: OpenClawPluginApi, client: AlchemystClient) {
    api.on('agent_end', async (context: AgentContext) => {
        try {
            const config = client.getConfig();

            // OpenClaw does not pass sessionId in agent_end — use a stable fallback
            const sessionId = context.sessionId
                || (context as any).session?.id
                || (context as any).runId
                || (context as any).id
                || 'openclaw-default';

            // Extract the last user and assistant messages
            const messages = context.messages || [];
            const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
            const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');

            if (!lastUserMessage || !lastAssistantMessage) {
                client.debug('No complete user-assistant exchange to capture');
                return;
            }

            // Store the conversation turn in memory
            const timestamp = new Date().toISOString();
            const groupName = [
                ...(Array.isArray(config.metadata?.groupName) ? config.metadata.groupName : []),
                sessionId,
            ].filter((v): v is string => typeof v === 'string' && v.trim() !== '');

            const sharedMetadata = {
                userId: context.userId,
                sessionId: sessionId,
                contextType: config.contextType || 'conversation',
                scope: config.scope || 'internal',
                appSource: 'openclaw',
                groupName,
                ...config.metadata,
                ...context.metadata,
            };

            const ts = Date.now();
            await client.addMemory({
                sessionId: sessionId,
                contents: [
                    {
                        content: `[user:] ${lastUserMessage.content}`,
                        metadata: {
                            role: 'user',
                            source: 'user',
                            type: 'message',
                            messageId: `msg-user-${ts}`,
                            timestamp,
                            ...sharedMetadata,
                        },
                    },
                    {
                        content: `[assistant:] ${lastAssistantMessage.content}`,
                        metadata: {
                            role: 'assistant',
                            source: 'assistant',
                            type: 'message',
                            messageId: `msg-assistant-${ts + 1}`,
                            timestamp,
                            ...sharedMetadata,
                        },
                    },
                ],
            });

            client.debug('Captured conversation turn', {
                sessionId: sessionId,
                userMessageLength: lastUserMessage.content.length,
                assistantMessageLength: lastAssistantMessage.content.length,
            });

            api.logger.info(`[Alchemyst] Captured conversation for session ${sessionId}`);
        } catch (error) {
            api.logger.error('[Alchemyst] Failed to capture conversation:', error);
        }
    });

    api.logger.info('[Alchemyst] Registered auto-capture hook (agent_end)');
}
