import { queryWithMemory } from './alchemyst-wrapper';
import dotenv from 'dotenv';
import path from 'path';

// Load .env explicitly
dotenv.config({ path: path.join(process.cwd(), '.env') });

async function runLiveTest() {
    const userId = "tester-123";
    const sessionId = `test-session-${Date.now()}`;

    console.log(`🚀 Starting live test (Session: ${sessionId})`);

    // Step 1: Tell Alchemyst a unique fact
    const fact = "My favorite unusual fruit is a purple Mangosteen.";
    console.log(`\nStep 1: Storing fact: "${fact}"`);

    const response1 = await queryWithMemory({
        prompt: `Hello! Just so you know, ${fact}`,
        userId,
        sessionId,
    });

    console.log(`Assistant Response 1: ${response1}`);

    // Wait a bit for memory ingestion
    console.log("\nWaiting 2 seconds for memory ingestion...");
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 2: Ask about the fact in a "new" query (semantically similar)
    console.log("\nStep 2: Testing recall...");
    const recallQuery = "What was that unusual fruit I mentioned earlier?";

    const response2 = await queryWithMemory({
        prompt: recallQuery,
        userId,
        // We use the same sessionId to ensure we're looking at the right context, 
        // but Alchemyst should retrieve it even if it's a new turn.
        sessionId,
    });

    console.log(`Assistant Response 2: ${response2}`);

    if (response2.toLowerCase().includes("mangosteen")) {
        console.log("\n✅ SUCCESS: Alchemyst successfully recalled the fact!");
    } else {
        console.log("\n❌ FAILURE: Alchemyst did not recall the fact. See response above.");
    }
}

runLiveTest().catch(err => {
    console.error("Test failed with error:", err);
    process.exit(1);
});
