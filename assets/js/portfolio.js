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

  function openLightbox(group, index) {
    if (!lightbox || !lightboxImg || !group[index]) return;
    activeGroup = group;
    currentIndex = index;
    const el = group[index];
    lightboxImg.src = el.getAttribute('data-lightbox-src');
    lightboxImg.alt = el.getAttribute('data-lightbox-title') || 'Image preview';
    if (lightboxCaption) {
      const title = el.getAttribute('data-lightbox-title') || '';
      lightboxCaption.textContent = `${title} (${index + 1}/${group.length})`;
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
    openLightbox(activeGroup, nextIdx);
  }

  if (lightbox) {
    const allTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
    const groupsMap = new Map();

    allTriggers.forEach((el) => {
      const groupName = el.getAttribute('data-lightbox-group') || 'default';
      if (!groupsMap.has(groupName)) groupsMap.set(groupName, []);
      groupsMap.get(groupName).push(el);
    });

    groupsMap.forEach((groupList) => {
      groupList.forEach((trigger, idx) => {
        trigger.addEventListener('click', () => openLightbox(groupList, idx));
      });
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
                card.classList.toggle('hidden', selected !== 'all' && cat !== selected);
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
                card.classList.toggle('hidden', selected !== 'all' && cat !== selected);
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
