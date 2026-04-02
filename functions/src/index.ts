import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { defineSecret } from 'firebase-functions/params';

initializeApp();

const db = getFirestore();
const vercelToken = defineSecret('VERCEL_TOKEN');

type PortfolioRecord = {
  name?: string;
  title?: string;
  about?: string;
  skills?: string[];
  github?: string;
  linkedin?: string;
};

export const deployPortfolioToVercel = onDocumentWritten(
  {
    document: 'deploymentRequests/{userId}',
    region: 'us-central1',
    secrets: [vercelToken]
  },
  async (event) => {
    const afterSnapshot = event.data?.after;
    if (!afterSnapshot?.exists) {
      return;
    }

    const beforeSnapshot = event.data?.before;
    const beforeData = beforeSnapshot?.exists ? beforeSnapshot.data() : null;
    const beforeRequestedAt = beforeData?.requestedAt?.toMillis?.() ?? null;
    const afterData = afterSnapshot.data();
    if (!afterData) {
      return;
    }
    const afterRequestedAt = afterData.requestedAt?.toMillis?.();

    if (!afterRequestedAt || beforeRequestedAt === afterRequestedAt) {
      return;
    }

    const userId = event.params.userId;
    const deploymentRef = db.doc(`portfolioDeployments/${userId}`);

    await deploymentRef.set(
      {
        status: 'deploying',
        requestedAt: afterData.requestedAt,
        updatedAt: FieldValue.serverTimestamp(),
        errorMessage: null,
        deploymentUrl: null
      },
      { merge: true }
    );

    try {
      const portfolioSnapshot = await db.doc(`portfolios/${userId}`).get();
      if (!portfolioSnapshot.exists) {
        throw new Error('Portfolio document does not exist.');
      }

      const portfolio = portfolioSnapshot.data() as PortfolioRecord;
      const projectName = buildProjectName(portfolio.name, userId);
      const html = renderPortfolioHtml(portfolio);
      const css = renderPortfolioCss();

      const response = await fetch(
        'https://api.vercel.com/v13/deployments',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${vercelToken.value()}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: projectName,
            files: [
              { file: 'index.html', data: html },
              { file: 'styles.css', data: css }
            ],
            projectSettings: {
              framework: null
            }
          })
        }
      );

      const responseBody = await response.json();

      if (!response.ok) {
        const errorMessage =
          responseBody?.error?.message ??
          responseBody?.message ??
          'Unknown Vercel deployment error.';
        throw new Error(errorMessage);
      }

      const deploymentUrl = responseBody?.url
        ? `https://${responseBody.url}`
        : null;

      await deploymentRef.set(
        {
          status: 'ready',
          deploymentUrl,
          projectName,
          vercelDeploymentId: responseBody?.id ?? null,
          updatedAt: FieldValue.serverTimestamp(),
          errorMessage: null
        },
        { merge: true }
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Deployment failed.';

      await deploymentRef.set(
        {
          status: 'failed',
          errorMessage,
          updatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );
    }
  }
);

function buildProjectName(name: string | undefined, userId: string): string {
  const baseName = (name || 'portfolio')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  return `${baseName || 'portfolio'}-${userId.slice(0, 6)}`;
}

function renderPortfolioHtml(portfolio: PortfolioRecord): string {
  const skills = (portfolio.skills || [])
    .map((skill) => `<li><span>${escapeHtml(skill)}</span></li>`)
    .join('');

  const links = [
    portfolio.github
      ? `<a href="${escapeAttribute(portfolio.github)}" target="_blank" rel="noopener">GitHub</a>`
      : '',
    portfolio.linkedin
      ? `<a href="${escapeAttribute(portfolio.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`
      : ''
  ]
    .filter(Boolean)
    .join('');

  const intro = portfolio.about || 'No bio provided yet.';
  const highlightSkills = (portfolio.skills || []).slice(0, 3);
  const highlightMarkup = highlightSkills.length
    ? highlightSkills
        .map(
          (skill) =>
            `<article class="highlight-card"><p class="highlight-label">Focus</p><h3>${escapeHtml(
              skill
            )}</h3></article>`
        )
        .join('')
    : `<article class="highlight-card"><p class="highlight-label">Focus</p><h3>Portfolio coming soon</h3></article>`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(portfolio.name || 'Portfolio')}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;700;800&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="page">
      <section class="hero-shell">
        <section class="hero">
          <p class="eyebrow">Portfolio</p>
          <h1>${escapeHtml(portfolio.name || 'Unnamed Creator')}</h1>
          <p class="headline">${escapeHtml(portfolio.title || 'Professional')}</p>
          <p class="about">${escapeHtml(intro)}</p>
          <div class="links">${links}</div>
        </section>
        <aside class="hero-side">
          <div class="stat-block">
            <p class="stat-label">Primary Stack</p>
            <p class="stat-value">${escapeHtml(highlightSkills[0] || 'Creative Development')}</p>
          </div>
          <div class="stat-block">
            <p class="stat-label">Selected Skills</p>
            <p class="stat-value">${escapeHtml(String(portfolio.skills?.length || 0))}</p>
          </div>
        </aside>
      </section>
      <section class="highlights">
        ${highlightMarkup}
      </section>
      <section class="panel panel-grid">
        <div>
          <h2>About</h2>
          <p class="panel-copy">${escapeHtml(intro)}</p>
        </div>
        <div>
          <h2>Skills</h2>
          <ul class="skills">${skills || '<li><span>Portfolio coming soon</span></li>'}</ul>
        </div>
      </section>
    </main>
  </body>
</html>`;
}

function renderPortfolioCss(): string {
  return `:root {
  --bg: #f6efe4;
  --ink: #1f1a17;
  --accent: #c84c2f;
  --panel: rgba(255, 252, 247, 0.88);
  --line: rgba(31, 26, 23, 0.12);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: "Manrope", sans-serif;
  color: var(--ink);
  background:
    radial-gradient(circle at top left, rgba(200, 76, 47, 0.18), transparent 28%),
    radial-gradient(circle at right, rgba(28, 91, 83, 0.18), transparent 22%),
    linear-gradient(135deg, #f8f2e8 0%, #efe1cf 100%);
}

.page {
  width: min(1080px, calc(100% - 32px));
  margin: 0 auto;
  padding: 56px 0 80px;
}

.hero-shell,
.panel {
  border: 1px solid var(--line);
  border-radius: 28px;
  background: var(--panel);
  backdrop-filter: blur(10px);
  box-shadow: 0 24px 80px rgba(31, 26, 23, 0.08);
}

.hero-shell {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(280px, 0.8fr);
  gap: 24px;
  padding: 24px;
}

.hero {
  padding: 24px;
  border-radius: 22px;
  background: linear-gradient(135deg, rgba(255,255,255,0.78), rgba(255,248,240,0.58));
}

.hero-side {
  display: grid;
  gap: 16px;
}

.stat-block,
.highlight-card {
  padding: 24px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid var(--line);
}

.stat-label,
.highlight-label {
  margin: 0 0 10px;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--accent);
}

.stat-value {
  margin: 0;
  font-family: "Syne", sans-serif;
  font-size: clamp(1.4rem, 4vw, 2.8rem);
  line-height: 1;
}

.eyebrow {
  margin: 0 0 12px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
  color: var(--accent);
}

h1,
h2 {
  font-family: "Syne", sans-serif;
}

h1 {
  margin: 0;
  font-size: clamp(3rem, 8vw, 5.5rem);
  line-height: 0.95;
}

.headline {
  margin: 16px 0 0;
  font-size: clamp(1.2rem, 3vw, 1.8rem);
}

.about {
  max-width: 720px;
  font-size: 1.05rem;
  line-height: 1.8;
}

.links {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.links a {
  color: white;
  background: var(--ink);
  text-decoration: none;
  padding: 12px 16px;
  border-radius: 999px;
}

.highlights {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-top: 24px;
}

.highlight-card h3 {
  margin: 0;
  font-family: "Syne", sans-serif;
  font-size: 1.4rem;
}

.panel {
  margin-top: 24px;
  padding: 32px 48px;
}

.panel-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 28px;
}

.panel-copy {
  line-height: 1.9;
}

.skills {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
  list-style: none;
  padding: 0;
  margin: 0;
}

.skills li {
  border-radius: 16px;
  background: white;
  border: 1px solid var(--line);
}

.skills li span {
  display: block;
  padding: 14px 16px;
}

@media (max-width: 640px) {
  .page {
    width: min(100% - 20px, 1080px);
    padding-top: 24px;
  }

  .hero-shell,
  .panel {
    padding: 24px;
    border-radius: 20px;
  }

  .hero-shell,
  .panel-grid {
    grid-template-columns: 1fr;
  }
}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttribute(value: string): string {
  return escapeHtml(value);
}
