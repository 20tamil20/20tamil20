# SARA ResearchPilot – OpenAI + live web search setup

This version includes a server-side API route at `api/research-assistant.js`. It calls the OpenAI Responses API and enables the hosted `web_search` tool. The browser never receives the OpenAI API key.

## 1. Add your OpenAI API key

Create an API key in the OpenAI developer platform:
https://platform.openai.com/api-keys

The API account needs API billing/credits and access to the selected model. ChatGPT subscriptions and API billing are separate.

### Local testing on Windows PowerShell

In the project folder, run:

```powershell
$env:OPENAI_API_KEY="your_actual_api_key"
$env:OPENAI_MODEL="gpt-6.3-astra"
npm install
npm install -g vercel
vercel dev
```

Open the local URL printed by `vercel dev`. Use `vercel dev` rather than `npm run dev` because Vite's development server alone does not execute Vercel serverless functions.

Do not paste your API key into React code, `src/`, `VITE_*` variables, GitHub, or a public chat.

## 2. Deploy to Vercel

1. Push this project to a private GitHub repository or import the project into Vercel.
2. In Vercel, open **Project → Settings → Environment Variables**.
3. Add `OPENAI_API_KEY` with your real API key.
4. Add `OPENAI_MODEL` with `gpt-6.3-astra` (or another model enabled for your API account).
5. Apply the variables to Production and Preview as required.
6. Redeploy the project after saving the variables.

Vercel automatically deploys `api/research-assistant.js` as `/api/research-assistant`.

## 3. What is now implemented

- Actual OpenAI Responses API request from the server.
- Hosted live web search for research questions.
- Source extraction and clickable source links in SARA's answer panel.
- Stage-aware academic research instructions for Discover, Explore, Plan, Implement, Evaluate, Prepare, Validate and Publish.
- Conversation context for follow-up questions within the active stage.
- Server-side API key handling; no secret in the frontend bundle.
- Clear error messages instead of silently showing generic hard-coded workflow text.

## 4. Test it

Open **Discover** and ask:

> Display two segmentation models for lung CT images. Compare U-Net and Attention U-Net, explain their architectures, strengths and limitations, recommend evaluation metrics, and provide recent scholarly references with working links.

SARA should generate a specific answer and show its web sources underneath. Then ask a follow-up question in the same stage to test conversation context.

## 5. Important operational notes

- Each answer uses OpenAI API usage and web-search tool usage; charges may apply. Set spending limits/alerts in your API account.
- `gpt-6.3-astra` is the default model in this project. Change `OPENAI_MODEL` in Vercel settings if your API account uses a different supported model.
- This is a single-user/session prototype endpoint. Before opening it to the public, add authentication, per-user rate limits, abuse protection, usage quotas and monitoring.
- Web search is used for current research and source verification, but it does not guarantee exhaustive literature coverage. Check the original paper or publisher page before citing it.
