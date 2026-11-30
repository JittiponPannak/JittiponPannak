(() => {
    // Project image switcher (for cards with multiple preview screenshots)
    document.querySelectorAll('.project-card__media').forEach((media) => {
        const stack = media.querySelector('.project-card__stack');
        if (stack) return;

        const img = media.querySelector('.project-card__img');
        const buttons = media.querySelectorAll('.project-card__switch-btn');
        if (!img || buttons.length === 0) return;

        buttons.forEach((btn) => {
            btn.addEventListener('click', (event) => {
                event.stopPropagation();
                const { src, alt, caption } = btn.dataset;
                if (!src) return;

                img.src = src;
                if (alt) img.alt = alt;
                img.dataset.lightboxSrc = src;
                img.dataset.lightboxCaption = caption || alt || '';

                buttons.forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
            });
        });
    });

    // Minimal lightbox modal for inspecting project screenshots
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    const openLightbox = (src, alt, caption) => {
        if (!lightbox || !lightboxImg || !lightboxCaption || !src) return;
        lightboxImg.src = src;
        lightboxImg.alt = alt || '';
        lightboxCaption.textContent = caption || '';
        lightbox.hidden = false;
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        if (!lightbox || !lightboxImg) return;
        lightbox.hidden = true;
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImg.src = '';
        document.body.style.overflow = '';
    };

    // Interactive card stack (bring-to-front on hover/focus/tap + lightbox on front/hovered click)
    document.querySelectorAll('.project-card__media--stack').forEach((media) => {
        const cards = Array.from(media.querySelectorAll('[data-stack-card]'));
        const buttons = Array.from(media.querySelectorAll('[data-stack-target]'));
        if (cards.length === 0) return;

        const setFrontCard = (targetIndex) => {
            cards.forEach((card) => {
                card.classList.toggle('is-front', card.dataset.stackCard === targetIndex);
            });
            buttons.forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.stackTarget === targetIndex);
            });
        };

        const canHover = window.matchMedia('(hover: hover)').matches;

        cards.forEach((card) => {
            card.addEventListener('click', (event) => {
                event.stopPropagation();
                const index = card.dataset.stackCard;
                const isFront = card.classList.contains('is-front');

                if (!isFront && !canHover) {
                    setFrontCard(index);
                    return;
                }

                setFrontCard(index);
                openLightbox(
                    card.dataset.lightboxSrc,
                    card.dataset.lightboxAlt || card.querySelector('img')?.alt || '',
                    card.dataset.lightboxCaption
                );
            });
        });

        buttons.forEach((btn) => {
            btn.addEventListener('click', (event) => {
                event.stopPropagation();
                setFrontCard(btn.dataset.stackTarget);
            });
        });
    });

    if (!lightbox || !lightboxImg || !lightboxCaption) return;

    document.querySelectorAll('[data-lightbox-src]:not([data-stack-card])').forEach((el) => {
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
