const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
app.use(cors());

// A more reliable way to fetch results
app.get('/search', async (req, res) => {
    const query = req.query.q;
    if (!query) return res.status(400).json({ error: "No query provided" });

    // Searching specifically within the legal domain index
    const searchUrl = `https://www.google.com/search?q=site:saflii.org+${encodeURIComponent(query)}`;

    try {
        const { data } = await axios.get(searchUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
            }
        });

        const $ = cheerio.load(data);
        const results = [];

        // Updated selectors to match Google's current structure better
        $('div.g').each((i, el) => {
            const title = $(el).find('h3').text();
            const link = $(el).find('a').attr('href');
            const snippet = $(el).find('div[style*="-webkit-line-clamp"]').text() || $(el).find('.VwiC3b').text();

            if (title && link && link.includes('saflii.org')) {
                results.push({ title, link, snippet });
            }
        });

        res.json({ results });
    } catch (error) {
        console.error("Scraping Error:", error.message);
        res.status(500).json({ error: "Backend failed to fetch data" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Kaulela Backend live on port ${PORT}`));