/* ==========================================================================
   Amgad's Space: Dedicated Editorial Article Reader
   Loads story by ?slug=<id> from data/use-cases.json
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('article-root');
  const progressBar = document.getElementById('read-progress');
  const moreSection = document.getElementById('more-stories-section');
  const moreGrid = document.getElementById('more-stories-grid');

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Allow safe inline `code`, **bold**, and [label](url) links inside paragraphs
  function formatInline(text) {
    return escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
        const isExt = /^https?:\/\//i.test(url);
        const target = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${url}" class="ed-inline-link"${target}>${label}</a>`;
      });
  }

  // Reading progress bar
  function updateProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const params = new URLSearchParams(window.location.search);
  const requestedSlug = params.get('slug') || '';
  const articleType = params.get('type') || 'usecase';
  const isStarter = articleType === 'starter';
  const isInspired = articleType === 'inspired';
  const primaryFeed = isStarter
    ? 'data/starter-projects.json'
    : isInspired
      ? 'data/inspired-posts.json'
      : 'data/use-cases.json';

  fetch(primaryFeed)
    .then((res) => {
      if (!res.ok) throw new Error('Could not load stories');
      return res.json();
    })
    .then((items) => {
      if (!Array.isArray(items) || !items.length) {
        root.innerHTML = '<div class="ed-loading">No stories found yet.</div>';
        return;
      }

      const item = items.find((x) => x.id === requestedSlug) || items[0];
      document.title = `${item.title} | Amgad's Space`;

      const backLink = document.querySelector('.ed-back-link');
      if (backLink && isStarter) {
        backLink.href = 'index.html#projects';
        backLink.innerHTML = '&larr; Starter Projects';
      } else if (backLink && isInspired) {
        backLink.href = 'inspired.html';
        backLink.innerHTML = '&larr; Inspired';
      }

      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && item.summary) {
        metaDesc.setAttribute('content', item.summary);
      }

      const toolsHtml = (item.tools || [])
        .map((t, i) => `<span class="ed-tool-tag${i === 0 ? ' primary' : ''}">${escapeHtml(t)}</span>`)
        .join('');

      const coverHtml = item.coverImage
        ? `
          <figure class="ed-cover-figure">
            <div class="ed-cover-frame">
              <img src="${escapeHtml(item.coverImage)}" alt="${escapeHtml(item.coverAlt || item.title)}" />
            </div>
            ${item.coverCaption ? `<figcaption class="ed-cover-caption">${escapeHtml(item.coverCaption)}</figcaption>` : ''}
          </figure>
        `
        : '';

      const sectionsHtml = (item.sections || [])
        .map((sec) => {
          const heading = sec.heading ? `<h2>${escapeHtml(sec.heading)}</h2>` : '';
          const paras = (sec.paragraphs || [])
            .map((p) => `<p>${formatInline(p)}</p>`)
            .join('');
          const quote = sec.quote
            ? `<blockquote class="ed-quote">${escapeHtml(sec.quote)}</blockquote>`
            : '';
          const callout = sec.callout || (Array.isArray(sec.calloutItems) && sec.calloutItems.length)
            ? `
              <aside class="ed-callout">
                ${sec.calloutLabel ? `<span class="ed-callout-label">${escapeHtml(sec.calloutLabel)}</span>` : ''}
                ${sec.callout ? `<p class="ed-callout-p">${formatInline(sec.callout)}</p>` : ''}
                ${Array.isArray(sec.calloutItems) && sec.calloutItems.length
                  ? `<ul class="ed-list">${sec.calloutItems.map((li) => `<li>${formatInline(li)}</li>`).join('')}</ul>`
                  : ''}
              </aside>
            `
            : '';
          const bullets = Array.isArray(sec.bullets) && sec.bullets.length
            ? `<ul class="ed-list ed-body-list">${sec.bullets.map((li) => `<li>${formatInline(li)}</li>`).join('')}</ul>`
            : '';
          const example = sec.exampleCode
            ? `
              <div class="ed-code-card">
                <div class="ed-code-head">
                  <span class="ed-code-label">${escapeHtml(sec.exampleLabel || 'Illustrative Example')}</span>
                  <span class="ed-code-badge">Synthetic sample</span>
                </div>
                <pre class="ed-code-pre">${escapeHtml(sec.exampleCode)}</pre>
              </div>
            `
            : '';
          const defs = Array.isArray(sec.definitions) && sec.definitions.length
            ? `
              <div class="ed-defs-grid">
                ${sec.definitions
                  .map(
                    (d) => `
                      <div class="ed-def-card def-${escapeHtml(d.color || 'amber')}">
                        <div class="ed-def-top">
                          <span class="ed-def-term">${escapeHtml(d.term)}</span>
                          ${d.category ? `<span class="ed-def-cat">${escapeHtml(d.category)}</span>` : ''}
                        </div>
                        <p class="ed-def-text">${formatInline(d.text)}</p>
                      </div>
                    `
                  )
                  .join('')}
              </div>
            `
            : '';

          const sources = Array.isArray(sec.sources) && sec.sources.length
            ? `
              <div class="ed-sources">
                <div class="ed-sources-label">Sources &amp; Further Reading</div>
                <ul class="ed-sources-list">
                  ${sec.sources
                    .map(
                      (s) => `
                        <li>
                          <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.title)} &nearr;</a>
                          ${s.note ? `<span class="ed-source-note">${escapeHtml(s.note)}</span>` : ''}
                        </li>
                      `
                    )
                    .join('')}
                </ul>
              </div>
            `
            : '';

          return `<section class="ed-section">${heading}${paras}${bullets}${defs}${quote}${example}${sources}${callout}</section>`;
        })
        .join('');

      const linksHtml = Array.isArray(item.links) && item.links.length
        ? `
          <div class="ed-links-bar">
            ${item.links
              .map(
                (l, i) => `
                  <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" class="ed-ext-btn${i === 0 ? ' primary' : ''}">
                    ${escapeHtml(l.label)} &nearr;
                  </a>
                `
              )
              .join('')}
          </div>
        `
        : '';

      root.innerHTML = `
        <div class="ed-meta-row">
          <span class="ed-collab-pill">
            <img src="${escapeHtml(item.collabLogo)}" alt="" />
            ${escapeHtml(item.collab)}
          </span>
          <span class="ed-meta-text">${escapeHtml(item.readTime || '5 min read')} &middot; ${escapeHtml(item.tag || 'Field Notes')}</span>
        </div>

        <h1 class="ed-title">${escapeHtml(item.title)}</h1>
        <p class="ed-subtitle">${escapeHtml(item.subtitle || item.summary)}</p>

        <div class="ed-byline">
          <div class="ed-author">
            <img src="images/amged-hero-cutout.png" alt="Amgad Magdy" class="ed-author-avatar" />
            <div>
              <div class="ed-author-name">Amgad Magdy</div>
              <div class="ed-author-role">Product Analytics &amp; Analytics Engineering</div>
            </div>
          </div>
          <div class="ed-tools-row">${toolsHtml}</div>
        </div>

        ${linksHtml}

        ${coverHtml}

        <div class="ed-body">
          ${sectionsHtml}
        </div>

        <div class="ed-signoff">
          <div class="ed-signoff-text">
            <h3>Enjoyed this story?</h3>
            <p>Always happy to chat about product, analytics, or good coffee.</p>
          </div>
          <a href="index.html#contact" class="ed-signoff-btn">Say hi &rarr;</a>
        </div>
      `;

      // Render "More Stories" strip
      const others = items.filter((x) => x.id !== item.id).slice(0, 3);
      if (others.length && moreSection && moreGrid) {
        const moreHeading = moreSection.querySelector('.ed-more-heading');
        if (moreHeading && isStarter) {
          moreHeading.textContent = 'More hands-on starter projects';
        } else if (moreHeading && isInspired) {
          moreHeading.textContent = 'More inspired reads';
        }
        const typeParam = isStarter ? '&type=starter' : isInspired ? '&type=inspired' : '';
        moreSection.hidden = false;
        moreGrid.innerHTML = others
          .map(
            (o) => `
              <a href="article.html?slug=${encodeURIComponent(o.id)}${typeParam}" class="ed-more-card">
                ${o.coverImage ? `<img src="${escapeHtml(o.coverImage)}" alt="${escapeHtml(o.title)}" class="ed-more-thumb" loading="lazy" />` : ''}
                <div class="ed-more-body">
                  <span class="ed-more-collab">${escapeHtml(o.collab)}</span>
                  <h3 class="ed-more-title">${escapeHtml(o.title)}</h3>
                  <span class="ed-more-read">${escapeHtml(o.readTime || '5 min read')} &rarr;</span>
                </div>
              </a>
            `
          )
          .join('');
      }

      updateProgress();
    })
    .catch(() => {
      root.innerHTML = '<div class="ed-loading">Could not load this story right now. <a href="index.html#use-cases" style="color: var(--ed-accent); text-decoration: underline;">Back to Amgad\'s Space</a></div>';
    });
});
