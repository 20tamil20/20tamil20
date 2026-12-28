import { useMemo, useState } from "react";
import "./ResearchPilot.css";

const services = [
  { id: "latex", name: "LaTeX Formatting", price: 30, group: "Formatting", detail: "Format a research manuscript using a LaTeX template and supplied author guidelines." },
  { id: "standard-format", name: "Standard Academic Formatting", price: 15, group: "Formatting", detail: "Format manuscripts, theses and conference papers using a selected academic style." },
  { id: "plagiarism-ai", name: "Plagiarism + AI Checking", price: 6, group: "Checking", detail: "A screening workflow using an approved provider. Reports require careful interpretation." },
  { id: "idea-check", name: "Research Idea Checking", price: 8, group: "Research Planning", detail: "Preliminary assessment of clarity, scope, feasibility and available supporting literature." },
  { id: "idea-formulation", name: "Research Idea Formulation", price: 10, group: "Research Planning", detail: "Develop a focused research direction, problem statement and initial objectives." },
  { id: "literature", name: "Literature Review Checking", price: 15, group: "Research Evaluation", detail: "Assess coverage, synthesis, critical comparison, citation support and research-gap logic." },
  { id: "methodology", name: "Methodology Checking", price: 15, group: "Research Evaluation", detail: "Review design, sampling, datasets, methods, reproducibility and evaluation alignment." },
  { id: "results", name: "Results Checking", price: 15, group: "Research Evaluation", detail: "Check consistency between tables, figures, metrics, statistical tests and written claims." },
  { id: "discussion", name: "Discussion Strength & Improvement", price: 15, group: "Research Evaluation", detail: "Assess interpretation, comparison with prior work, limitations and contribution claims." },
];

const evaluationIds = ["literature", "methodology", "results", "discussion"];
const formats = ["IEEE", "APA 7th Edition", "MLA", "Chicago", "Harvard", "Springer", "Elsevier", "Thesis / Dissertation", "Conference Paper", "Journal-specific template"];
const domains = ["Computer Science & AI", "Engineering & Technology", "Medical & Health Sciences", "Life Sciences & Biotechnology", "Mathematics & Physical Sciences", "Commerce & Management", "Social Sciences & Humanities", "Agriculture & Environment"];

const money = (value) => `$${value}`;

function renderAnswerInline(value) {
  const parts = String(value).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function ServiceCard({ service, onSelect }) {
  return (
    <article className="rp-service-card">
      <div className="rp-service-top"><span>{service.group}</span><strong>{money(service.price)}</strong></div>
      <h3>{service.name}</h3>
      <p>{service.detail}</p>
      <button type="button" className="rp-button rp-button-light" onClick={() => onSelect(service)}>View service details</button>
    </article>
  );
}

export default function ResearchPilot({ onReturnToUniverse }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [activeStage, setActiveStage] = useState(null);
  const [stageInput, setStageInput] = useState("");
  const [stageOutput, setStageOutput] = useState("");
  const [stageLoading, setStageLoading] = useState(false);
  const [stageError, setStageError] = useState("");
  const [stageCitations, setStageCitations] = useState([]);
  const [stageMessages, setStageMessages] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [domain, setDomain] = useState(domains[0]);
  const [indexFilter, setIndexFilter] = useState("Scopus or SCIE");
  const [format, setFormat] = useState(formats[0]);
  const [feePreference, setFeePreference] = useState("No mandatory APC");
  const [selectedServices, setSelectedServices] = useState([]);
  const [journalSearch, setJournalSearch] = useState(null);
  const [notice, setNotice] = useState("");
  const [accountMode, setAccountMode] = useState(null);
  const [accountMessage, setAccountMessage] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");

  const evaluationTotal = useMemo(
    () => services.filter((service) => evaluationIds.includes(service.id)).reduce((sum, service) => sum + service.price, 0),
    []
  );

  const openService = (service) => {
    setSelectedService(service);
    setNotice("");
  };

  const addService = (service, chosenFormat = format) => {
    setSelectedServices((current) => {
      const existing = current.filter((item) => item.id !== service.id);
      return [...existing, { ...service, chosenFormat }];
    });
    setNotice(`${service.name} added to your request summary. This is saved only in the current browser session.`);
  };

  const addEvaluationPackage = () => {
    const packageServices = services.filter((service) => evaluationIds.includes(service.id));
    setSelectedServices((current) => {
      const withoutEvaluation = current.filter((item) => !evaluationIds.includes(item.id) && item.id !== "standard-format");
      return [...withoutEvaluation, ...packageServices.map((service) => ({ ...service, chosenFormat: "Not applicable" })), { ...services.find((service) => service.id === "standard-format"), chosenFormat: format, includedGift: true }];
    });
    setNotice("The $50 evaluation package and free standard formatting gift have been added to your session request.");
  };

  const removeService = (serviceId) => {
    setSelectedServices((current) => current.filter((item) => item.id !== serviceId));
    setNotice("The service was removed from your session request.");
  };

  const requestTotal = selectedServices.reduce((sum, item) => sum + (item.includedGift ? 0 : item.price), 0);
  const hasCompleteEvaluation = evaluationIds.every((id) => selectedServices.some((item) => item.id === id));
  const displayedTotal = hasCompleteEvaluation ? requestTotal - evaluationTotal + 50 : requestTotal;

  const openWhatsApp = () => {
    const lines = selectedServices.length
      ? selectedServices.map((item) => `- ${item.name}: ${item.includedGift ? "Complimentary" : money(item.price)} (${item.chosenFormat})`).join("\n")
      : "I would like information about SARA research services.";
    const message = `Hello SARA ResearchPilot, I need research support.\n${lines}\nEstimated service total: ${money(displayedTotal)}\nPlease share the next steps.`;
    window.open(`https://wa.me/918668100785?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const submitAccountForm = (event) => {
    event.preventDefault();
    setAccountMessage(accountMode === "register"
      ? "Registration form validated in this prototype. Account creation is not active until secure backend authentication is connected."
      : "Login is not active yet. Secure account authentication must be connected before sign-in can work.");
  };


  const generateStageAnswer = async () => {
    if (!activeStage || !stageInput.trim() || stageLoading) return;
    const question = stageInput.trim();
    setStageLoading(true);
    setStageError("");
    setStageOutput("");
    setStageCitations([]);

    try {
      const endpoint = import.meta.env.VITE_RESEARCH_ASSISTANT_URL || "/api/research-assistant";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: activeStage.title,
          stageNumber: activeStage.number,
          question,
          history: stageMessages.slice(-12),
          audience: "research scholar",
          responseStyle: "clear, structured, detailed, practical",
          includeWebSearch: true
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || data.message || `Assistant service returned ${response.status}.`);
      const answer = data.answer || data.content || data.message;
      if (!answer) throw new Error("The AI service returned an empty answer.");
      const answerText = typeof answer === "string" ? answer : JSON.stringify(answer, null, 2);
      setStageOutput(answerText);
      setStageCitations(Array.isArray(data.citations) ? data.citations : []);
      setStageMessages((current) => [
        ...current,
        { role: "user", content: question },
        { role: "assistant", content: answerText }
      ].slice(-16));
      setStageInput("");
    } catch (error) {
      setStageError(error.message || "SARA could not connect to the AI service. Please try again.");
    } finally {
      setStageLoading(false);
    }
  };

  const prepareJournalSearch = () => {
    setJournalSearch({ domain, indexFilter, feePreference });
    setNotice("Your journal search criteria are ready. Live journal matching is not connected yet.");
  };

  return (
    <section className="research-pilot rp-standalone" id="researchpilot">
      <div className="rp-shell">
        <div className="rp-global-nav">
          <button type="button" onClick={onReturnToUniverse}>AI TOOLS · 90 TOOLS →</button>
          <div><button type="button" onClick={() => { setAccountMode("login"); setAccountMessage(""); }}>Login</button><button type="button" className="rp-nav-register" onClick={() => { setAccountMode("register"); setAccountMessage(""); }}>Register</button><a href="https://wa.me/918668100785?text=Hello%20SARA%20ResearchPilot%2C%20I%20need%20research%20support." target="_blank" rel="noopener noreferrer" className="rp-nav-whatsapp" aria-label="WhatsApp support" title="WhatsApp support"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.2A12.5 12.5 0 0 0 5.2 22l-1.6 6 6.2-1.6A12.5 12.5 0 1 0 16 3.2Zm0 22.5a10 10 0 0 1-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A10 10 0 1 1 16 25.7Zm5.5-7.5c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.2 8.2 0 0 1-2.4-1.5 9 9 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6s0-.4 0-.6-.7-1.7-1-2.3c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.2-1.2 2.8 1.2 3.2 1.4 3.4 2.4 3.7 5.8 5c.8.3 1.4.5 1.9.6.8.2 1.5.2 2 .1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4s-.3-.2-.6-.4Z"/></svg></a></div>
        </div>
        <header className="rp-hero">
          <div className="rp-brandline"><span className="rp-mark">✦</span><span>AI UNIVERSE <i> / </i> SARA ResearchPilot</span></div>
          <div className="rp-hero-grid">
            <div>
              <span className="rp-eyebrow">YOUR A TO Z RESEARCH HELPER</span>
              <h2>Research with clarity.<br /><em>Publish with confidence.</em></h2>
              <p>Explore research ideas, strengthen manuscripts, discover journals and prepare academic documents in one research workspace.</p>
              <div className="rp-hero-actions">
                <button className="rp-button rp-button-primary" onClick={() => setActiveTab("services")}>Explore research services</button>
                <button className="rp-button rp-button-outline" onClick={() => setActiveTab("journals")}>Explore journal finder</button>
              </div>
              <small className="rp-powered">Powered by ST Research Consultancy</small>
            </div>
            <div className="rp-hero-orbit" aria-hidden="true">
              <div className="rp-orbit-ring ring-a" /><div className="rp-orbit-ring ring-b" />
              <div className="rp-orbit-core"><span>✦</span><b>SARA</b><small>RESEARCHPILOT</small></div>
              <span className="rp-orbit-chip chip-a">Ideas</span><span className="rp-orbit-chip chip-b">Methods</span><span className="rp-orbit-chip chip-c">Journals</span>
            </div>
          </div>
        </header>

        <nav className="rp-tabs" aria-label="ResearchPilot sections">
          {[["overview","Overview"],["services","Services & Pricing"],["journals","Journal Finder"],["rewards","Research Rewards"]].map(([id, label]) => (
            <button key={id} className={activeTab === id ? "active" : ""} onClick={() => { setActiveTab(id); setSelectedService(null); }}>{label}</button>
          ))}
        </nav>

        {activeTab === "overview" && (
          <div className="rp-content">
            <div className="rp-section-heading"><span className="rp-eyebrow">THE COMPLETE RESEARCH JOURNEY</span><h2>From first idea to final manuscript</h2><p>Research support organised around the stages researchers actually work through.</p></div>
            <div className="rp-journey-grid">
              {[
                ["01","Discover","Topic selection, idea formulation, preliminary novelty and research-gap exploration."],
                ["02","Explore","Literature discovery, source comparison, review structure and evidence synthesis."],
                ["03","Plan","Problem formulation, objectives, hypotheses, research design and methodology."],
                ["04","Implement","Dataset discovery, coding guidance, experiments and reproducibility support."],
                ["05","Evaluate","Literature, methodology, results and discussion quality assessments."],
                ["06","Prepare","Academic writing, LaTeX, standard formatting and reference checks."],
                ["07","Validate","Similarity screening, AI-writing indicators and citation/DOI verification."],
                ["08","Publish","Scopus/SCIE journal discovery, publication fees and timeline intelligence."]
              ].map(([number, title, description]) => <button type="button" className="rp-journey-card rp-journey-button" key={number} onClick={() => { setActiveStage({ number, title, description }); setStageInput(""); setStageOutput(""); setStageError(""); setStageCitations([]); setStageMessages([]); }}><span>{number}</span><h3>{title}</h3><p>{description}</p><strong>Open workspace →</strong></button>)}
            </div>
            {activeStage && <section className="rp-stage-workspace" aria-live="polite">
              <button type="button" className="rp-stage-back" onClick={() => { setActiveStage(null); setStageOutput(""); setStageError(""); setStageCitations([]); setStageMessages([]); }}>← Back to research journey</button>
              <span className="rp-eyebrow">STAGE {activeStage.number} · INTERACTIVE WORKSPACE</span>
              <h2>{activeStage.title}</h2><p>{activeStage.description}</p>
              <label htmlFor="rp-stage-input">Describe your research topic, question or current work</label>
              <textarea id="rp-stage-input" rows="5" value={stageInput} onChange={(event) => setStageInput(event.target.value)} placeholder="Enter your research topic and relevant details..." />
              <button type="button" className="rp-button rp-button-primary rp-ask-button" disabled={!stageInput.trim() || stageLoading} onClick={generateStageAnswer}>
                {stageLoading ? "Preparing your answer..." : `Ask SARA about ${activeStage.title} →`}
              </button>
              {stageLoading && <div className="rp-thinking"><span className="rp-thinking-dot" /><span className="rp-thinking-dot" /><span className="rp-thinking-dot" /> SARA is preparing a structured research response...</div>}
              {stageError && <div className="rp-connection-note" role="status">{stageError}</div>}
              {stageOutput && <div className="rp-chat-answer" aria-live="polite">
                <div className="rp-chat-answer-head"><span className="rp-assistant-avatar">✦</span><div><strong>SARA Research Assistant</strong><small>Research guidance · {activeStage.title}</small></div><span className="rp-answer-status">Response</span></div>
                <div className="rp-chat-answer-body">{stageOutput.split("\n").map((line, index) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div className="rp-answer-spacer" key={index} />;
                  if (/^#{1,3}\s/.test(trimmed)) return <h4 key={index}>{renderAnswerInline(trimmed.replace(/^#{1,3}\s*/, ""))}</h4>;
                  if (/^(Suggested .*workflow:|Research guidance|Key considerations|Recommended next steps|Next step:)/i.test(trimmed)) return <h4 key={index}>{renderAnswerInline(trimmed)}</h4>;
                  if (/^\d+[.)]\s/.test(trimmed)) return <div className="rp-answer-point" key={index}><span>{trimmed.match(/^\d+/)[0]}</span><p>{renderAnswerInline(trimmed.replace(/^\d+[.)]\s*/, ""))}</p></div>;
                  if (/^[-•*]\s/.test(trimmed)) return <p className="rp-answer-bullet" key={index}>{renderAnswerInline(trimmed.replace(/^[-•*]\s*/, ""))}</p>;
                  return <p key={index}>{renderAnswerInline(trimmed)}</p>;
                })}</div>
                {stageCitations.length > 0 && <div className="rp-source-list">
                  <h4>Sources and references</h4>
                  {stageCitations.map((source, index) => <a key={`${source.url}-${index}`} href={source.url} target="_blank" rel="noopener noreferrer">
                    <span>{index + 1}</span><div><strong>{source.title || source.url}</strong><small>{source.domain || (() => { try { return new URL(source.url).hostname; } catch { return source.url; } })()}</small></div><b>↗</b>
                  </a>)}
                </div>}
                <div className="rp-chat-answer-foot"><span>Review and verify recommendations before using them in academic work.</span><button type="button" className="rp-button rp-button-light" onClick={() => navigator.clipboard?.writeText(stageOutput)}>Copy answer</button></div>
              </div>}
              {activeStage.title === "Implement" && <div className="rp-implementation-contact"><p>Need dataset preparation, coding, model implementation or experiment support? Contact the research support team directly.</p><a href="https://wa.me/918668100785?text=Hello%20SARA%2C%20I%20need%20research%20implementation%20support." target="_blank" rel="noopener noreferrer" aria-label="Contact SARA on WhatsApp" title="WhatsApp implementation support"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.2A12.5 12.5 0 0 0 5.2 22l-1.6 6 6.2-1.6A12.5 12.5 0 1 0 16 3.2Zm0 22.5a10 10 0 0 1-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A10 10 0 1 1 16 25.7Zm5.5-7.5c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.2 8.2 0 0 1-2.4-1.5 9 9 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6s0-.4 0-.6-.7-1.7-1-2.3c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.2-1.2 2.8 1.2 3.2 1.4 3.4 2.4 3.7 5.8 5c.8.3 1.4.5 1.9.6.8.2 1.5.2 2 .1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4s-.3-.2-.6-.4Z"/></svg></a></div>}
              <small className="rp-stage-disclaimer">SARA can use live web sources when connected. Verify important research claims and original publications before citing them; AI output does not establish novelty or replace expert review.</small>
            </section>}
            <div className="rp-feature-strip"><div><strong>9</strong><span>Research services</span></div><div><strong>4</strong><span>Evaluation components</span></div><div><strong>A–Z</strong><span>Research lifecycle</span></div><div><strong>Web + App</strong><span>Shared-platform ready</span></div></div>
          </div>
        )}

        {activeTab === "services" && (
          <div className="rp-content">
            <div className="rp-section-heading"><span className="rp-eyebrow">TRANSPARENT SERVICE PRICING</span><h2>Choose the support you need</h2><p>Purchase individual services or choose the complete four-part research evaluation.</p></div>
            <div className="rp-package-card">
              <div><span className="rp-package-tag">COMPLETE RESEARCH EVALUATION</span><h3>Four-component manuscript assessment</h3><p>Literature review + methodology + results + discussion assessment.</p><small>Individual total: {money(evaluationTotal)}</small></div>
              <div className="rp-package-price"><strong>$50</strong><span>Save $10 + free formatting</span><button className="rp-button rp-button-primary" onClick={addEvaluationPackage}>Add package</button></div>
            </div>
            <div className="rp-service-grid">{services.map((service) => <ServiceCard key={service.id} service={service} onSelect={openService} />)}</div>
            <div className="rp-format-box"><div><span className="rp-eyebrow">FORMATTING OPTIONS</span><h3>Academic formatting standards</h3><p>Choose the target style when requesting standard formatting.</p></div><div className="rp-format-chips">{formats.map((item) => <span key={item}>{item}</span>)}</div></div>
            {selectedService && <div className="rp-detail-panel"><button className="rp-close" onClick={() => setSelectedService(null)} aria-label="Close">×</button><span className="rp-eyebrow">SERVICE DETAILS</span><h3>{selectedService.name} <b>{money(selectedService.price)}</b></h3><p>{selectedService.detail}</p><label htmlFor="rp-format-select">Preferred format (where applicable)</label><select id="rp-format-select" value={format} onChange={(event) => setFormat(event.target.value)}>{formats.map((item) => <option key={item}>{item}</option>)}</select><button className="rp-button rp-button-primary" onClick={() => { addService(selectedService, format); setSelectedService(null); }}>Add to request</button></div>}
            {selectedServices.length > 0 && <section className="rp-request-summary" aria-live="polite">
              <div className="rp-request-heading"><div><span className="rp-eyebrow">YOUR SESSION REQUEST</span><h3>Selected research services</h3></div><strong>{money(displayedTotal)}</strong></div>
              <ul>{selectedServices.map((item) => <li key={item.id}><div><b>{item.name}</b><small>{item.includedGift ? "Complimentary package gift" : money(item.price)} · {item.chosenFormat}</small></div><button type="button" onClick={() => removeService(item.id)} aria-label={`Remove ${item.name}`}>Remove</button></li>)}</ul>
              {hasCompleteEvaluation && <p className="rp-package-confirm">Four-component evaluation package applied at $50. Standard academic formatting is included free.</p>}
              <p className="rp-session-note">Demo only: this request is held in page memory and will clear when the page is refreshed. No order or payment has been submitted.</p>
            </section>}
            {notice && <p className="rp-notice" role="status">{notice}</p>}
            <p className="rp-disclaimer">Prices are proposed service prices in USD. Exact deliverables, manuscript length limits, turnaround times, taxes and payment terms must be published before checkout is enabled. Similarity scores and AI-writing indicators are screening signals, not definitive proof of plagiarism or AI authorship.</p>
          </div>
        )}

        {activeTab === "journals" && (
          <div className="rp-content">
            <div className="rp-section-heading"><span className="rp-eyebrow">JOURNAL PUBLICATION INTELLIGENCE</span><h2>Find journals across disciplines</h2><p>Plan a journal search using indexing, domain, publication charges and timeline criteria.</p></div>
            <div className="rp-journal-search">
              <div className="rp-field"><label htmlFor="rp-domain">Academic domain</label><select id="rp-domain" value={domain} onChange={(event) => setDomain(event.target.value)}>{domains.map((item) => <option key={item}>{item}</option>)}</select></div>
              <div className="rp-field"><label htmlFor="rp-index">Indexing preference</label><select id="rp-index" value={indexFilter} onChange={(event) => setIndexFilter(event.target.value)}>{["Scopus or SCIE","Scopus only","SCIE only","Both Scopus and SCIE"].map((item) => <option key={item}>{item}</option>)}</select></div>
              <div className="rp-field"><label htmlFor="rp-fee">Publication fee preference</label><select id="rp-fee" value={feePreference} onChange={(event) => setFeePreference(event.target.value)}><option>No mandatory APC</option><option>Any fee structure</option><option>Open access options</option></select></div>
              <button className="rp-button rp-button-primary" onClick={prepareJournalSearch}>Prepare journal search</button>
            </div>
            <div className="rp-journal-info-grid">
              <article><span>01</span><h3>Current indexing status</h3><p>Verify active Scopus source coverage and SCIE inclusion against official source records, including coverage years.</p></article>
              <article><span>02</span><h3>Publication charges</h3><p>Distinguish no mandatory APC, optional open-access charges, submission fees and other publication costs.</p></article>
              <article><span>03</span><h3>Publication timeline</h3><p>Display first-decision, peer-review and acceptance-to-publication estimates with source and last-checked date.</p></article>
              <article><span>04</span><h3>Monthly change report</h3><p>Track additions, removals, fee changes and publisher timeline updates. Do not treat estimates as guarantees.</p></article>
            </div>
            <div className="rp-selected-summary"><strong>Current criteria:</strong> {domain} · {indexFilter} · {feePreference}<p>No live journal results are shown yet. This preview does not claim that any journal is currently indexed or free to publish.</p></div>
            {journalSearch && <div className="rp-journal-ready" role="status"><span className="rp-eyebrow">SEARCH CRITERIA PREPARED</span><h3>{journalSearch.domain}</h3><p><b>Indexing:</b> {journalSearch.indexFilter}</p><p><b>Publication fees:</b> {journalSearch.feePreference}</p><small>These criteria are ready for a future verified journal database connection. No journal records have been invented or retrieved.</small></div>}
            {notice && <p className="rp-notice" role="status">{notice}</p>}
          </div>
        )}

        {activeTab === "rewards" && (
          <div className="rp-content">
            <div className="rp-section-heading"><span className="rp-eyebrow">SARA RESEARCH REWARDS</span><h2>Good research deserves a little extra</h2><p>A loyalty and referral programme designed to work across the website and future mobile app.</p></div>
            <div className="rp-reward-grid">
              <article><span className="rp-reward-icon">🎁</span><h3>Combined package gift</h3><strong>Free standard formatting</strong><p>Complimentary standard academic formatting with the $50 complete research evaluation package.</p></article>
              <article><span className="rp-reward-icon">✦</span><h3>Repeat researcher</h3><strong>One free component assessment</strong><p>Proposed reward after a second qualifying completed purchase.</p></article>
              <article><span className="rp-reward-icon">↗</span><h3>Refer a researcher</h3><strong>One free component assessment</strong><p>Proposed reward after a referred researcher completes their first qualifying paid purchase.</p></article>
              <article><span className="rp-reward-icon">◷</span><h3>Active researcher surprise</h3><strong>One free component assessment</strong><p>Proposed after three hours of accumulated active use, with a 30-day reward limit and idle-time exclusions.</p></article>
            </div>
            <div className="rp-reward-note"><strong>Designed for website + app:</strong> Rewards must be tied to one verified account and managed by a shared backend. This screen is a preview; it does not yet track usage, referrals, purchases or issue rewards.</div>
          </div>
        )}
        {selectedServices.length > 0 && <div className="rp-request-actions"><button type="button" className="rp-button rp-button-primary" onClick={openWhatsApp}>Send service request via WhatsApp</button><small>WhatsApp opens with your selected services and estimated total. No payment is taken on this page.</small></div>}
        <footer className="rp-footer"><span>AI UNIVERSE · SARA ResearchPilot</span><span>Research. Discover. Innovate.</span><small>Powered by ST Research Consultancy</small><a className="rp-footer-whatsapp" href="https://wa.me/918668100785?text=Hello%20SARA%20ResearchPilot%2C%20I%20need%20research%20support." target="_blank" rel="noopener noreferrer" aria-label="WhatsApp support" title="WhatsApp support">☏</a></footer>
        {accountMode && <div className="rp-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountMode(null); }}><section className="rp-account-modal" role="dialog" aria-modal="true" aria-labelledby="rp-account-title"><button className="rp-close" type="button" onClick={() => setAccountMode(null)} aria-label="Close">×</button><span className="rp-eyebrow">SARA RESEARCHPILOT ACCOUNT</span><h2 id="rp-account-title">{accountMode === "register" ? "Create your researcher account" : "Welcome back"}</h2><p>{accountMode === "register" ? "Register interest and prepare your researcher profile." : "Sign-in will be enabled after secure authentication is connected."}</p><form onSubmit={submitAccountForm}>{accountMode === "register" && <label>Full name<input required value={accountName} onChange={(event) => setAccountName(event.target.value)} placeholder="Your name" /></label>}<label>Email address<input type="email" required value={accountEmail} onChange={(event) => setAccountEmail(event.target.value)} placeholder="name@example.com" /></label><label>Password<input type="password" required minLength="8" value={accountPassword} onChange={(event) => setAccountPassword(event.target.value)} placeholder="At least 8 characters" /></label><button className="rp-button rp-button-primary" type="submit">{accountMode === "register" ? "Continue registration" : "Sign in"}</button></form>{accountMessage && <p className="rp-account-message" role="status">{accountMessage}</p>}<small>Prototype only: do not use a real password here. No credentials are saved or transmitted.</small><button className="rp-account-switch" type="button" onClick={() => { setAccountMode(accountMode === "register" ? "login" : "register"); setAccountMessage(""); }}>{accountMode === "register" ? "Already registered? Login" : "New researcher? Register"}</button></section></div>}
      </div>
    </section>
  );
}
