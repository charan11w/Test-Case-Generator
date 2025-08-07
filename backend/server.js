const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const FRONTEND_URL = 'http://localhost:5173';

// Step 1: Redirect user to GitHub login
app.get('/github/login', (req, res) => {
  const redirectUri = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&scope=repo`;
  res.redirect(redirectUri);
});

// Step 2: GitHub redirects here with ?code=xyz
app.get('/github/callback', async (req, res) => {
  const { code } = req.query;
  try {
    const tokenRes = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        code,
      },
      { headers: { Accept: 'application/json' } }
    );

    const accessToken = tokenRes.data.access_token;
    res.redirect(`${FRONTEND_URL}?token=${accessToken}`);
  } catch (err) {
    res.status(500).send('GitHub OAuth failed');
  }
});

// Step 3: Use token to fetch user repos
app.get('/github/repos', async (req, res) => {
  const token = req.headers.authorization;
  try {
    const result = await axios.get('https://api.github.com/user/repos', {
      headers: { Authorization: `token ${token}` },
    });
    res.json(result.data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch repos' });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
