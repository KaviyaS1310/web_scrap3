const { scrapeCodeChef } = require('./codechef-simple');
const { RateLimiter } = require('./scraper');

// Test with a known CodeChef user
async function testCodeChef() {
    console.log('🧪 Testing CodeChef scraper...\n');
    
    const rateLimiter = {
        wait: async () => new Promise(resolve => setTimeout(resolve, 1000))
    };
    
    // Test with a known user from the sample output
    const testUsername = 'gennady.korotkevich';
    
    console.log(`Testing with username: ${testUsername}`);
    const result = await scrapeCodeChef(testUsername, rateLimiter);
    
    console.log('\n✅ Result:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.solved > 0 || result.rating > 0) {
        console.log('\n✅ CodeChef scraper is working!');
    } else {
        console.log('\n⚠️  No data found, but scraper executed without errors');
    }
}

testCodeChef().catch(console.error);
