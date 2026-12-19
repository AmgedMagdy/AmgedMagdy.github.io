/* ==========================================================================
   Amged Magdy — Portfolio Interactions
   Vanilla JS: filters, grouped lightbox, OSS Radar JSON loader & reader,
   copy email, mobile nav
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Project Category Filtering
  const filterButtons = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('[data-category]');

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter');

        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        projectCards.forEach((card) => {
          const categories = (card.getAttribute('data-category') || '').split(' ');
          const matches = selected === 'all' || categories.includes(selected);
          card.classList.toggle('hidden', !matches);
        });

        const rail = document.getElementById('fw-rail');
        if (rail && typeof window.__syncFwStack === 'function') {
          window.__syncFwStack(selected);
        }
      });
    });
  }

  // 2b. Unified Work Archive Tabs (Dashboards vs Notebooks & SQL)
  const archiveTabs = document.querySelectorAll('[data-archive-tab]');
  const archivePanels = document.querySelectorAll('[data-archive-panel]');

  if (archiveTabs.length && archivePanels.length) {
    archiveTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-archive-tab');
        archiveTabs.forEach((t) => {
          const isSelected = t === tab;
          t.classList.toggle('active', isSelected);
          t.setAttribute('aria-selected', String(isSelected));
        });
        archivePanels.forEach((panel) => {
          panel.classList.toggle('active', panel.getAttribute('data-archive-panel') === target);
        });
      });
    });
  }

  // 2c. Featured Work: Karim-Style Vertical Sticky-Stacking + Archive Toggle
  const fwRail = document.getElementById('fw-rail');
  const fwArchiveBtn = document.getElementById('fw-archive-toggle');
  const fwArchiveLabel = document.getElementById('fw-archive-label');

  if (fwRail) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const allFwCards = Array.from(fwRail.querySelectorAll('.fw-card'));
    const FEATURED_LIMIT = 5;
    let archiveExpanded = false;
    let activeCategory = 'all';

    function updateStackIndicesAndScale() {
      const visibleCards = allFwCards.filter(
        (c) => !c.classList.contains('hidden') && !c.classList.contains('fw-archived')
      );
      visibleCards.forEach((card, idx) => {
        card.style.setProperty('--fw-index', String(Math.min(idx, 5)));
      });

      if (reduceMotion || window.innerWidth <= 768) {
        visibleCards.forEach((card) => card.style.setProperty('--fw-scale', '1'));
        return;
      }

      const count = visibleCards.length;
      visibleCards.forEach((card, idx) => {
        if (idx === count - 1) {
          card.style.setProperty('--fw-scale', '1');
          return;
        }
        const nextCard = visibleCards[idx + 1];
        const cardRect = card.getBoundingClientRect();
        const nextRect = nextCard.getBoundingClientRect();
        const overlap = Math.max(0, Math.min(1, (cardRect.bottom - nextRect.top) / Math.max(cardRect.height, 1)));
        const maxShrink = Math.min(0.08, 0.025 * (count - 1 - idx));
        const scale = 1 - overlap * maxShrink;
        card.style.setProperty('--fw-scale', scale.toFixed(4));
      });
    }

    function syncFwStack(selectedCat) {
      if (typeof selectedCat === 'string') activeCategory = selectedCat;
      const showArchiveControl = activeCategory === 'all' && allFwCards.length > FEATURED_LIMIT;

      allFwCards.forEach((card, idx) => {
        const shouldHideForArchive = showArchiveControl && !archiveExpanded && idx >= FEATURED_LIMIT;
        card.classList.toggle('fw-archived', shouldHideForArchive);
      });

      if (fwArchiveBtn) {
        fwArchiveBtn.classList.toggle('hidden', !showArchiveControl);
        fwArchiveBtn.setAttribute('aria-expanded', String(archiveExpanded));
        if (fwArchiveLabel) {
          const extra = allFwCards.length - FEATURED_LIMIT;
          fwArchiveLabel.textContent = archiveExpanded
            ? 'Hide Projects Archive'
            : `View Projects Archive (+${extra})`;
        }
      }

      updateStackIndicesAndScale();
    }

    if (fwArchiveBtn) {
      fwArchiveBtn.addEventListener('click', () => {
        archiveExpanded = !archiveExpanded;
        syncFwStack();
      });
    }

    window.__syncFwStack = syncFwStack;
    syncFwStack('all');

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            updateStackIndicesAndScale();
            ticking = false;
          });
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updateStackIndicesAndScale, { passive: true });
  }

  // 2d. Hands-On Starter Corner Interactive Spotlight Switcher
  const starterItems = Array.from(document.querySelectorAll('[data-starter-select]'));
  const spotlightKicker = document.getElementById('starter-featured-kicker');
  const spotlightTime = document.getElementById('starter-featured-time');
  const spotlightTitle = document.getElementById('starter-featured-title');
  const spotlightDesc = document.getElementById('starter-featured-desc');
  const spotlightTags = document.getElementById('starter-featured-tags');
  const spotlightLink = document.getElementById('starter-featured-link');

  if (starterItems.length && spotlightTitle && spotlightLink) {
    starterItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        starterItems.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('active', isCurrent);
          b.setAttribute('aria-pressed', String(isCurrent));
        });

        const slug = btn.getAttribute('data-starter-slug') || '';
        const kicker = btn.getAttribute('data-starter-kicker') || '';
        const time = btn.getAttribute('data-starter-time') || '5 MIN READ';
        const title = btn.getAttribute('data-starter-title') || '';
        const desc = btn.getAttribute('data-starter-desc') || '';
        const tags = (btn.getAttribute('data-starter-tags') || '').split('|').filter(Boolean);

        if (spotlightKicker) spotlightKicker.textContent = `FEATURED · ${kicker}`;
        if (spotlightTime) spotlightTime.textContent = time;
        spotlightTitle.textContent = title;
        if (spotlightDesc) spotlightDesc.textContent = desc;
        if (spotlightTags) {
          spotlightTags.innerHTML = tags
            .map((t) => `<span class="starter-tag-pill">${escapeHtml(t)}</span>`)
            .join('');
        }
        spotlightLink.href = `article.html?slug=${encodeURIComponent(slug)}&type=starter`;
      });
    });
  }

  // 3. Grouped Lightbox Modal (supports Dashboards & Coffee photos independently)
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  let activeGroup = [];
  let currentIndex = -1;

  function openLightboxItems(items, index) {
    if (!lightbox || !lightboxImg || !items[index]) return;
    activeGroup = items;
    currentIndex = index;
    const item = items[index];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title || 'Image preview';
    if (lightboxCaption) {
      lightboxCaption.textContent = `${item.title || ''} (${index + 1}/${items.length})`;
    }
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function stepLightbox(delta) {
    if (!activeGroup.length) return;
    const nextIdx = (currentIndex + delta + activeGroup.length) % activeGroup.length;
    openLightboxItems(activeGroup, nextIdx);
  }

  if (lightbox) {
    // Support single-image grouped triggers (e.g. Coffee Log, full Dashboards page)
    const allTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
    const groupsMap = new Map();

    allTriggers.forEach((el) => {
      const groupName = el.getAttribute('data-lightbox-group') || 'default';
      if (!groupsMap.has(groupName)) groupsMap.set(groupName, []);
      groupsMap.get(groupName).push({
        el,
        src: el.getAttribute('data-lightbox-src'),
        title: el.getAttribute('data-lightbox-title') || ''
      });
    });

    groupsMap.forEach((groupList) => {
      const items = groupList.map(({ src, title }) => ({ src, title }));
      groupList.forEach(({ el }, idx) => {
        el.addEventListener('click', () => openLightboxItems(items, idx));
      });
    });

    // Support grouped multi-view dashboard project cards (delegated so cloned marquee cards work too)
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-lightbox-gallery]');
      if (!el) return;
      try {
        const items = JSON.parse(el.getAttribute('data-lightbox-gallery'));
        if (Array.isArray(items) && items.length) {
          openLightboxItems(items, 0);
        }
      } catch {
        // ignore malformed gallery JSON
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => stepLightbox(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  // 4. Open Source Radar — JSON Feed Loader & Article Reader Modal
  const ossFeedEl = document.querySelector('[data-oss-feed]');
  const articleModal = document.getElementById('article-modal');
  const articleContent = document.getElementById('article-modal-content');
  const articleClose = document.getElementById('article-modal-close');

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openArticle(post) {
    if (!articleModal || !articleContent || !post) return;
    const modalKicker = document.getElementById('article-modal-kicker');
    if (modalKicker) modalKicker.textContent = 'OSS Radar Dispatch';

    const tagsHtml = (post.tags || [])
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join('');

    const bodyHtml = (post.body || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');

    articleContent.innerHTML = `
      <div class="oss-card-top" style="margin-bottom: 10px;">
        <span>${escapeHtml(post.date)} &middot; ${escapeHtml(post.categoryLabel || post.category)}</span>
        <span class="oss-stars">${escapeHtml(post.stars || '')}</span>
      </div>
      <div class="oss-replaces">Replacing: ${escapeHtml(post.replaces)}</div>
      <h2>${escapeHtml(post.title)}</h2>
      <div class="project-meta" style="margin: 14px 0 22px;">
        ${tagsHtml}
      </div>
      <div class="article-sheet-body">
        ${bodyHtml}
        <div class="article-callout">
          <div class="article-callout-label">Why People Are Embracing It</div>
          <p>${escapeHtml(post.whyPeopleEmbraceIt)}</p>
        </div>
      </div>
      <div class="project-links" style="margin-top: 22px;">
        <a href="${escapeHtml(post.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
          Explore ${escapeHtml(post.repo)} &nearr;
        </a>
      </div>
    `;

    articleModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeArticle() {
    if (!articleModal) return;
    articleModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (articleModal) {
    if (articleClose) articleClose.addEventListener('click', closeArticle);
    articleModal.addEventListener('click', (e) => {
      if (e.target === articleModal) closeArticle();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && articleModal.classList.contains('open')) {
        closeArticle();
      }
    });
  }

  if (ossFeedEl) {
    const dataUrl = ossFeedEl.getAttribute('data-oss-feed');
    const limitAttr = ossFeedEl.getAttribute('data-oss-limit');
    const limit = limitAttr ? parseInt(limitAttr, 10) : 0;

    fetch(dataUrl)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load OSS Radar posts');
        return res.json();
      })
      .then((posts) => {
        const displayPosts = limit > 0 ? posts.slice(0, limit) : posts;
        ossFeedEl.innerHTML = '';

        displayPosts.forEach((post) => {
          const card = document.createElement('article');
          card.className = 'oss-card';
          card.setAttribute('data-oss-category', post.category || 'other');

          card.innerHTML = `
            <div class="oss-card-top">
              <span>${escapeHtml(post.date)}</span>
              <span class="oss-stars">${escapeHtml(post.stars || '')}</span>
            </div>
            <div class="oss-replaces">Replacing: ${escapeHtml(post.replaces)}</div>
            <h3 class="oss-title">${escapeHtml(post.title)}</h3>
            <p class="oss-summary">${escapeHtml(post.summary)}</p>
            <div class="oss-footer">
              <button type="button" class="text-link" data-read-post="${escapeHtml(post.id)}">
                Read Dispatch &rarr;
              </button>
              <a href="${escapeHtml(post.url)}" target="_blank" rel="noopener noreferrer" class="text-link muted">
                Project &nearr;
              </a>
            </div>
          `;

          const readBtn = card.querySelector('[data-read-post]');
          if (readBtn) {
            readBtn.addEventListener('click', () => {
              if (articleModal) {
                openArticle(post);
              } else {
                window.location.href = `oss.html#${encodeURIComponent(post.id)}`;
              }
            });
          }

          ossFeedEl.appendChild(card);
        });

        // Wire OSS category filters on oss.html
        const ossFilterBtns = document.querySelectorAll('[data-oss-filter]');
        if (ossFilterBtns.length) {
          ossFilterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
              const selected = btn.getAttribute('data-oss-filter');
              ossFilterBtns.forEach((b) => b.classList.remove('active'));
              btn.classList.add('active');

              ossFeedEl.querySelectorAll('.oss-card').forEach((card) => {
                const cat = card.getAttribute('data-oss-category');
                const hide = selected !== 'all' && cat !== selected;
                card.classList.toggle('hidden', hide);
                if (!hide) card.classList.add('is-visible');
              });
            });
          });
        }

        // Open deep-linked post if hash matches
        const hashId = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
        if (hashId && articleModal) {
          const match = posts.find((p) => p.id === hashId);
          if (match) openArticle(match);
        }
      })
      .catch(() => {
        ossFeedEl.innerHTML =
          '<p style="color: var(--text-secondary);">Unable to load dispatches right now.</p>';
      });
  }

  // 5. AI & Data Tweaks — JSON Feed Loader & Reader Modal
  const aiFeedEl = document.querySelector('[data-ai-feed]');

  function openAiPost(post) {
    if (!articleModal || !articleContent || !post) return;
    const modalKicker = document.getElementById('article-modal-kicker');
    if (modalKicker) modalKicker.textContent = 'AI & Data Tweak';

    const tagsHtml = (post.tags || [])
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join('');

    const bodyHtml = (post.body || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');

    const snippetHtml = post.snippet
      ? `
        <div class="snippet-box">
          <div class="snippet-header">
            <span class="snippet-label">${escapeHtml(post.snippetLabel || 'Reusable Snippet')}</span>
            <button type="button" class="snippet-copy-btn" id="snippet-copy-btn">Copy</button>
          </div>
          <pre class="snippet-pre">${escapeHtml(post.snippet)}</pre>
        </div>
      `
      : '';

    articleContent.innerHTML = `
      <div class="oss-card-top" style="margin-bottom: 10px;">
        <span>${escapeHtml(post.date)} &middot; ${escapeHtml(post.categoryLabel || post.category)}</span>
        <span class="oss-stars">${escapeHtml(post.impact || '')}</span>
      </div>
      <div class="oss-replaces">Tool: ${escapeHtml(post.tool)}</div>
      <h2>${escapeHtml(post.title)}</h2>
      <div class="project-meta" style="margin: 14px 0 22px;">
        ${tagsHtml}
      </div>
      <div class="article-sheet-body">
        ${bodyHtml}
        <div class="article-callout">
          <div class="article-callout-label">Why It Works for Data Teams</div>
          <p>${escapeHtml(post.whyItWorks)}</p>
        </div>
        ${snippetHtml}
      </div>
      <div class="project-links" style="margin-top: 22px;">
        <a href="${escapeHtml(post.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
          Reference Docs &nearr;
        </a>
      </div>
    `;

    const copySnippetBtn = document.getElementById('snippet-copy-btn');
    if (copySnippetBtn && post.snippet) {
      copySnippetBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(post.snippet);
          copySnippetBtn.textContent = 'Copied!';
          setTimeout(() => {
            copySnippetBtn.textContent = 'Copy';
          }, 1600);
        } catch {
          copySnippetBtn.textContent = 'Select & copy';
        }
      });
    }

    articleModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  if (aiFeedEl) {
    const dataUrl = aiFeedEl.getAttribute('data-ai-feed');
    const limitAttr = aiFeedEl.getAttribute('data-ai-limit');
    const limit = limitAttr ? parseInt(limitAttr, 10) : 0;

    fetch(dataUrl)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load AI & Data posts');
        return res.json();
      })
      .then((posts) => {
        const displayPosts = limit > 0 ? posts.slice(0, limit) : posts;
        aiFeedEl.innerHTML = '';

        displayPosts.forEach((post) => {
          const card = document.createElement('article');
          card.className = 'oss-card';
          card.setAttribute('data-ai-category', post.category || 'other');

          card.innerHTML = `
            <div class="oss-card-top">
              <span>${escapeHtml(post.date)}</span>
              <span class="oss-stars">${escapeHtml(post.impact || '')}</span>
            </div>
            <div class="oss-replaces">Tool: ${escapeHtml(post.tool)}</div>
            <h3 class="oss-title">${escapeHtml(post.title)}</h3>
            <p class="oss-summary">${escapeHtml(post.summary)}</p>
            <div class="oss-footer">
              <button type="button" class="text-link" data-read-ai="${escapeHtml(post.id)}">
                Read Tweak &rarr;
              </button>
              <a href="${escapeHtml(post.url)}" target="_blank" rel="noopener noreferrer" class="text-link muted">
                Docs &nearr;
              </a>
            </div>
          `;

          const readBtn = card.querySelector('[data-read-ai]');
          if (readBtn) {
            readBtn.addEventListener('click', () => {
              if (articleModal) {
                openAiPost(post);
              } else {
                window.location.href = `ai-tools.html#${encodeURIComponent(post.id)}`;
              }
            });
          }

          aiFeedEl.appendChild(card);
        });

        // Wire AI category filters on ai-tools.html
        const aiFilterBtns = document.querySelectorAll('[data-ai-filter]');
        if (aiFilterBtns.length) {
          aiFilterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
              const selected = btn.getAttribute('data-ai-filter');
              aiFilterBtns.forEach((b) => b.classList.remove('active'));
              btn.classList.add('active');

              aiFeedEl.querySelectorAll('.oss-card').forEach((card) => {
                const cat = card.getAttribute('data-ai-category');
                const hide = selected !== 'all' && cat !== selected;
                card.classList.toggle('hidden', hide);
                if (!hide) card.classList.add('is-visible');
              });
            });
          });
        }

        // Open deep-linked AI post if hash matches
        const hashId = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
        if (hashId && articleModal) {
          const match = posts.find((p) => p.id === hashId);
          if (match) openAiPost(match);
        }
      })
      .catch(() => {
        aiFeedEl.innerHTML =
          '<p style="color: var(--text-secondary);">Unable to load AI tweaks right now.</p>';
      });
  }

  // 5b. Use Cases I've Worked On — JSON Loader & 5-Minute Article Reader
  const ucFeedEl = document.querySelector('[data-usecase-feed]');

  function openUseCaseArticle(item) {
    if (!articleModal || !articleContent || !item) return;
    const modalKicker = document.getElementById('article-modal-kicker');
    if (modalKicker) modalKicker.textContent = 'Use Case Walkthrough';

    const toolsHtml = (item.tools || [])
      .map((t, i) => `<span class="fw-tool-rect${i === 0 ? ' primary' : ''}">${escapeHtml(t)}</span>`)
      .join('');

    const sectionsHtml = (item.sections || [])
      .map((sec) => {
        const paras = (sec.paragraphs || [])
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('');
        const example = sec.exampleCode
          ? `
            <div class="snippet-box" style="margin-top: 12px; margin-bottom: 14px;">
              <div class="snippet-header">
                <span class="snippet-label">${escapeHtml(sec.exampleLabel || 'Worked Example (Synthetic)')}</span>
                <span class="uc-sample-note" style="margin-top: 0;">Synthetic sample</span>
              </div>
              <pre class="snippet-pre">${escapeHtml(sec.exampleCode)}</pre>
            </div>
          `
          : '';
        return `
          <div class="uc-article-section">
            <h3>${escapeHtml(sec.heading)}</h3>
            ${paras}
            ${example}
          </div>
        `;
      })
      .join('');

    articleContent.innerHTML = `
      <div class="uc-badges" style="margin-bottom: 12px;">
        <span class="uc-collab-pill">
          <img src="${escapeHtml(item.collabLogo)}" alt="" />
          ${escapeHtml(item.collab)}
        </span>
        <span class="uc-read-time">${escapeHtml(item.readTime || '5 min read')} &middot; ${escapeHtml(item.tag || '')}</span>
      </div>
      <h2>${escapeHtml(item.title)}</h2>
      <div class="fw-tools" style="margin: 14px 0 8px;">
        ${toolsHtml}
      </div>
      <div class="article-sheet-body">
        ${sectionsHtml}
      </div>
    `;

    articleModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  if (ucFeedEl) {
    const dataUrl = ucFeedEl.getAttribute('data-usecase-feed');
    fetch(dataUrl)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load use cases');
        return res.json();
      })
      .then((items) => {
        ucFeedEl.innerHTML = '';
        items.forEach((item) => {
          const card = document.createElement('article');
          card.className = 'uc-card';

          const toolsHtml = (item.tools || [])
            .slice(0, 4)
            .map((t, i) => `<span class="fw-tool-rect${i === 0 ? ' primary' : ''}">${escapeHtml(t)}</span>`)
            .join('');

          card.innerHTML = `
            <div>
              <div class="uc-badges">
                <span class="uc-collab-pill">
                  <img src="${escapeHtml(item.collabLogo)}" alt="" />
                  ${escapeHtml(item.collab)}
                </span>
                <span class="uc-read-time">${escapeHtml(item.readTime || '5 min read')}</span>
              </div>
              <h3 class="uc-title">${escapeHtml(item.title)}</h3>
              <p class="uc-lead" style="margin-top: 8px;">${escapeHtml(item.summary)}</p>
            </div>
            <div class="uc-card-foot">
              <div class="fw-tools">${toolsHtml}</div>
              <a href="article.html?slug=${encodeURIComponent(item.id)}" class="fw-pill-btn">
                Read Story &rarr;
              </a>
            </div>
          `;

          ucFeedEl.appendChild(card);
        });

        // Wire 2-up carousel dot pagination & gentle auto-scroll
        const ucCarousel = ucFeedEl.closest('[data-usecase-carousel]');
        const ucDotsWrap = ucCarousel ? ucCarousel.querySelector('[data-usecase-dots]') : null;
        const cards = Array.from(ucFeedEl.querySelectorAll('.uc-card'));

        if (ucDotsWrap && cards.length > 1) {
          let currentIndex = 0;
          let autoTimer = null;
          let isPaused = false;
          let scrollSyncTimer = null;

          function getVisibleCount() {
            return window.innerWidth <= 820 ? 1 : 2;
          }

          function getStopCount() {
            return Math.max(1, Math.ceil(cards.length / getVisibleCount()));
          }

          function getStopCardIndex(stopIndex) {
            return Math.min(cards.length - 1, stopIndex * getVisibleCount());
          }

          function getStopScrollLeft(stopIndex) {
            const targetCard = cards[getStopCardIndex(stopIndex)];
            if (!targetCard) return 0;
            const maxScroll = Math.max(0, ucFeedEl.scrollWidth - ucFeedEl.clientWidth);
            return Math.min(maxScroll, targetCard.offsetLeft - ucFeedEl.offsetLeft);
          }

          function setActiveDot(index) {
            const dots = ucDotsWrap.querySelectorAll('.uc-dot');
            dots.forEach((dot, i) => {
              const active = i === index;
              dot.classList.toggle('active', active);
              dot.setAttribute('aria-current', active ? 'true' : 'false');
            });
          }

          function scrollToStop(index) {
            const stops = getStopCount();
            currentIndex = ((index % stops) + stops) % stops;
            ucFeedEl.scrollTo({ left: getStopScrollLeft(currentIndex), behavior: 'smooth' });
            setActiveDot(currentIndex);
          }

          function buildDots() {
            const stops = getStopCount();
            if (currentIndex >= stops) currentIndex = stops - 1;
            ucDotsWrap.innerHTML = '';
            for (let i = 0; i < stops; i += 1) {
              const dot = document.createElement('button');
              dot.type = 'button';
              dot.className = 'uc-dot' + (i === currentIndex ? ' active' : '');
              dot.setAttribute('aria-label', `Show use cases slide ${i + 1}`);
              dot.setAttribute('aria-current', i === currentIndex ? 'true' : 'false');
              dot.addEventListener('click', () => {
                scrollToStop(i);
                restartAuto();
              });
              ucDotsWrap.appendChild(dot);
            }
          }

          function restartAuto() {
            if (autoTimer) clearInterval(autoTimer);
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (reduced || getStopCount() <= 1) return;
            autoTimer = setInterval(() => {
              const modalOpen = articleModal && articleModal.classList.contains('open');
              if (isPaused || modalOpen || document.hidden) return;
              scrollToStop(currentIndex + 1);
            }, 5000);
          }

          ucFeedEl.addEventListener(
            'scroll',
            () => {
              if (scrollSyncTimer) clearTimeout(scrollSyncTimer);
              scrollSyncTimer = setTimeout(() => {
                const stops = getStopCount();
                let closest = 0;
                let minDist = Infinity;
                for (let i = 0; i < stops; i += 1) {
                  const targetLeft = getStopScrollLeft(i);
                  const dist = Math.abs(ucFeedEl.scrollLeft - targetLeft);
                  if (dist < minDist) {
                    minDist = dist;
                    closest = i;
                  }
                }
                currentIndex = closest;
                setActiveDot(currentIndex);
              }, 80);
            },
            { passive: true }
          );

          if (ucCarousel) {
            ucCarousel.addEventListener('mouseenter', () => {
              isPaused = true;
            });
            ucCarousel.addEventListener('mouseleave', () => {
              isPaused = false;
            });
            ucCarousel.addEventListener('focusin', () => {
              isPaused = true;
            });
            ucCarousel.addEventListener('focusout', () => {
              isPaused = false;
            });
          }

          window.addEventListener('resize', () => {
            buildDots();
            restartAuto();
          });

          buildDots();
          restartAuto();
        }
      })
      .catch(() => {
        ucFeedEl.innerHTML = '<p style="color: var(--text-secondary);">Unable to load use cases right now.</p>';
      });
  }

  // 6. Scroll Progress Bar + Staggered Scroll Reveals + Brush Draw-On
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Add thin scroll progress bar at top of viewport
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);

  function updateScrollProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Reusable IntersectionObserver for cards, sections, and brush underlines
  const revealObserver = !prefersReducedMotion && 'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              if (entry.target.classList.contains('brush-wrap')) {
                entry.target.classList.add('drawn');
              }
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      )
    : null;

  function registerReveals(root = document) {
    const groups = [
      '.hero-eyebrow, .hero-title, .hero-lead, .hero-cta',
      '.collab-tile',
      '.section-header',
      '.project-card',
      '.bento-work-card',
      '.oss-card',
      '.dashboard-card',
      '.coffee-tile',
      '.about-copy, .about-panel, .tech-bento',
      '.tech-tile',
      '.contact-card'
    ];

    groups.forEach((selector) => {
      const nodes = Array.from(root.querySelectorAll(selector));
      nodes.forEach((el, idx) => {
        if (el.dataset.revealInit) return;
        el.dataset.revealInit = '1';
        if (prefersReducedMotion || !revealObserver) {
          el.classList.add('is-visible');
          return;
        }
        el.classList.add('reveal');
        el.style.setProperty('--reveal-delay', `${Math.min(idx * 65, 320)}ms`);
        revealObserver.observe(el);
      });
    });

    root.querySelectorAll('.brush-wrap').forEach((el) => {
      if (el.dataset.brushInit) return;
      el.dataset.brushInit = '1';
      if (prefersReducedMotion || !revealObserver) {
        el.classList.add('drawn');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  registerReveals(document);

  // Observe dynamic feeds (OSS Radar & AI & Data cards) when they render
  document.querySelectorAll('[data-oss-feed], [data-ai-feed]').forEach((feed) => {
    const mo = new MutationObserver(() => registerReveals(feed));
    mo.observe(feed, { childList: true });
  });

  // 7. Copy Email to Clipboard
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    const email = copyEmailBtn.getAttribute('data-email');
    const labelSpan = copyEmailBtn.querySelector('span');
    const originalText = labelSpan ? labelSpan.textContent : 'Copy email';

    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        if (labelSpan) labelSpan.textContent = 'Copied!';
        setTimeout(() => {
          if (labelSpan) labelSpan.textContent = originalText;
        }, 1800);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }
});
