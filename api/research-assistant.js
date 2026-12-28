const MAX_QUESTION_LENGTH = 12000;
const MAX_HISTORY_ITEMS = 16;

function safeText(value, maxLength = 12000) {
  return typeof value === "string" ? value.slice(0, maxLength) : "";
}

function extractSources(response) {
  const collected = [];
  const seen = new Set();

  const add = (item) => {
    if (!item || typeof item.url !== "string" || !/^https?:\/\//i.test(item.url)) return;
    if (seen.has(item.url)) return;
    seen.add(item.url);
    let domain = "";
    try { domain = new URL(item.url).hostname.replace(/^www\./, ""); } catch {}
    collected.push({
      title: safeText(item.title, 300) || item.url,
      url: item.url,
      domain
    });
  };

  for (const outputItem of response.output || []) {
    if (outputItem.type === "web_search_call") {
      for (const source of outputItem.action?.sources || []) add(source);
    }
    for (const contentItem of outputItem.content || []) {
      for (const annotation of contentItem.annotations || []) {
        if (annotation.type === "url_citation") add(annotation);
      }
    }
  }
  return collected.slice(0, 20);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({
      error: "SARA's OpenAI service is not configured. Add OPENAI_API_KEY to your server environment and redeploy."
    });
  }

  const body = req.body || {};
  const question = safeText(body.question, MAX_QUESTION_LENGTH).trim();
  const stage = safeText(body.stage, 80).trim() || "Research";
  const stageNumber = safeText(body.stageNumber, 8).trim();
  const history = Array.isArray(body.history) ? body.history.slice(-MAX_HISTORY_ITEMS) : [];
  const includeWebSearch = body.includeWebSearch !== false;

  if (!question) return res.status(400).json({ error: "Please enter a research question." });
  if (safeText(body.question, MAX_QUESTION_LENGTH + 1).length > MAX_QUESTION_LENGTH) {
    return res.status(413).json({ error: "Your question is too long. Please shorten it and try again." });
  }

  const safeHistory = history
    .filter((item) => item && ["user", "assistant"].includes(item.role))
    .map((item) => ({
      role: item.role,
      content: safeText(item.content, 8000)
    }))
    .filter((item) => item.content.trim());

  const instructions = `You are SARA ResearchPilot, an expert academic research assistant supporting research scholars, faculty members and postgraduate students.

Current research lifecycle stage: ${stageNumber} ${stage}.

Answer the user's actual question directly. Do not replace the requested answer with a generic workflow or checklist. Provide useful, specific, well-organized and sufficiently detailed explanations. Use clear headings, concise paragraphs, numbered steps, bullet points and comparison tables where appropriate. Explain technical terms when useful. Adapt the answer to the research lifecycle stage, but answer cross-stage questions too.

For research topics, methods, datasets, models, algorithms, journals, publication policies, indexing, fees, current literature or claims that may change, use live web search. Prefer primary scholarly and authoritative sources such as publisher pages, journal pages, DOI/Crossref records, PubMed, IEEE, ACM, Springer, Elsevier, official indexing services and institutional repositories. Cite sources actually consulted. Never invent papers, authors, journal metrics, indexing status, fees, DOIs, URLs or publication timelines. If evidence is uncertain or unavailable, say so explicitly. Distinguish established facts from suggestions and your own analysis.

When asked to compare models or methods, explain each option, typical use cases, strengths, limitations and a fair evaluation plan. Do not claim one model is superior without evidence. For medical/biomedical research, distinguish research information from clinical advice.

Return a readable answer in Markdown. Include a short practical next step when it helps.`;

  const input = [
    ...safeHistory,
    { role: "user", content: `Research stage: ${stage}\n\nQuestion: ${question}` }
  ];

  const payload = {
    model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
    instructions,
    input,
    max_output_tokens: 2200
  };

  if (includeWebSearch) {
    payload.tools = [{ type: "web_search", search_context_size: "high" }];
    payload.tool_choice = "required";
    payload.include = ["web_search_call.action.sources"];
    payload.max_tool_calls = 4;
  }

  try {
    const apiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(90000)
    });

    const responseData = await apiResponse.json().catch(() => ({}));
    if (!apiResponse.ok) {
      const providerMessage = responseData.error?.message || "The OpenAI API request failed.";
      const status = apiResponse.status === 429 ? 429 : 502;
      return res.status(status).json({
        error: apiResponse.status === 401
          ? "OpenAI rejected the API key. Check OPENAI_API_KEY in your server environment."
          : providerMessage
      });
    }

    const answer = responseData.output_text || (responseData.output || [])
      .filter((item) => item.type === "message")
      .flatMap((item) => item.content || [])
      .filter((item) => item.type === "output_text")
      .map((item) => item.text || "")
      .join("\n");
    if (!answer.trim()) {
      return res.status(502).json({ error: "The AI service returned no text. Please try again." });
    }

    return res.status(200).json({
      answer,
      citations: extractSources(responseData),
      model: payload.model,
      searchedWeb: includeWebSearch,
      responseId: responseData.id || null
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return res.status(504).json({
      error: timedOut
        ? "The research request took too long. Please try again with a shorter question."
        : "SARA could not reach the OpenAI service. Check the deployment and server logs, then try again."
    });
  }
}
