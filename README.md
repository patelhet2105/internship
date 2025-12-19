# Weather App (Simple Proxy)

A small demonstration weather application that proxies requests to OpenWeatherMap using a Node.js server and a static frontend.

## Features
- Get current weather by city name
- Units selection (metric/imperial)
- Small server prevents exposing the API key in the frontend

## Getting started

1) Copy `.env.example` to `.env` and set your OpenWeatherMap API key:

```powershell
cp .env.example .env
# Edit the file to add OPENWEATHERMAP_API_KEY
notepad .env
```

2) Install dependencies and run:

```powershell
cd "c:\Het  tybca\weather-app"
npm install
npm start
```

3) Open `http://localhost:3000` in your browser.

## Notes & Security
- Keep your API key secret. Do not embed it in client-side code for production.
- This server is a simple demo and not production hardened. For production, use secure secrets store and rate limiting.

## Example API
- The server provides `/api/weather?q=CityName&units=metric` which the frontend uses.

## Optional: Integrate an LLM (e.g., Raptor mini (Preview))

You can optionally add a step to generate natural-language summaries of the weather using an LLM. This example assumes the provider you use makes the `Raptor mini (Preview)` model available via their API — check your provider documentation for the exact model name and status.

High-level steps:
1. Ensure you have access to the model in your provider account. Preview or Early Access models often require a user or org enablement step in the provider portal.
2. In the server (or a backend function), call the model endpoint to generate summaries or answer follow-up questions. Keep your model API key in environment variables.
3. Add an endpoint (`/api/describe-weather`) that calls the LLM with your weather data and returns the LLM result to the frontend.

Example (Node.js using axios + OpenAI-like API):
```js
// POST /api/describe-weather
const response = await axios.post('https://api.openai.com/v1/chat/completions', {
	model: 'raptor-mini-preview',
	messages: [
		{ role: 'system', content: 'You are an assistant that concisely summarizes weather.' },
		{ role: 'user', content: `Weather data: ${JSON.stringify(weatherData)}. Provide a short human-friendly summary.` }
	]
}, { headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` } });

const summary = response.data.choices[0].message.content;
res.json({ summary });
```

Notes & Security:
- Make sure your environment/store has the correct API key.
- Enabling a preview model like Raptor mini at an organization level may require admin access. The steps below are general guidance — consult your provider's documentation or the portals (OpenAI dashboard, Azure Portal, etc.) for exact steps.

General steps to enable Raptor mini for all clients (provider-dependent):
1. Sign in to the provider (e.g., OpenAI or Azure OpenAI).
2. If applicable, request access or accept preview program terms for the `Raptor mini (Preview)` model.
3. In an admin area or deployments section, create or deploy a model instance (for Azure, create a model deployment with a name).
4. Update clients or your applications to use the new model name or deployment name (set in config or environment variables).
5. Update permissions/role assignments so clients in your org can call the model, and monitor usage to avoid hitting rate limits.

### Example: Environment variables & configuration

- `LLM_PROVIDER` — set to `openai` or `azure`.
- `RAPTOR_MODEL` — e.g. `raptor-mini-preview` (for OpenAI) or your Azure deployment name.
- `OPENAI_API_KEY` — your OpenAI API key (if using `LLM_PROVIDER=openai`).
- `AZURE_OPENAI_ENDPOINT` and `AZURE_OPENAI_KEY` — Azure OpenAI endpoint and key (if using Azure).

Example `.env` additions:

```
# For OpenAI usage
LLM_PROVIDER=openai
RAPTOR_MODEL=raptor-mini-preview
OPENAI_API_KEY=sk-....

# Or for Azure OpenAI
LLM_PROVIDER=azure
AZURE_OPENAI_ENDPOINT=https://my-azure-openai-resource.openai.azure.com
AZURE_OPENAI_KEY=...
AZURE_OPENAI_DEPLOYMENT=my-raptor-deployment
```

### How to enable the model for "all clients"
"All clients" is org or app-level and depends on your provider:

- For OpenAI: request or enable access for the model in the OpenAI dashboard (often a preview requires explicit access). Once approved, update your server and client environment/configuration to point to the model.
- For Azure: create a deployment for the model in the Azure OpenAI resource and give clients permission to use it. Then update your application to use the deployment name in the request URL.
- For custom apps: set a shared environment variable or configuration that all instances reference (e.g., set `RAPTOR_MODEL` and update all client/server instances to read it).

If you want, I can help implement the client/server config changes to use Raptor mini across your project deployments.


## License
MIT
