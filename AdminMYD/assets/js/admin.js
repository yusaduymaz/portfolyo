/**
 * Admin Panel - Modular CRUD with Supabase
 * Uses App namespace (App.auth, App.db, App.storage, App.utils)
 * Event delegation instead of inline onclick handlers
 */

const AdminPanel = (() => {
    'use strict';

    const { auth, db, storage, utils } = App;
    const { escapeHtml: esc, getValue, setValue } = utils;

    let selectedExpertiseCardId = null;

    // ─── Toast ─────────────────────────────────────────────
    function toast(message, type = 'success') {
        let el = document.getElementById('admin-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'admin-toast';
            el.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;padding:14px 24px;border-radius:12px;font-size:.9rem;font-weight:500;color:#fff;box-shadow:0 8px 32px rgba(0,0,0,.3);transform:translateY(100px);opacity:0;transition:all .3s ease;';
            document.body.appendChild(el);
        }
        el.textContent = message;
        el.style.background = type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#f59e0b';
        requestAnimationFrame(() => { el.style.transform = 'translateY(0)'; el.style.opacity = '1'; });
        setTimeout(() => { el.style.transform = 'translateY(100px)'; el.style.opacity = '0'; }, 3000);
    }

    // ─── Result handler shortcut ───────────────────────────
    function handleResult(error, successMsg) {
        toast(error ? `Hata: ${error.message}` : successMsg, error ? 'error' : 'success');
        return !error;
    }

    // ─── File Upload ───────────────────────────────────────
    function initFileUpload(fileId, previewId, urlId, folder) {
        const input = document.getElementById(fileId);
        if (!input) return;

        input.addEventListener('change', async () => {
            const file = input.files[0];
            if (!file) return;

            const preview = document.getElementById(previewId);
            if (preview) preview.innerHTML = '<div class="upload-status uploading"><i class="fas fa-spinner fa-spin"></i> Yukleniyor...</div>';

            const { url, error } = await storage.upload(file, folder);

            if (error) {
                if (preview) preview.innerHTML = `<div class="upload-status error">Hata: ${error.message}</div>`;
                return toast(`Yukleme hatasi: ${error.message}`, 'error');
            }

            const urlInput = document.getElementById(urlId);
            if (urlInput) urlInput.value = url;

            if (preview && file.type.startsWith('image/')) {
                preview.innerHTML = `<img src="${url}" alt="Onizleme"><div class="upload-status success">Yuklendi!</div>`;
            } else if (preview) {
                preview.innerHTML = `<div class="upload-status success">${file.name} yuklendi!</div>`;
            }
            toast('Dosya yuklendi!');
        });
    }

    // ─── HOME (tbl_first) ──────────────────────────────────
    const Home = {
        async load() {
            const { data } = await db.fetchAll('tbl_first', { limit: 1 });
            if (!data?.[0]) return;
            const r = data[0];
            ['firstId:id', 'websiteTitle:website_title', 'navTitle:nav_title', 'firstTitle:title',
             'firstSubtitle:subtitle', 'firstSubtitle2:subtitle2', 'firstDescription:description',
             'firstImageUrl:image_url', 'firstCvUrl:cv_url'
            ].forEach(m => { const [el, key] = m.split(':'); setValue(el, r[key]); });
        },
        bindForms() {
            document.getElementById('homeFirstForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = getValue('firstId');
                const payload = { website_title: getValue('websiteTitle'), nav_title: getValue('navTitle'), title: getValue('firstTitle'), subtitle: getValue('firstSubtitle'), subtitle2: getValue('firstSubtitle2'), description: getValue('firstDescription') };
                const { error } = id ? await db.update('tbl_first', Number(id), payload) : await db.insert('tbl_first', payload);
                if (handleResult(error, 'Hero guncellendi!') && !id) await this.load();
            });
            document.getElementById('homeMediaForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = getValue('firstId');
                if (!id) return toast('Once ana kaydi olusturun.', 'error');
                const { error } = await db.update('tbl_first', Number(id), { image_url: getValue('firstImageUrl'), cv_url: getValue('firstCvUrl') });
                handleResult(error, 'Gorsel/linkler guncellendi!');
            });
        }
    };

    // ─── ABOUT (tbl_abouts + tbl_abouts_cards) ─────────────
    const About = {
        async load() {
            const { data } = await db.fetchAll('tbl_abouts', { limit: 1 });
            if (data?.[0]) {
                const r = data[0];
                setValue('aboutId', r.id); setValue('aboutTitle', r.title);
                setValue('aboutSubTitle', r.sub_title); setValue('aboutDescription', r.description);
                setValue('aboutDescription2', r.description2);
            }
            await this.loadCards();
        },
        async loadCards() {
            const { data } = await db.fetchAll('tbl_abouts_cards', { orderBy: 'sort_order' });
            const tbody = document.querySelector('#page-about .table tbody');
            if (!tbody) return;
            if (!data?.length) { tbody.innerHTML = '<tr><td colspan="6">Henuz kart yok.</td></tr>'; return; }
            tbody.innerHTML = data.map(c => `<tr><td>${c.id}</td><td>${esc(c.card_icon)}</td><td>${esc(c.card_baslik)}</td><td>${esc(c.card_alt_baslik)}</td><td>${esc(c.card_alt_baslik2)}</td><td><button class="btn btn-sm btn-outline" data-action="edit-about-card" data-id="${c.id}">Duzenle</button> <button class="btn btn-sm btn-outline" data-action="delete-about-card" data-id="${c.id}">Sil</button></td></tr>`).join('');
        },
        bindForms() {
            document.getElementById('aboutMainForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = getValue('aboutId');
                const payload = { title: getValue('aboutTitle'), sub_title: getValue('aboutSubTitle'), description: getValue('aboutDescription'), description2: getValue('aboutDescription2') };
                const { error } = id ? await db.update('tbl_abouts', Number(id), payload) : await db.insert('tbl_abouts', payload);
                if (handleResult(error, 'Hakkimda guncellendi!') && !id) await this.load();
            });
            document.getElementById('aboutCardForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = getValue('aboutCardId');
                const payload = { card_icon: getValue('aboutCardIcon'), card_baslik: getValue('aboutCardBaslik'), card_alt_baslik: getValue('aboutCardAltBaslik'), card_alt_baslik2: getValue('aboutCardAltBaslik2') };
                const { error } = id ? await db.update('tbl_abouts_cards', Number(id), payload) : await db.insert('tbl_abouts_cards', payload);
                handleResult(error, id ? 'Kart guncellendi!' : 'Kart eklendi!');
                e.target.reset(); await this.loadCards();
            });
        },
        async edit(id) {
            const { data } = await db.fetchOne('tbl_abouts_cards', id);
            if (!data) return;
            setValue('aboutCardId', data.id); setValue('aboutCardIcon', data.card_icon);
            setValue('aboutCardBaslik', data.card_baslik); setValue('aboutCardAltBaslik', data.card_alt_baslik);
            setValue('aboutCardAltBaslik2', data.card_alt_baslik2);
        },
        async delete(id) {
            if (!confirm('Bu karti silmek istediginize emin misiniz?')) return;
            handleResult((await db.remove('tbl_abouts_cards', id)).error, 'Kart silindi!');
            await this.loadCards();
        }
    };

    // ─── EXPERTISE (tbl_expertise_cards + items) ───────────
    const Expertise = {
        async loadCards() {
            const { data } = await db.fetchAll('tbl_expertise_cards', { orderBy: 'sort_order' });
            const tbody = document.getElementById('expertiseCardsTableBody');
            if (!tbody) return;
            if (!data?.length) { tbody.innerHTML = '<tr><td colspan="5">Henuz kart yok.</td></tr>'; return; }
            tbody.innerHTML = data.map(c => `<tr><td>${c.id}</td><td>${esc(c.title)}</td><td>${esc(c.subtitle)}</td><td>${esc(c.tag)}</td><td><button class="btn btn-sm btn-outline" data-action="edit-exp-card" data-id="${c.id}">Duzenle</button> <button class="btn btn-sm btn-outline" data-action="delete-exp-card" data-id="${c.id}">Sil</button> <button class="btn btn-sm btn-primary" data-action="select-exp-card" data-id="${c.id}" data-title="${esc(c.title)}">Items</button></td></tr>`).join('');
        },
        async loadItems(cardId) {
            const { data } = await db.fetchAll('tbl_expertise_items', { orderBy: 'sort_order', filters: { card_id: cardId } });
            const tbody = document.getElementById('expertiseItemsTableBody');
            if (!tbody) return;
            if (!data?.length) { tbody.innerHTML = '<tr><td colspan="5">Madde yok.</td></tr>'; return; }
            tbody.innerHTML = data.map(i => `<tr><td>${i.id}</td><td>${esc(i.icon_class)}</td><td>${esc(i.title)}</td><td>${esc(i.description)}</td><td><button class="btn btn-sm btn-outline" data-action="edit-exp-item" data-id="${i.id}">Duzenle</button> <button class="btn btn-sm btn-outline" data-action="delete-exp-item" data-id="${i.id}">Sil</button></td></tr>`).join('');
        },
        bindForms() {
            document.getElementById('expertiseCardForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = getValue('expertiseCardId');
                const payload = { title: getValue('expertiseCardTitle'), subtitle: getValue('expertiseCardSubtitle'), tag: getValue('expertiseCardTag') };
                const { error } = id ? await db.update('tbl_expertise_cards', Number(id), payload) : await db.insert('tbl_expertise_cards', payload);
                handleResult(error, id ? 'Kart guncellendi!' : 'Kart eklendi!');
                e.target.reset(); await this.loadCards();
            });
            document.getElementById('expertiseItemForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (!selectedExpertiseCardId) return toast('Once bir kart secin.', 'error');
                const id = getValue('expertiseItemId');
                const payload = { card_id: selectedExpertiseCardId, icon_class: getValue('expertiseItemIconClass'), title: getValue('expertiseItemTitle'), description: getValue('expertiseItemDescription') };
                const { error } = id ? await db.update('tbl_expertise_items', Number(id), payload) : await db.insert('tbl_expertise_items', payload);
                handleResult(error, id ? 'Madde guncellendi!' : 'Madde eklendi!');
                e.target.reset(); await this.loadItems(selectedExpertiseCardId);
            });
        },
        selectCard(id, title) {
            selectedExpertiseCardId = id;
            const info = document.getElementById('selectedCardInfo');
            if (info) info.textContent = `#${id} - ${title}`;
            this.loadItems(id);
        },
        async editCard(id) {
            const { data } = await db.fetchOne('tbl_expertise_cards', id);
            if (!data) return;
            setValue('expertiseCardId', data.id); setValue('expertiseCardTitle', data.title);
            setValue('expertiseCardSubtitle', data.subtitle); setValue('expertiseCardTag', data.tag);
        },
        async deleteCard(id) {
            if (!confirm('Bu karti ve maddelerini silmek istediginize emin misiniz?')) return;
            handleResult((await db.remove('tbl_expertise_cards', id)).error, 'Kart silindi!');
            await this.loadCards();
            if (selectedExpertiseCardId === id) { selectedExpertiseCardId = null; }
        },
        async editItem(id) {
            const { data } = await db.fetchOne('tbl_expertise_items', id);
            if (!data) return;
            setValue('expertiseItemId', data.id); setValue('expertiseItemIconClass', data.icon_class);
            setValue('expertiseItemTitle', data.title); setValue('expertiseItemDescription', data.description);
        },
        async deleteItem(id) {
            if (!confirm('Bu maddeyi silmek istediginize emin misiniz?')) return;
            handleResult((await db.remove('tbl_expertise_items', id)).error, 'Madde silindi!');
            if (selectedExpertiseCardId) await this.loadItems(selectedExpertiseCardId);
        }
    };

    // ─── CERTIFICATES (tbl_certificates) ───────────────────
    const Certificates = {
        async load() {
            const { data } = await db.fetchAll('tbl_certificates', { orderBy: 'sort_order' });
            const tbody = document.querySelector('#page-certificates .table tbody');
            if (!tbody) return;
            if (!data?.length) { tbody.innerHTML = '<tr><td colspan="6">Henuz sertifika yok.</td></tr>'; return; }
            tbody.innerHTML = data.map(c => `<tr><td>${c.id}</td><td>${esc(c.title)}</td><td>${esc(c.institution)}</td><td>${esc(c.date)}</td><td>${c.certificate_link ? `<a href="${esc(c.certificate_link)}" target="_blank">Gor</a>` : '-'}</td><td><button class="btn btn-sm btn-outline" data-action="edit-cert" data-id="${c.id}">Duzenle</button> <button class="btn btn-sm btn-outline" data-action="delete-cert" data-id="${c.id}">Sil</button></td></tr>`).join('');
        },
        bindForms() {
            document.getElementById('certificateForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = getValue('certificateId');
                const payload = { title: getValue('certificateTitle'), institution: getValue('certificateInstitution'), date: getValue('certificateDate'), certificate_link: getValue('certificateLink') };
                const { error } = id ? await db.update('tbl_certificates', Number(id), payload) : await db.insert('tbl_certificates', payload);
                handleResult(error, id ? 'Sertifika guncellendi!' : 'Sertifika eklendi!');
                e.target.reset(); await this.load();
            });
        },
        async edit(id) {
            const { data } = await db.fetchOne('tbl_certificates', id);
            if (!data) return;
            setValue('certificateId', data.id); setValue('certificateTitle', data.title);
            setValue('certificateInstitution', data.institution); setValue('certificateDate', data.date);
            setValue('certificateLink', data.certificate_link);
        },
        async delete(id) {
            if (!confirm('Sertifikayi silmek istediginize emin misiniz?')) return;
            handleResult((await db.remove('tbl_certificates', id)).error, 'Sertifika silindi!');
            await this.load();
        }
    };

    // ─── PROJECTS (tbl_projects) ───────────────────────────
    const Projects = {
        async load() {
            const { data } = await db.fetchAll('tbl_projects', { orderBy: 'sort_order' });
            const tbody = document.querySelector('#page-projects .table tbody');
            if (!tbody) return;
            if (!data?.length) { tbody.innerHTML = '<tr><td colspan="7">Henuz proje yok.</td></tr>'; return; }
            tbody.innerHTML = data.map(p => `<tr><td>${p.id}</td><td>${esc(p.title)}</td><td>${esc(p.tech_stack)}</td><td>${p.github_url ? `<a href="${esc(p.github_url)}" target="_blank">Github</a>` : '-'}</td><td>${p.demo_url ? `<a href="${esc(p.demo_url)}" target="_blank">Demo</a>` : '-'}</td><td>${p.created_date || '-'}</td><td><button class="btn btn-sm btn-outline" data-action="edit-project" data-id="${p.id}">Duzenle</button> <button class="btn btn-sm btn-outline" data-action="delete-project" data-id="${p.id}">Sil</button></td></tr>`).join('');
        },
        bindForms() {
            document.querySelector('#page-projects .form')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = getValue('projectId');
                const payload = { title: getValue('projectTitle'), description: getValue('projectDescription'), image_url: getValue('projectImageUrl'), github_url: getValue('projectGithubUrl'), demo_url: getValue('projectDemoUrl'), tech_stack: getValue('projectTechStack'), created_date: getValue('projectCreatedDate') || null };
                const { error } = id ? await db.update('tbl_projects', Number(id), payload) : await db.insert('tbl_projects', payload);
                handleResult(error, id ? 'Proje guncellendi!' : 'Proje eklendi!');
                e.target.reset(); await this.load();
            });
        },
        async edit(id) {
            const { data } = await db.fetchOne('tbl_projects', id);
            if (!data) return;
            setValue('projectId', data.id); setValue('projectTitle', data.title);
            setValue('projectDescription', data.description); setValue('projectImageUrl', data.image_url);
            setValue('projectGithubUrl', data.github_url); setValue('projectDemoUrl', data.demo_url);
            setValue('projectTechStack', data.tech_stack); setValue('projectCreatedDate', data.created_date);
        },
        async delete(id) {
            if (!confirm('Projeyi silmek istediginize emin misiniz?')) return;
            handleResult((await db.remove('tbl_projects', id)).error, 'Proje silindi!');
            await this.load();
        }
    };

    // ─── MESSAGES (tbl_messages) ───────────────────────────
    const Messages = {
        async load() {
            const { data } = await db.fetchAll('tbl_messages', { orderBy: 'sent_date', ascending: false });
            const tbody = document.querySelector('#page-contact .table tbody');
            if (!tbody) return;
            if (!data?.length) { tbody.innerHTML = '<tr><td colspan="7">Henuz mesaj yok.</td></tr>'; return; }
            tbody.innerHTML = data.map(m => `<tr style="${!m.is_read ? 'font-weight:600' : ''}"><td>${m.id}</td><td>${esc(m.full_name)}</td><td>${esc(m.email)}</td><td>${esc(m.subject)}</td><td>${esc(m.content)}</td><td>${m.sent_date ? new Date(m.sent_date).toLocaleString('tr-TR') : '-'}</td><td>${m.is_read ? '<span style="color:#10b981">Okundu</span>' : `<button class="btn btn-sm btn-outline" data-action="mark-read" data-id="${m.id}">Okundu Yap</button>`}</td></tr>`).join('');
        },
        async markRead(id) {
            handleResult((await db.update('tbl_messages', id, { is_read: true })).error, 'Okundu olarak isaretlendi!');
            await this.load();
        }
    };

    // ─── EVENT DELEGATION (single listener for all table actions) ──
    function bindEventDelegation() {
        document.querySelector('.admin-content')?.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;

            const action = btn.dataset.action;
            const id = Number(btn.dataset.id);

            const actions = {
                'edit-about-card':   () => About.edit(id),
                'delete-about-card': () => About.delete(id),
                'edit-exp-card':     () => Expertise.editCard(id),
                'delete-exp-card':   () => Expertise.deleteCard(id),
                'select-exp-card':   () => Expertise.selectCard(id, btn.dataset.title),
                'edit-exp-item':     () => Expertise.editItem(id),
                'delete-exp-item':   () => Expertise.deleteItem(id),
                'edit-cert':         () => Certificates.edit(id),
                'delete-cert':       () => Certificates.delete(id),
                'edit-project':      () => Projects.edit(id),
                'delete-project':    () => Projects.delete(id),
                'mark-read':         () => Messages.markRead(id),
            };

            if (actions[action]) await actions[action]();
        });
    }

    // ─── NAV + SIDEBAR ─────────────────────────────────────
    function bindNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const pages = document.querySelectorAll('.page');
        const pageTitle = document.getElementById('pageTitle');
        const sidebar = document.querySelector('.admin-sidebar');

        document.getElementById('sidebarToggle')?.addEventListener('click', () => sidebar?.classList.toggle('open'));

        navLinks.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.page;
                if (!target) return;
                navLinks.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                pages.forEach(p => { p.classList.toggle('active', p.id === `page-${target}`); });
                if (pageTitle) pageTitle.textContent = btn.textContent.trim();
                if (window.innerWidth <= 768) sidebar?.classList.remove('open');
            });
        });

        document.querySelectorAll('[data-page-open]').forEach(btn => {
            btn.addEventListener('click', () => {
                const navBtn = document.querySelector(`.nav-link[data-page="${btn.dataset.pageOpen}"]`);
                if (navBtn) navBtn.click();
            });
        });
    }

    // ─── INIT ──────────────────────────────────────────────
    async function init() {
        const isAuthed = await auth.requireAuth();
        if (!isAuthed) return; // page stays hidden, redirecting...

        // Security: reveal admin content only after auth verified
        document.body.classList.add('auth-verified');

        // Security: auto-redirect if session expires while on page
        auth.startSessionMonitor();

        const user = await auth.getCurrentUser();
        if (user) {
            const nameEl = document.querySelector('.user-name');
            const avatarEl = document.querySelector('.user-avatar');
            if (nameEl) nameEl.textContent = user.email || 'Admin';
            if (avatarEl) avatarEl.textContent = (user.email || 'A').charAt(0).toUpperCase();
        }

        document.getElementById('btnLogout')?.addEventListener('click', async () => {
            await auth.signOut();
            window.location.href = '/loginpanel/login.html';
        });

        // Password change
        document.getElementById('adminAccountForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pw = getValue('adminPassword');
            if (!pw || pw.length < 6) return toast('Sifre en az 6 karakter olmali.', 'error');
            const { error } = await auth.updatePassword(pw);
            handleResult(error, 'Sifre guncellendi!');
            if (!error) setValue('adminPassword', '');
        });
        if (user) setValue('adminEmail', user.email);

        bindNavigation();
        bindEventDelegation();

        // Bind all form handlers
        Home.bindForms();
        About.bindForms();
        Expertise.bindForms();
        Certificates.bindForms();
        Projects.bindForms();

        // File uploads
        initFileUpload('heroImageFile', 'heroImagePreview', 'firstImageUrl', 'hero');
        initFileUpload('cvFile', null, 'firstCvUrl', 'cv');
        initFileUpload('projectImageFile', 'projectImagePreview', 'projectImageUrl', 'projects');

        // Load all data
        await Promise.all([
            Home.load(), About.load(), Expertise.loadCards(),
            Certificates.load(), Projects.load(), Messages.load()
        ]);
    }

    return Object.freeze({ init });
})();

document.addEventListener('DOMContentLoaded', () => AdminPanel.init());