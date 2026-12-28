
import { useMemo, useState } from "react";
import "./App.css";
import ResearchPilot from "./ResearchPilot.jsx";

const categories = [
  { name: "AI Chatbots", icon: "💬", description: "Explore intelligent AI assistants for everyday tasks." },
  { name: "Image Generation", icon: "🎨", description: "Create images, artwork and visual designs using AI." },
  { name: "Writing & Content", icon: "✍️", description: "Improve writing, generate content and edit text." },
  { name: "Coding & Development", icon: "💻", description: "Build, debug and develop applications with AI." },
  { name: "Research & Education", icon: "📚", description: "Discover AI-powered research and learning tools." },
  { name: "Audio & Video", icon: "🎬", description: "Create audio, music, videos and voice content." },
  { name: "Data & Analytics", icon: "📊", description: "Analyse data and generate useful insights." },
  { name: "Productivity", icon: "⚡", description: "Automate tasks and improve your workflow." },
  { name: "Presentations & Slides", icon: "📽️", description: "Create professional presentations using AI." }
];

const toolGroups = {
  "AI Chatbots": [
    ["ChatGPT", "OpenAI", "AI assistant for writing, learning, research and problem-solving.", "https://chatgpt.com/"],
    ["Gemini", "Google", "Google AI assistant for questions, creativity and productivity.", "https://gemini.google.com/"],
    ["Claude", "Anthropic", "AI assistant for writing, analysis and complex tasks.", "https://claude.ai/"],
    ["Microsoft Copilot", "Microsoft", "AI assistant integrated with Microsoft services.", "https://copilot.microsoft.com/"],
    ["Poe", "Quora", "Explore and interact with different AI models.", "https://poe.com/"],
    ["DeepSeek", "DeepSeek", "AI assistant for reasoning, coding and general questions.", "https://www.deepseek.com/"],
    ["Mistral Le Chat", "Mistral AI", "Conversational AI assistant from Mistral AI.", "https://chat.mistral.ai/"],
    ["Grok", "xAI", "Conversational AI assistant with reasoning and search features.", "https://grok.com/"],
    ["HuggingChat", "Hugging Face", "Open-source AI chatbot experience.", "https://huggingface.co/chat/"],
    ["You.com", "You.com", "AI-powered search and conversational assistant.", "https://you.com/"]
  ],
  "Image Generation": [
    ["Midjourney", "Midjourney", "Generate artistic images from text prompts.", "https://www.midjourney.com/"],
    ["Adobe Firefly", "Adobe", "Generate and edit images using generative AI.", "https://firefly.adobe.com/"],
    ["Leonardo AI", "Leonardo", "Create AI artwork, images and visual assets.", "https://leonardo.ai/"],
    ["Ideogram", "Ideogram", "Generate images with a focus on text and design.", "https://ideogram.ai/"],
    ["Recraft", "Recraft", "Create vector graphics, illustrations and designs.", "https://www.recraft.ai/"],
    ["FLUX", "Black Forest Labs", "AI image generation models for visual creation.", "https://blackforestlabs.ai/"],
    ["Playground", "Playground", "Create and edit AI-generated images.", "https://playground.com/"],
    ["DreamStudio", "Stability AI", "Create images using Stable Diffusion technology.", "https://dreamstudio.ai/"],
    ["NightCafe", "NightCafe Studio", "Create AI artwork using different models.", "https://nightcafe.studio/"],
    ["Craiyon", "Craiyon", "Generate images from text descriptions.", "https://www.craiyon.com/"]
  ],
  "Writing & Content": [
    ["Grammarly", "Grammarly", "Improve grammar, clarity, tone and writing quality.", "https://www.grammarly.com/"],
    ["QuillBot", "QuillBot", "Paraphrase, summarise and improve written content.", "https://quillbot.com/"],
    ["Wordtune", "Wordtune", "Rewrite sentences and improve written communication.", "https://www.wordtune.com/"],
    ["Jasper", "Jasper AI", "AI-assisted marketing and content creation.", "https://www.jasper.ai/"],
    ["Writesonic", "Writesonic", "Generate articles, marketing content and copy.", "https://writesonic.com/"],
    ["Copy.ai", "Copy.ai", "Create marketing copy and business content.", "https://www.copy.ai/"],
    ["Rytr", "Rytr", "AI writing assistant for different content formats.", "https://rytr.me/"],
    ["Sudowrite", "Sudowrite", "AI writing assistance for creative storytelling.", "https://www.sudowrite.com/"],
    ["ProWritingAid", "ProWritingAid", "Writing analysis, grammar and style improvement.", "https://prowritingaid.com/"],
    ["HyperWrite", "HyperWrite", "AI-powered writing and productivity assistance.", "https://www.hyperwriteai.com/"]
  ],
  "Coding & Development": [
    ["GitHub Copilot", "GitHub", "AI coding assistant for software development.", "https://github.com/features/copilot"],
    ["Cursor", "Anysphere", "AI-powered code editor for software developers.", "https://cursor.com/"],
    ["Windsurf", "Codeium", "AI-powered development environment and coding assistant.", "https://windsurf.com/"],
    ["Replit", "Replit", "Build, run and deploy applications online.", "https://replit.com/"],
    ["Amazon Q Developer", "Amazon Web Services", "AI assistant for software development on AWS.", "https://aws.amazon.com/q/developer/"],
    ["Tabnine", "Tabnine", "AI code completion and development assistance.", "https://www.tabnine.com/"],
    ["Sourcegraph Cody", "Sourcegraph", "AI coding assistant for understanding codebases.", "https://sourcegraph.com/cody"],
    ["Continue", "Continue", "Open-source AI coding assistant for developers.", "https://www.continue.dev/"],
    ["Aider", "Aider", "AI pair programming tool for editing code repositories.", "https://aider.chat/"],
    ["v0", "Vercel", "Generate user interfaces and web applications using AI.", "https://v0.app/"]
  ],
  "Research & Education": [
    ["Consensus", "Consensus", "Find research evidence from scientific publications.", "https://consensus.app/"],
    ["Elicit", "Elicit", "AI research assistant for literature reviews.", "https://elicit.com/"],
    ["ResearchRabbit", "ResearchRabbit", "Discover related research papers and authors.", "https://www.researchrabbit.ai/"],
    ["SciSpace", "SciSpace", "Understand scientific papers and research documents.", "https://scispace.com/"],
    ["Semantic Scholar", "Allen Institute for AI", "Search and discover scientific research papers.", "https://www.semanticscholar.org/"],
    ["Connected Papers", "Connected Papers", "Visualise relationships between academic papers.", "https://www.connectedpapers.com/"],
    ["Scite", "Scite", "Explore citation contexts and scientific evidence.", "https://scite.ai/"],
    ["Litmaps", "Litmaps", "Discover and visualise academic literature.", "https://www.litmaps.com/"],
    ["Inciteful", "Inciteful", "Explore connections between research publications.", "https://inciteful.xyz/"],
    ["Undermind", "Undermind", "AI-powered scientific literature search.", "https://www.undermind.ai/"]
  ],
  "Audio & Video": [
    ["ElevenLabs", "ElevenLabs", "AI voice generation and text-to-speech technology.", "https://elevenlabs.io/"],
    ["Runway", "Runway", "Create and edit videos using generative AI.", "https://runwayml.com/"],
    ["Synthesia", "Synthesia", "Create AI avatar videos and presentations.", "https://www.synthesia.io/"],
    ["HeyGen", "HeyGen", "Generate videos using AI avatars and voice technology.", "https://www.heygen.com/"],
    ["Descript", "Descript", "Edit audio and video using text-based tools.", "https://www.descript.com/"],
    ["Suno", "Suno", "Generate music and songs using AI.", "https://suno.com/"],
    ["Udio", "Udio", "Create AI-generated music and audio.", "https://www.udio.com/"],
    ["Pika", "Pika", "Generate creative videos using AI.", "https://pika.art/"],
    ["Luma AI", "Luma AI", "Create AI-generated video and visual content.", "https://lumalabs.ai/"],
    ["VEED", "VEED", "Online video editing with AI-powered features.", "https://www.veed.io/"]
  ],
  "Data & Analytics": [
    ["Julius AI", "Julius AI", "Analyse datasets and create visualisations using AI.", "https://julius.ai/"],
    ["ChatGPT Data Analysis", "OpenAI", "Analyse uploaded datasets and generate insights.", "https://chatgpt.com/"],
    ["Power BI", "Microsoft", "Business intelligence and interactive data visualisation.", "https://www.microsoft.com/en-us/power-platform/products/power-bi"],
    ["Tableau", "Salesforce", "Explore data through interactive visual analytics.", "https://www.tableau.com/"],
    ["Polymer", "Polymer", "Transform spreadsheets into interactive dashboards.", "https://www.polymersearch.com/"],
    ["Obviously AI", "Obviously AI", "No-code predictive analytics and machine learning.", "https://www.obviously.ai/"],
    ["DataRobot", "DataRobot", "Enterprise AI and automated machine learning.", "https://www.datarobot.com/"],
    ["Hex", "Hex Technologies", "Collaborative data science and analytics workspace.", "https://hex.tech/"],
    ["Deepnote", "Deepnote", "Collaborative notebooks for data science.", "https://deepnote.com/"],
    ["Akkio", "Akkio", "AI-powered predictive analytics and data modelling.", "https://www.akkio.com/"]
  ],
  "Productivity": [
    ["Notion AI", "Notion", "AI assistance for notes, documents and workflows.", "https://www.notion.com/product/ai"],
    ["Zapier", "Zapier", "Automate tasks by connecting different applications.", "https://zapier.com/"],
    ["Make", "Make", "Visual automation platform for connecting applications.", "https://www.make.com/"],
    ["n8n", "n8n", "Workflow automation with AI integration capabilities.", "https://n8n.io/"],
    ["Motion", "Motion", "AI-assisted scheduling and task management.", "https://www.usemotion.com/"],
    ["Reclaim AI", "Reclaim", "Smart calendar scheduling and time management.", "https://reclaim.ai/"],
    ["ClickUp AI", "ClickUp", "AI-powered project and task management.", "https://clickup.com/ai"],
    ["Otter.ai", "Otter.ai", "Transcribe and summarise meetings using AI.", "https://otter.ai/"],
    ["Fireflies.ai", "Fireflies.ai", "Record, transcribe and analyse meetings.", "https://fireflies.ai/"],
    ["Taskade", "Taskade", "AI-powered task management and collaboration.", "https://www.taskade.com/"]
  ],
  "Presentations & Slides": [
    ["Gamma", "Gamma", "Create presentations and visual documents using AI.", "https://gamma.app/"],
    ["Beautiful.ai", "Beautiful.ai", "Design professional presentations with AI assistance.", "https://www.beautiful.ai/"],
    ["SlidesAI", "SlidesAI", "Generate presentation slides from text.", "https://www.slidesai.io/"],
    ["Plus AI", "Plus AI", "Create AI-powered presentations in Google Slides.", "https://www.plusai.com/"],
    ["Pitch", "Pitch", "Collaborative presentation creation and design.", "https://pitch.com/"],
    ["Decktopus", "Decktopus", "Generate presentations using AI assistance.", "https://www.decktopus.com/"],
    ["Presentations.AI", "Presentations.AI", "Create presentations from prompts using AI.", "https://www.presentations.ai/"],
    ["Canva", "Canva", "Design presentations and graphics with AI features.", "https://www.canva.com/"],
    ["Visme", "Visme", "Create presentations, infographics and visual content.", "https://www.visme.co/"],
    ["Prezi", "Prezi", "Create dynamic and interactive presentations.", "https://prezi.com/"]
  ]
};

const aiTools = Object.entries(toolGroups).flatMap(([category, tools]) =>
  tools.map(([name, provider, description, url], index) => ({
    id: `${category}-${index}`,
    name,
    provider,
    description,
    url,
    category
  }))
);

const learningResources = [
  {
    name: "Elements of AI",
    provider: "University of Helsinki",
    level: "Beginner",
    description: "An introductory course explaining the fundamentals of artificial intelligence.",
    url: "https://www.elementsofai.com/"
  },
  {
    name: "Kaggle Learn",
    provider: "Kaggle",
    level: "Intermediate",
    description: "Practical micro-courses covering Python, machine learning and data science.",
    url: "https://www.kaggle.com/learn"
  },
  {
    name: "DeepLearning.AI",
    provider: "DeepLearning.AI",
    level: "Advanced",
    description: "Explore courses on deep learning, generative AI and machine learning.",
    url: "https://www.deeplearning.ai/courses/"
  },
  {
    name: "Microsoft Learn",
    provider: "Microsoft",
    level: "Learning",
    description: "Explore AI learning paths, tutorials and technical training.",
    url: "https://learn.microsoft.com/en-us/training/ai/"
  }
];


function App() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showAllTools, setShowAllTools] = useState(false);
  const [activeWorkspace, setActiveWorkspace] = useState("sara");

  // Improved live search
  const filteredTools = useMemo(() => {
    const query = search.trim().toLowerCase();

    return aiTools.filter((tool) => {
      const matchesCategory =
        selectedCategory === "All" ||
        tool.category === selectedCategory;

      const searchableText = [
        tool.name,
        tool.provider,
        tool.category,
        tool.description
      ].join(" ").toLowerCase();

      const matchesSearch =
        query === "" || searchableText.includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const chooseCategory = (category) => {
    setSelectedCategory(category);
    setShowAllTools(true);
    document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" });
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearch("");
    setShowAllTools(false);
  };

  if (activeWorkspace === "sara") {
    return <ResearchPilot onReturnToUniverse={() => setActiveWorkspace("universe")} />;
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">✦</span>
          <span>AI <strong>UNIVERSE</strong></span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#tools">AI Tools</a>
          <a href="#learning">Learn AI</a>
          <button type="button" className="nav-link-button" onClick={() => setActiveWorkspace("sara")}>SARA Home</button>
          <a href="#about">About</a>
        </nav>

        <button className="nav-button" type="button" onClick={() => setActiveWorkspace("universe")}>AI Tools ↗</button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-label">✦ YOUR GATEWAY TO ARTIFICIAL INTELLIGENCE</span>

            <h1>
              Discover the World of
              <span> Artificial Intelligence</span>
            </h1>

            <p>
              Explore powerful AI tools, discover new possibilities and
              learn how artificial intelligence can transform the way you work,
              create and innovate.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#tools">Explore AI Tools ↗</a>
              <a className="secondary-button" href="#learning">Start Learning</a>
            </div>

            <div className="hero-stats">
              <div><strong>90+</strong><span>AI Tools</span></div>
              <div><strong>9</strong><span>Categories</span></div>
              <div><strong>4</strong><span>Learning Resources</span></div>
            </div>
          </div>

          <div className="hero-visual" aria-label="Artificial intelligence illustration">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
            <div className="orbit orbit-three"></div>
            <div className="hero-glow"></div>
            <div className="ai-core">
              <span>✦</span>
              <strong>AI</strong>
              <small>UNIVERSE</small>
            </div>
            <span className="floating-symbol symbol-one">✧</span>
            <span className="floating-symbol symbol-two">⌘</span>
            <span className="floating-symbol symbol-three">✳</span>
            <span className="floating-symbol symbol-four">◈</span>
          </div>
        </section>

        <section className="tools-section" id="tools">
          <div className="section-heading">
            <span className="section-label">YOUR AI TOOL DIRECTORY</span>
            <h2>Discover AI Tools</h2>
            <p>Explore tools from different AI platforms and providers.</p>
          </div>

          <div className="tool-controls">
            <div className="search-box">
              <span className="search-icon">⌕</span>

              <input
                type="search"
                placeholder="Search AI tools, providers or categories..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setShowAllTools(true);
                }}
                aria-label="Search AI tools"
              />

              {search.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="filter-row">
              <button
                className={selectedCategory === "All" ? "filter-chip active" : "filter-chip"}
                onClick={() => {
                  setSelectedCategory("All");
                  setShowAllTools(true);
                }}
              >
                All Tools
              </button>

              {categories.map((category) => (
                <button
                  key={category.name}
                  className={
                    selectedCategory === category.name
                      ? "filter-chip active"
                      : "filter-chip"
                  }
                  onClick={() => {
                    setSelectedCategory(category.name);
                    setShowAllTools(true);
                  }}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="directory-summary">
            <span>
              Showing <strong>{filteredTools.length}</strong> of {aiTools.length} tools
            </span>

            {(search || selectedCategory !== "All") && (
              <button className="clear-filters" onClick={resetFilters}>
                Clear filters ×
              </button>
            )}
          </div>

          {filteredTools.length > 0 ? (
            <div className="horizontal-tool-rows">
              {(showAllTools
                ? categories
                    .filter((category) =>
                      selectedCategory === "All" ||
                      selectedCategory === category.name
                    )
                    .map((category) => category.name)
                : categories.map((category) => category.name)
              ).map((categoryName, categoryIndex) => {
                const categoryTools = filteredTools.filter(
                  (tool) => tool.category === categoryName
                );

                if (categoryTools.length === 0) return null;

                return (
                  <div className="tool-category-row" key={categoryName}>
                    <div className="tool-row-heading">
                      <div>
                        <span className="section-label">EXPLORE CATEGORY</span>
                        <h3>
                          {categories.find(
                            (category) => category.name === categoryName
                          )?.icon}{" "}
                          {categoryName}
                        </h3>
                      </div>

                      <span className="row-tool-count">
                        {categoryTools.length} tools
                      </span>
                    </div>

                    <div className="tool-marquee">
                      <div
                        className={`tool-marquee-track ${
                          categoryIndex % 2 === 1 ? "reverse" : ""
                        }`}
                      >
                        {[...categoryTools, ...categoryTools].map((tool, index) => (
                          <article
                            className="tool-card"
                            key={`${tool.id}-${index}`}
                            aria-hidden={index >= categoryTools.length}
                          >
                            <div className="tool-card-top">
                              <span className="tool-symbol">✦</span>
                              <span className="access-label">Access details</span>
                            </div>

                            <span className="tool-category">{tool.category}</span>
                            <h3>{tool.name}</h3>
                            <span className="tool-provider">{tool.provider}</span>
                            <p>{tool.description}</p>

                            <div className="tool-access-info">
                              <span>Free plan / trial</span>
                              <strong>Verification pending</strong>
                            </div>

                            <a
                              href={tool.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="tool-link"
                              tabIndex={index >= categoryTools.length ? -1 : 0}
                            >
                              Check Official Website ↗
                            </a>

                            <small className="verification-note">
                              Check the provider's official pricing and eligibility conditions.
                            </small>
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-results">
              <span>🔎</span>
              <h3>No matching AI tools found</h3>
              <p>Try another keyword or clear your filters.</p>
              <button className="primary-button" onClick={resetFilters}>
                View All Tools
              </button>
            </div>
          )}
        </section>

        
        <section className="sara-entry-section" aria-label="SARA ResearchPilot">
          <div><span className="section-label">A TO Z RESEARCH HELPER</span><h2>Need dedicated research support?</h2><p>Open SARA ResearchPilot for manuscript services, journal discovery and research assistance.</p></div>
          <button className="primary-button" type="button" onClick={() => setActiveWorkspace("sara")}>Open SARA ResearchPilot ↗</button>
        </section>

        <section className="learning-section" id="learning">
          <div className="section-heading">
            <span className="section-label">GROW YOUR AI KNOWLEDGE</span>
            <h2>Start Learning AI</h2>
            <p>
              Explore learning platforms and build your artificial intelligence skills.
            </p>
          </div>

          <div className="learning-grid">
            {learningResources.map((resource) => (
              <article className="learning-card" key={resource.name}>
                <span className="learning-tag">{resource.level}</span>
                <h3>{resource.name}</h3>
                <span className="learning-provider">{resource.provider}</span>
                <p>{resource.description}</p>

                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="learning-link"
                >
                  Explore Learning Resource ↗
                </a>

                <small>
                  Check the provider for course fees and certificate terms.
                </small>
              </article>
            ))}
          </div>
        </section>

        <section className="learning-banner">
          <div>
            <span className="section-label">THE FUTURE IS INTELLIGENT</span>
            <h2>Ready to Explore the AI Universe?</h2>
            <p>
              Discover new tools, experiment with AI and expand your knowledge.
            </p>
          </div>

          <a className="banner-button" href="#tools">
            Explore 90 AI Tools ↗
          </a>
        </section>

        <section className="about-section" id="about">
          <span className="section-label">ABOUT OUR PLATFORM</span>
          <h2>One Universe. Endless AI Possibilities.</h2>
          <p>
            AI UNIVERSE is an AI discovery platform designed to help users explore
            artificial intelligence tools, understand their applications and find
            learning resources. Our goal is to make AI discovery easier for students,
            educators, researchers, developers and professionals.
          </p>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">✦</span>
          <span>AI <strong>UNIVERSE</strong></span>
        </a>

        <p>Discover. Create. Innovate. Explore AI.</p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#tools">AI Tools</a>
          <a href="#learning">Learn AI</a>
        </div>

        <small>
          © {new Date().getFullYear()} AI UNIVERSE. All rights reserved.
        </small>

        <small>
          AI tool information and access conditions should be verified with official providers.
        </small>
      </footer>
    </div>
  );
}

export default App;
