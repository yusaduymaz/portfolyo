/**
 * ============================================
 * Portfolio Dynamic Renderer
 * ============================================
 * Fetches data from Supabase via App.db and renders
 * all sections of the public portfolio page.
 * Falls back to existing static HTML if Supabase is unavailable.
 */

const PortfolioRenderer = (() => {
    'use strict';

    const { db, utils } = App;
    const esc = utils.escapeHtml;

    // ─── HERO ──────────────────────────────────────────────
    async function renderHero() {
        const { data } = await db.fetchAll('tbl_first', { limit: 1 });
        if (!data?.[0]) return;
        const hero = data[0];

        if (hero.website_title) document.title = hero.website_title;

        const navLogo = document.querySelector('.nav__logo');
        if (navLogo && hero.nav_title) navLogo.textContent = hero.nav_title;

        const titleColor = document.querySelector('.home__title-color');
        if (titleColor && hero.title) titleColor.textContent = hero.title;

        const subtitles = document.querySelectorAll('.home__title-subtitle');
        if (subtitles[0] && hero.subtitle) subtitles[0].textContent = hero.subtitle;
        if (subtitles[1] && hero.subtitle2) subtitles[1].textContent = hero.subtitle2;

        const desc = document.querySelector('.home__description');
        if (desc && hero.description) desc.textContent = hero.description;

        const img = document.querySelector('.home__blob-img');
        if (img && hero.image_url) img.src = hero.image_url;
    }

    // ─── ABOUT ─────────────────────────────────────────────
    async function renderAbout() {
        const { data: aboutData } = await db.fetchAll('tbl_abouts', { limit: 1 });

        if (aboutData?.[0]) {
            const about = aboutData[0];
            const title = document.querySelector('.about__title');
            const badge = document.querySelector('.about__badge');
            const texts = document.querySelectorAll('.about__text');

            if (title && about.title) title.textContent = about.title;
            if (badge && about.sub_title) badge.textContent = about.sub_title;
            if (texts[0] && about.description) texts[0].innerHTML = about.description;
            if (texts[1] && about.description2) texts[1].innerHTML = about.description2;
        }

        const { data: cardsData } = await db.fetchAll('tbl_abouts_cards', { orderBy: 'sort_order' });
        if (!cardsData?.length) return;

        const container = document.querySelector('.about__stats');
        if (!container) return;

        container.innerHTML = cardsData.map(card => `
            <div class="stat-card glass-card">
                <div class="stat-card__icon">
                    <i class="${card.card_icon || 'fas fa-star'}" aria-hidden="true"></i>
                </div>
                <div class="stat-card__content">
                    <span class="stat-card__number">${esc(card.card_baslik)}</span>
                    <span class="stat-card__label">${esc(card.card_alt_baslik || '')}</span>
                    <span class="stat-card__sublabel">${esc(card.card_alt_baslik2 || '')}</span>
                </div>
            </div>
        `).join('');
    }

    // ─── EXPERTISE ─────────────────────────────────────────
    async function renderExpertise() {
        const { data: cards } = await db.fetchAll('tbl_expertise_cards', { orderBy: 'sort_order' });
        if (!cards?.length) return;

        const { data: items } = await db.fetchAll('tbl_expertise_items', { orderBy: 'sort_order' });
        const container = document.querySelector('.expertise__container');
        if (!container) return;

        container.innerHTML = cards.map(card => {
            const cardItems = (items || []).filter(i => i.card_id === card.id);

            return `
                <article class="expertise-card glass-card">
                    <div class="expertise-card__header">
                        <div class="expertise-card__icon-wrapper">
                            ${card.icon_class1 ? `<i class="${card.icon_class1} expertise-card__icon" aria-hidden="true"></i>` : ''}
                            ${card.icon_class2 ? `<i class="${card.icon_class2} expertise-card__icon" aria-hidden="true"></i>` : ''}
                        </div>
                        <div class="expertise-card__title-wrapper">
                            <h3 class="expertise-card__title">${esc(card.title)}</h3>
                            ${card.subtitle ? `<p class="expertise-card__subtitle">${esc(card.subtitle)}</p>` : ''}
                            ${card.tag ? `<span class="expertise-card__tag">${esc(card.tag)}</span>` : ''}
                        </div>
                    </div>
                    <div class="expertise-card__content">
                        <ul class="expertise-card__list">
                            ${cardItems.map(item => `
                                <li class="expertise-card__item">
                                    <i class="${item.icon_class || 'fas fa-check'} expertise-card__item-icon" aria-hidden="true"></i>
                                    <div class="expertise-card__item-content">
                                        <strong>${esc(item.title)}:</strong> ${esc(item.description || '')}
                                    </div>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </article>
            `;
        }).join('');
    }

    // ─── CERTIFICATES ──────────────────────────────────────
    async function renderCertificates() {
        const { data } = await db.fetchAll('tbl_certificates', { orderBy: 'sort_order' });
        if (!data?.length) return;

        const container = document.querySelector('.certificates__container');
        if (!container) return;

        container.innerHTML = data.map(cert => `
            <article class="certificate-card glass-card">
                <div class="certificate-card__logo">
                    <i class="fas fa-graduation-cap certificate-card__icon" aria-hidden="true"></i>
                </div>
                <div class="certificate-card__content">
                    <h3 class="certificate-card__title">${esc(cert.title)}</h3>
                    <p class="certificate-card__institution">${esc(cert.institution || '')}</p>
                    <p class="certificate-card__date"><i class="far fa-calendar-alt" aria-hidden="true"></i> ${esc(cert.date || '')}</p>
                </div>
                ${cert.certificate_link ? `
                    <a href="${esc(cert.certificate_link)}" class="certificate-card__button" target="_blank" rel="noopener noreferrer">
                        <span>Goruntule</span>
                        <i class="fas fa-external-link-alt" aria-hidden="true"></i>
                    </a>
                ` : ''}
            </article>
        `).join('');
    }

    // ─── PROJECTS ──────────────────────────────────────────
    async function renderProjects() {
        const { data } = await db.fetchAll('tbl_projects', { orderBy: 'sort_order' });
        if (!data?.length) return;

        const container = document.querySelector('.projects__container');
        if (!container) return;

        container.innerHTML = data.map(project => {
            const techBadges = (project.tech_stack || '').split(',').map(t => t.trim()).filter(Boolean);
            const statusLabel = project.status === 'soon' ? 'SOON' : project.status === 'active' ? 'Active' : 'Archived';

            return `
                <article class="project-card glass-card">
                    <div class="project-card__thumbnail">
                        ${project.image_url ? `<img src="${esc(project.image_url)}" alt="${esc(project.title)}" loading="lazy">` : ''}
                        <div class="project-card__overlay">
                            <div class="ribbon ribbon--project"><span>${statusLabel}</span></div>
                        </div>
                    </div>
                    <div class="project-card__content">
                        <h3 class="project-card__title">${esc(project.title)}</h3>
                        <p class="project-card__description">${esc(project.description || '')}</p>
                        <div class="project-card__tech-stack">
                            ${techBadges.map(t => `<span class="tech-badge">${esc(t)}</span>`).join('')}
                        </div>
                    </div>
                    <div class="project-card__actions">
                        ${project.demo_url ? `
                            <a href="${esc(project.demo_url)}" class="project-card__button project-card__button--demo" target="_blank" rel="noopener noreferrer">
                                <i class="fas fa-external-link-alt" aria-hidden="true"></i>
                                <span>Canli Demo</span>
                            </a>
                        ` : ''}
                        ${project.github_url ? `
                            <a href="${esc(project.github_url)}" class="project-card__button project-card__button--github" target="_blank" rel="noopener noreferrer">
                                <i class="fab fa-github" aria-hidden="true"></i>
                                <span>GitHub</span>
                            </a>
                        ` : ''}
                    </div>
                </article>
            `;
        }).join('');
    }

    // ─── SOCIAL LINKS ──────────────────────────────────────
    async function renderSocialLinks() {
        const { data } = await db.fetchAll('tbl_social_links', { orderBy: 'sort_order', filters: { is_active: true } });
        if (!data?.length) return;

        const container = document.querySelector('.home__social');
        if (!container) return;

        container.innerHTML = data.map(link => `
            <a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer"
               class="home__social-icon" aria-label="${esc(link.platform)}" role="listitem">
                <i class="${link.icon_class || 'fas fa-link'}" aria-hidden="true"></i>
            </a>
        `).join('');
    }

    // ─── CONTACT INFO ──────────────────────────────────────
    async function renderContactInfo() {
        const { data } = await db.fetchAll('tbl_contact_info', { orderBy: 'sort_order' });
        if (!data?.length) return;

        const container = document.querySelector('.contact__info');
        if (!container) return;

        container.innerHTML = data.map(info => `
            <div class="contact__card glass-card">
                <div class="contact__card-icon">
                    <i class="${info.icon_class || 'fas fa-info-circle'}" aria-hidden="true"></i>
                </div>
                <h3 class="contact__card-title">${esc(info.title || info.type)}</h3>
                <p class="contact__card-info">${esc(info.value)}</p>
                ${info.link ? `
                    <a href="${esc(info.link)}" class="contact__card-link" ${info.type !== 'email' ? 'target="_blank" rel="noopener noreferrer"' : ''}>
                        ${info.type === 'email' ? 'Mesaj Gonder' : 'Goruntule'}
                        <i class="fas fa-arrow-right" aria-hidden="true"></i>
                    </a>
                ` : ''}
            </div>
        `).join('');
    }

    // ─── Initialize ────────────────────────────────────────
    async function init() {
        try {
            await Promise.all([
                renderHero(),
                renderAbout(),
                renderExpertise(),
                renderCertificates(),
                renderProjects(),
                renderSocialLinks(),
                renderContactInfo()
            ]);
        } catch (err) {
            console.warn('[Portfolio] Supabase fetch failed, using static HTML fallback.', err);
        }
    }

    // Public API
    return Object.freeze({ init });
})();

// Auto-initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => PortfolioRenderer.init());
