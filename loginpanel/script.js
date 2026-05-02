/**
 * Login Page - Auth Handler
 * Uses App.auth from the shared namespace.
 */

const LoginPage = (() => {
    'use strict';

    const { auth, rateLimiter } = App;

    function showError(container, textEl, message) {
        textEl.textContent = message;
        container.classList.add('show');
        setTimeout(() => container.classList.remove('show'), 6000);
    }

    function setLoading(btn, isLoading) {
        btn.classList.toggle('loading', isLoading);
        btn.disabled = isLoading;
    }

    async function init() {
        await auth.redirectIfLoggedIn();

        const form = document.getElementById('loginForm');
        const emailInput = document.getElementById('loginEmail');
        const passwordInput = document.getElementById('loginPassword');
        const submitBtn = document.getElementById('loginSubmitBtn');
        const errorContainer = document.getElementById('loginError');
        const errorText = document.getElementById('loginErrorText');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            errorContainer.classList.remove('show');

            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!email || !password) {
                return showError(errorContainer, errorText, 'E-posta ve sifre alanlari zorunludur.');
            }

            // Rate limiting check
            if (!rateLimiter.canAttempt()) {
                const secs = rateLimiter.remainingSeconds();
                return showError(errorContainer, errorText, `Cok fazla deneme. ${secs} saniye sonra tekrar deneyin.`);
            }

            setLoading(submitBtn, true);

            try {
                const { data, error } = await auth.signIn(email, password);

                if (error) {
                    rateLimiter.recordAttempt();
                    const messages = {
                        'Invalid login credentials': 'Gecersiz e-posta veya sifre.',
                        'Email not confirmed': 'E-posta adresi dogrulanmamis.',
                        'Too many requests': 'Cok fazla deneme. Lutfen bekleyin.',
                    };
                    showError(errorContainer, errorText, messages[error.message] || error.message || 'Giris basarisiz.');
                    setLoading(submitBtn, false);
                    return;
                }

                if (data?.session) {
                    // Verify user is an authorized admin
                    if (!auth.isAdmin(data.session.user)) {
                        await auth.signOut();
                        showError(errorContainer, errorText, 'Bu hesabin admin yetkisi yok.');
                        setLoading(submitBtn, false);
                        return;
                    }
                    window.location.href = '/AdminMYD/index.html';
                }
            } catch (err) {
                showError(errorContainer, errorText, 'Baglanti hatasi. Internet baglantinizi kontrol edin.');
                setLoading(submitBtn, false);
            }
        });

        // Input focus effects
        document.querySelectorAll('input[type="email"], input[type="password"]').forEach(input => {
            input.addEventListener('focus', () => input.parentElement.classList.add('focused'));
            input.addEventListener('blur', () => input.parentElement.classList.remove('focused'));
        });
    }

    return Object.freeze({ init });
})();

document.addEventListener('DOMContentLoaded', () => LoginPage.init());
