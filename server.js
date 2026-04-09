const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
app.use(cors());

const PORT = 3000;

app.get('/search', async (req, res) => {
    const userQuery = req.query.q;
    // SAFLII's internal search URL
    const safliiUrl = `https://www.google.com/search?q=site:saflii.org+${encodeURIComponent(userQuery)}`;

    try {
        // We use a "User-Agent" so the request looks like it's coming from a browser
        const { data } = await axios.get(safliiUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        const $ = cheerio.load(data);
        const results = [];

        // This picks out the search results from the Google/SAFLII index
        $('div.g').each((i, el) => {
            const title = $(el).find('h3').text();
            const link = $(el).find('a').attr('href');
            const snippet = $(el).find('.VwiC3b').text();

            if (title && link) {
                results.push({ title, link, snippet });
            }
        });

        res.json({ results });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch cases' });
    }
});

app.listen(PORT, () => {
    console.log(`Kaulela Backend running at http://localhost:${PORT}`);
});