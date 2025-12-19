require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.OPENWEATHERMAP_API_KEY;
if (!API_KEY) {
  console.warn('WARNING: OPENWEATHERMAP_API_KEY environment variable not set. See .env.example');
}

// Serve static files (index.html + app.js)
app.use(express.static(path.join(__dirname, 'public')));

// Proxy endpoint for current weather
// Example: GET /api/weather?q=London&units=metric
app.get('/api/weather', async (req, res) => {
  try {
    const { q, units = 'metric' } = req.query;
    if (!q) return res.status(400).json({ error: 'Missing q (city) query param' });
    const url = `https://api.openweathermap.org/data/2.5/weather`;
    const params = {
      q,
      units,
      appid: API_KEY,
    };
    const response = await axios.get(url, { params });
    // Return only the data the frontend needs
    return res.json(response.data);
  } catch (err) {
    console.error('Error fetching weather:', err.message || err);
    return res.status(500).json({ error: 'Error fetching weather' });
  }
});

// Optional: Describe the weather using an LLM (model configurable in .env)
// POST /api/describe-weather with { q: 'City' } will fetch the weather and then call an LLM
app.post('/api/describe-weather', async (req, res) => {
  try {
    const city = req.body.q || req.query.q;
    if (!city) return res.status(400).json({ error: 'Missing q (city) parameter in body or query' });

    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather`;
    const weatherResp = await axios.get(weatherUrl, { params: { q: city, appid: API_KEY } });
    const weatherData = weatherResp.data;

    // LLM provider configuration
    const provider = process.env.LLM_PROVIDER || 'openai'; // 'openai' or 'azure'
    const model = process.env.RAPTOR_MODEL || 'raptor-mini-preview';

    let llmResponse;
    const prompt = `Summarize the following weather data in one or two sentences for a user: ${JSON.stringify(weatherData)}`;

    if (provider === 'openai') {
      // Using the OpenAI REST API (chat/completions path)
      const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
      if (!OPENAI_API_KEY) return res.status(500).json({ error: 'Missing OPENAI_API_KEY in .env' });
      const payload = {
        model,
        messages: [
          { role: 'system', content: 'You are a helpful assistant that summarizes weather data.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 150,
      };
      const headers = { Authorization: `Bearer ${OPENAI_API_KEY}` };
      llmResponse = await axios.post('https://api.openai.com/v1/chat/completions', payload, { headers });
      const summary = llmResponse.data?.choices?.[0]?.message?.content || '';
      return res.json({ summary, weatherData });
    } else if (provider === 'azure') {
      // Azure OpenAI - requires endpoint & key and deployment name
      const AZ_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT;
      const AZ_KEY = process.env.AZURE_OPENAI_KEY;
      const AZ_DEPLOYMENT = process.env.AZURE_OPENAI_DEPLOYMENT || model;
      if (!AZ_ENDPOINT || !AZ_KEY) return res.status(500).json({ error: 'Missing Azure OpenAI env variables' });
      const url = `${AZ_ENDPOINT}/openai/deployments/${AZ_DEPLOYMENT}/chat/completions?api-version=2023-11-15-preview`;
      const payload = { messages: [
        { role: 'system', content: 'You are a helpful assistant that summarizes weather data.' },
        { role: 'user', content: prompt }
      ], max_tokens: 150 };
      const headers = { 'api-key': AZ_KEY };
      llmResponse = await axios.post(url, payload, { headers });
      const summary = llmResponse.data?.choices?.[0]?.message?.content || '';
      return res.json({ summary, weatherData });
    } else {
      return res.status(400).json({ error: 'Unknown LLM_PROVIDER. Use openai or azure' });
    }
  } catch (err) {
    console.error('Error describing weather:', (err && err.message) || err);
    return res.status(500).json({ error: 'Failed to describe weather' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Weather app server running on http://localhost:${PORT}`));
