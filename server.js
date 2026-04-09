const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
app.use(cors());

app.get('/search', async (req, res) => {
    const query = req.query.q;
    if (!query) return res.status(400).json({ error: "No query provided" });

    // Searching SAFLII directly to avoid Google's anti-bot blockers!
    const safliiUrl = `http://www.saflii.org/cgi-bin/sinosrch.cgi?query=${encodeURIComponent(query)}`;

    try {
        const { data } = await axios.get(safliiUrl);
        const $ = cheerio.load(data);
        const results = [];

        // Scrape SAFLII's native search results
        $('li').each((i, el) => {
            const titleElement = $(el).find('a').first();
            const title = titleElement.text().trim();
            let link = titleElement.attr('href');

            if (title && link) {
                // Ensure the link is a full URL
                if (!link.startsWith('http')) {
                    link = 'http://www.saflii.org' + link;
                }
                results.push({ 
                    title: title, 
                    link: link, 
                    snippet: 'Click to view the full judgment document.' 
                });
            }
        });

        // Filter out any empty results or weird links
        const cleanResults = results.filter(r => r.link.includes('/cases/'));

        res.json({ results: cleanResults });
    } catch (error) {
        console.error("Backend Error:", error.message);
        // We catch the error so the server doesn't crash entirely
        res.status(500).json({ error: "Failed to connect to SAFLII database." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Kaulela Backend live on port ${PORT}`));