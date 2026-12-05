(() => {
    // Compute age from date of birth
    const ageEl = document.getElementById('user-age');
    let computedAge = null;
    if (ageEl && ageEl.dataset.dob) {
        const [birthYear, birthMonth, birthDay] = ageEl.dataset.dob.split('-').map(Number);
        const now = new Date();
        computedAge = now.getFullYear() - birthYear;
        const hasHadBirthday =
            now.getMonth() + 1 > birthMonth ||
            (now.getMonth() + 1 === birthMonth && now.getDate() >= birthDay);
        if (!hasHadBirthday) {
            computedAge -= 1;
        }
    }

    // Bilingual content (Thai / English) loaded from translations.json
    let translations = {};

    const langButtons = document.querySelectorAll('.lang-switch__btn');
    let currentLang = 'th';
    try {
        const saved = localStorage.getItem('resume-lang');
        if (saved === 'th' || saved === 'en') currentLang = saved;
    } catch {
        // Ignore storage access errors
    }

    const resolveCaption = (key, fallback) => {
        if (key && translations[currentLang] && translations[currentLang][key]) {
            return translations[currentLang][key];
        }
        return fallback || '';
    };

    const applyLanguage = (lang) => {
        currentLang = lang;
        document.documentElement.lang = lang;

        try {
            localStorage.setItem('resume-lang', lang);
        } catch {
            // Ignore storage access errors
        }

        langButtons.forEach((btn) => {
            const isActive = btn.dataset.langBtn === lang;
            btn.classList.toggle('is-active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });

        if (ageEl && computedAge !== null) {
            ageEl.textContent = lang === 'en' ? `Age ${computedAge}` : `อายุ ${computedAge} ปี`;
        }

        const dict = translations[lang];
        if (!dict) return;

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.dataset.i18n;
            if (dict[key] !== undefined) el.textContent = dict[key];
        });

        document.querySelectorAll('[data-i18n-html]').forEach((el) => {
            const key = el.dataset.i18nHtml;
            if (dict[key] !== undefined) el.innerHTML = dict[key];
        });

        document.querySelectorAll('[data-i18n-caption]').forEach((el) => {
            if (el.tagName !== 'IMG') return;
            const media = el.closest('.project-card__media');
            const activeSwitch = media ? media.querySelector('.project-card__switch-btn.is-active') : null;
            if (activeSwitch) {
                el.dataset.lightboxCaption = resolveCaption(
                    activeSwitch.dataset.i18nCaption,
                    activeSwitch.dataset.caption || activeSwitch.dataset.alt
                );
            } else {
                el.dataset.lightboxCaption = resolveCaption(el.dataset.i18nCaption, el.dataset.lightboxCaption);
            }
        });
    };

    langButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextLang = btn.dataset.langBtn;
            if (nextLang && nextLang !== currentLang) {
                applyLanguage(nextLang);
            }
        });
    });

    applyLanguage(currentLang);

    fetch('translations.json')
        .then((response) => {
            if (!response.ok) {
                throw new Error(`Failed to load translations.json: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            translations = data;
            applyLanguage(currentLang);
        })
        .catch((error) => {
            console.error(error);
        });

    // Project language filter
    const filterButtons = document.querySelectorAll('.project-filter__btn');
    const projectCards = document.querySelectorAll('.resume__projects .project-card[data-lang]');
    if (filterButtons.length > 0 && projectCards.length > 0) {
        const getCardLangs = (card) => (card.dataset.lang || '').trim().toLowerCase().split(/\s+/).filter(Boolean);

        // Sync category counts from rendered project cards
        filterButtons.forEach((btn) => {
            const countEl = btn.querySelector('.project-filter__count');
            const filter = (btn.dataset.filter || 'all').toLowerCase();
            if (!countEl) return;
            const count = filter === 'all'
                ? projectCards.length
                : Array.from(projectCards).filter((card) => getCardLangs(card).includes(filter)).length;
            countEl.textContent = String(count);
        });

        let activeFilter = 'all';

        const applyFilter = (nextFilter) => {
            activeFilter = nextFilter;
            filterButtons.forEach((btn) => {
                const isActive = (btn.dataset.filter || '').toLowerCase() === activeFilter;
                btn.classList.toggle('is-active', isActive);
                btn.setAttribute('aria-pressed', String(isActive));
            });
            projectCards.forEach((card) => {
                const matches = activeFilter === 'all' || getCardLangs(card).includes(activeFilter);
                card.hidden = !matches;
            });
        };

        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const targetFilter = (btn.dataset.filter || 'all').toLowerCase();
                // Clicking the already-active language toggles back to All
                const nextFilter = targetFilter === activeFilter && targetFilter !== 'all' ? 'all' : targetFilter;
                applyFilter(nextFilter);
            });
        });
    }

    // Project image switcher (for cards with multiple preview screenshots)
    document.querySelectorAll('.project-card__media').forEach((media) => {
        const img = media.querySelector('.project-card__img');
        const buttons = media.querySelectorAll('.project-card__switch-btn');
        if (!img || buttons.length === 0) return;

        buttons.forEach((btn) => {
            btn.addEventListener('click', (event) => {
                event.stopPropagation();
                const { src, alt, caption, i18nCaption } = btn.dataset;
                if (!src) return;

                img.src = src;
                if (alt) img.alt = alt;
                img.dataset.lightboxSrc = src;
                img.dataset.lightboxCaption = resolveCaption(i18nCaption, caption || alt);

                buttons.forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
            });
        });
    });

    // Minimal lightbox modal for inspecting project screenshots
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    if (!lightbox || !lightboxImg || !lightboxCaption) return;

    const openLightbox = (src, alt, caption) => {
        lightboxImg.src = src;
        lightboxImg.alt = alt || '';
        lightboxCaption.textContent = caption || '';
        lightbox.hidden = false;
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        lightbox.hidden = true;
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImg.src = '';
        document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
        el.addEventListener('click', () => {
            openLightbox(
                el.dataset.lightboxSrc,
                el.alt,
                el.dataset.lightboxCaption
            );
        });
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
        el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !lightbox.hidden) {
            closeLightbox();
        }
    });
})();
