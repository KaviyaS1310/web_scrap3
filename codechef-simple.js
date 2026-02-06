const axios = require('axios');
const cheerio = require('cheerio');

async function scrapeCodeChef(username, rateLimiter) {
    if (!username) return { solved: 0, rating: 0, stars: 0, contests: 0 };
    
    await rateLimiter.wait();
    
    try {
        console.log(`🔍 Scraping CodeChef for: ${username}`);
        
        const url = `https://www.codechef.com/users/${username}`;
        const response = await axios.get(url, {
            timeout: 30000,
            maxRedirects: 5,
            validateStatus: (status) => status < 500,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Connection': 'keep-alive'
            }
        });

        if (response.status === 404) {
            console.log(`👤 CodeChef user not found: ${username}`);
            return { solved: 0, rating: 0, stars: 0, contests: 0 };
        }

        if (response.status !== 200) {
            console.log(`⚠️  CodeChef returned status ${response.status} for ${username}`);
            return { solved: 0, rating: 0, stars: 0, contests: 0 };
        }

        const $ = cheerio.load(response.data);
        
        // Extract rating
        let rating = 0;
        let stars = 0;
        const ratingElem = $('.rating-number');
        if (ratingElem.length) {
            const ratingText = ratingElem.text().trim();
            const ratingMatch = ratingText.match(/\d+/);
            if (ratingMatch) {
                rating = parseInt(ratingMatch[0]);
                stars = getStars(rating);
            }
        }

        // Extract problems solved
        let solved = 0;
        const problemSection = $('section.rating-data-section.problems-solved');
        if (problemSection.length) {
            const h5Elements = problemSection.find('h5');
            h5Elements.each((i, elem) => {
                const nextP = $(elem).next('p');
                if (nextP.length) {
                    const problemSpans = nextP.find('span[style*="font-size: 12px"]');
                    solved += problemSpans.length;
                }
            });
        }

        // Extract contests participated
        let contests = 0;
        if (problemSection.length) {
            const h5Elements = problemSection.find('h5');
            contests = h5Elements.length;
        }

        console.log(`✅ CodeChef data for ${username}: ${solved} problems, ${rating} rating, ${contests} contests`);

        return {
            solved,
            rating,
            stars,
            contests
        };

    } catch (error) {
        if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
            console.log(`⏱️  CodeChef timeout for ${username}, returning zeros`);
        } else if (error.response?.status === 404) {
            console.log(`👤 CodeChef user not found: ${username}`);
        } else if (error.code === 'ECONNRESET' || error.message.includes('aborted')) {
            console.log(`🔌 CodeChef connection issue for ${username}, returning zeros`);
        } else {
            console.log(`❌ CodeChef error for ${username}: ${error.message}`);
        }
        return { solved: 0, rating: 0, stars: 0, contests: 0 };
    }
}

function getStars(rating) {
    if (rating >= 2500) return 7;
    if (rating >= 2200) return 6;
    if (rating >= 2000) return 5;
    if (rating >= 1800) return 4;
    if (rating >= 1600) return 3;
    if (rating >= 1400) return 2;
    return 1;
}

module.exports = { scrapeCodeChef };
