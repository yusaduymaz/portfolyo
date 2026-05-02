/**
 * ============================================
 * App - Portfolio Application Core
 * ============================================
 * Single global namespace for the entire app.
 * Sub-modules: App.auth, App.db, App.storage
 *
 * Usage:
 *   await App.auth.signIn(email, password)
 *   await App.db.fetchAll('tbl_projects')
 *   await App.storage.upload(file, 'projects')
 */

const App = (() => {
    'use strict';

    // ─── Configuration ─────────────────────────────────────
    const CONFIG = {
        SUPABASE_URL: 'https://nwmkgoaixtdxnvobhlvi.supabase.co',
        SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im53bWtnb2FpeHRkeG52b2JobHZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3MTg4NzAsImV4cCI6MjA5MzI5NDg3MH0.PPguYgw2dgC7zNAl0VVa0lE15LUPDNujynu9EvFNoxA',
        LOGIN_PATH: '/loginpanel/login.html',
        ADMIN_PATH: '/AdminMYD/index.html',
        STORAGE_BUCKET: 'portfolio-images',
        // Admin email whitelist - only these emails can access the admin panel.
        // Empty array = allow any authenticated user. Add emails to restrict access.
        // Example: ['yusaduymazz@gmail.com', 'admin@example.com']
        ADMIN_EMAILS: []
    };

    // ─── Supabase Client (singleton) ───────────────────────
    let _client = null;

    function getClient() {
        if (_client) return _client;

        if (typeof window.supabase === 'undefined' || !window.supabase.createClient) {
            console.error('[App] Supabase SDK not loaded.');
            return null;
        }

        _client = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
        return _client;
    }

    // ─── Auth Module ───────────────────────────────────────
    const auth = {
        async signIn(email, password) {
            const client = getClient();
            if (!client) return { data: null, error: { message: 'Client not initialized' } };

            const { data, error } = await client.auth.signInWithPassword({ email, password });
            return { data, error };
        },

        async signOut() {
            const client = getClient();
            if (!client) return { error: { message: 'Client not initialized' } };

            const { error } = await client.auth.signOut();
            return { error };
        },

        async getSession() {
            const client = getClient();
            if (!client) return { session: null, error: { message: 'Client not initialized' } };

            const { data, error } = await client.auth.getSession();
            return { session: data?.session || null, error };
        },

        async getCurrentUser() {
            const { session } = await this.getSession();
            return session?.user || null;
        },

        async requireAuth() {
            const { session } = await this.getSession();
            if (!session) {
                window.location.href = CONFIG.LOGIN_PATH;
                return false;
            }
            // Check email whitelist
            if (!this.isAdmin(session.user)) {
                await this.signOut();
                window.location.href = CONFIG.LOGIN_PATH;
                return false;
            }
            return true;
        },

        isAdmin(user) {
            if (!user?.email) return false;
            if (CONFIG.ADMIN_EMAILS.length === 0) return true; // empty = allow all
            return CONFIG.ADMIN_EMAILS.includes(user.email.toLowerCase());
        },

        async redirectIfLoggedIn() {
            const { session } = await this.getSession();
            if (session) {
                window.location.href = CONFIG.ADMIN_PATH;
                return true;
            }
            return false;
        },

        onAuthStateChange(callback) {
            const client = getClient();
            if (!client) return;
            client.auth.onAuthStateChange(callback);
        },

        async updatePassword(newPassword) {
            const client = getClient();
            if (!client) return { error: { message: 'Client not initialized' } };
            return await client.auth.updateUser({ password: newPassword });
        },

        /**
         * Start listening for session changes.
         * Auto-redirects to login on SIGNED_OUT event (session expired/revoked).
         * Call this on protected pages after successful auth check.
         */
        startSessionMonitor() {
            this.onAuthStateChange((event) => {
                if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED' && !event) {
                    window.location.href = CONFIG.LOGIN_PATH;
                }
            });
        }
    };

    // ─── Rate Limiter ──────────────────────────────────────
    // Prevents brute-force login attempts on client side.
    const rateLimiter = {
        _attempts: [],
        MAX_ATTEMPTS: 5,
        WINDOW_MS: 5 * 60 * 1000, // 5 minutes

        canAttempt() {
            const now = Date.now();
            this._attempts = this._attempts.filter(t => now - t < this.WINDOW_MS);
            return this._attempts.length < this.MAX_ATTEMPTS;
        },

        recordAttempt() {
            this._attempts.push(Date.now());
        },

        remainingSeconds() {
            if (this._attempts.length === 0) return 0;
            const oldest = this._attempts[0];
            const unlockAt = oldest + this.WINDOW_MS;
            return Math.max(0, Math.ceil((unlockAt - Date.now()) / 1000));
        }
    };

    // ─── Database Module ───────────────────────────────────
    const db = {
        async fetchAll(table, options = {}) {
            const client = getClient();
            if (!client) return { data: null, error: { message: 'Client not initialized' } };

            let query = client.from(table).select('*');

            if (options.orderBy) {
                query = query.order(options.orderBy, { ascending: options.ascending !== false });
            }
            if (options.filters) {
                for (const [col, val] of Object.entries(options.filters)) {
                    query = query.eq(col, val);
                }
            }
            if (options.limit) {
                query = query.limit(options.limit);
            }

            return await query;
        },

        async fetchOne(table, id) {
            const client = getClient();
            if (!client) return { data: null, error: { message: 'Client not initialized' } };

            return await client.from(table).select('*').eq('id', id).single();
        },

        async insert(table, row) {
            const client = getClient();
            if (!client) return { data: null, error: { message: 'Client not initialized' } };

            return await client.from(table).insert(row).select().single();
        },

        async update(table, id, updates) {
            const client = getClient();
            if (!client) return { data: null, error: { message: 'Client not initialized' } };

            return await client.from(table).update(updates).eq('id', id).select().single();
        },

        async remove(table, id) {
            const client = getClient();
            if (!client) return { error: { message: 'Client not initialized' } };

            return await client.from(table).delete().eq('id', id);
        }
    };

    // ─── Storage Module ────────────────────────────────────
    const storage = {
        async upload(file, folder = 'general') {
            const client = getClient();
            if (!client) return { url: null, error: { message: 'Client not initialized' } };

            const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
            const filePath = `${folder}/${Date.now()}_${safeName}`;

            const { data, error } = await client.storage
                .from(CONFIG.STORAGE_BUCKET)
                .upload(filePath, file, { cacheControl: '3600', upsert: false });

            if (error) return { url: null, error };

            const { data: urlData } = client.storage
                .from(CONFIG.STORAGE_BUCKET)
                .getPublicUrl(data.path);

            return { url: urlData.publicUrl, error: null };
        },

        async remove(filePath) {
            const client = getClient();
            if (!client) return { error: { message: 'Client not initialized' } };

            return await client.storage
                .from(CONFIG.STORAGE_BUCKET)
                .remove([filePath]);
        },

        getPublicUrl(filePath) {
            const client = getClient();
            if (!client) return '';

            const { data } = client.storage
                .from(CONFIG.STORAGE_BUCKET)
                .getPublicUrl(filePath);

            return data.publicUrl;
        },

        pathFromUrl(url) {
            if (!url) return null;
            const marker = `/storage/v1/object/public/${CONFIG.STORAGE_BUCKET}/`;
            const idx = url.indexOf(marker);
            return idx === -1 ? null : url.substring(idx + marker.length);
        }
    };

    // ─── Utility Module ────────────────────────────────────
    const utils = {
        escapeHtml(text) {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        },

        getValue(id) {
            const el = document.getElementById(id);
            return el ? el.value.trim() : '';
        },

        setValue(id, value) {
            const el = document.getElementById(id);
            if (el) el.value = value || '';
        }
    };

    // ─── Public API ────────────────────────────────────────
    return Object.freeze({ auth, db, storage, utils, rateLimiter });
})();
