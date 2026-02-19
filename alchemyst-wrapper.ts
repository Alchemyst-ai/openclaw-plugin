import 'dotenv/config';
import { openai } from "@ai-sdk/openai";
import { generateText, streamText } from "ai";
import { withAlchemyst } from "@alchemystai/aisdk";

// ── Config ────────────────────────────────────────────────────────────────────
const ALCHEMYST_API_KEY = (process.env.ALCHEMYST_API_KEY || process.env.ALCHEMYST_AI_API_KEY || "") as string;

if (!ALCHEMYST_API_KEY) {
    console.warn("ALCHEMYST_API_KEY is not set. Alchemyst memory features will not function correctly.");
}

/**
 * Note: Alchemyst requires an API key. 
 * In OpenClaw, this should be set in ~/.openclaw/.env
 */

// ── Wrapped AI functions ──────────────────────────────────────────────────────

/**
 * generateText wrapped with Alchemyst context memory.
 * Use this for single-turn, non-streaming responses.
 */
export const generateTextWithMemory = withAlchemyst(generateText, {
    apiKey: ALCHEMYST_API_KEY,
});

/**
 * streamText wrapped with Alchemyst context memory.
 * Use this for streaming responses (real-time output).
 */
export const streamTextWithMemory = withAlchemyst(streamText as any, {
    apiKey: ALCHEMYST_API_KEY,
});

// ── Helper: run a prompt with full Alchemyst memory ──────────────────────────

interface AlchemystQueryOptions {
    prompt: string;
    userId: string;      // e.g. the Telegram user ID or OpenClaw agent ID
    sessionId: string;   // e.g. the channel + conversation identifier
    systemPrompt?: string;
    model?: any;
}

export async function queryWithMemory({
    prompt,
    userId,
    sessionId,
    systemPrompt,
    model = openai("gpt-4o"),
}: AlchemystQueryOptions): Promise<string> {
    try {
        const result = await (generateTextWithMemory as any)({
            model,
            prompt,
            system: systemPrompt,
            userId,
            sessionId,
        });

        return result.text;
    } catch (err) {
        console.error('[Alchemyst] Memory-enhanced call failed, falling back:', err);
        const result = await generateText({
            model: model as any,
            prompt,
            system: systemPrompt,
        });
        return result.text;
    }
}

// ── Example: Streaming response ───────────────────────────────────────────────

export async function streamWithMemory({
    prompt,
    userId,
    sessionId,
    systemPrompt,
    model = openai("gpt-4o"),
}: AlchemystQueryOptions) {
    const result = await streamTextWithMemory({
        model,
        prompt,
        system: systemPrompt,
        userId,
        sessionId,
    } as any);

    return result; // caller iterates result.textStream
}
