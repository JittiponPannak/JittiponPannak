(() => {
    // Automatically compute and display age from date of birth
    const ageEl = document.getElementById('user-age');
    if (ageEl && ageEl.dataset.dob) {
        const [birthYear, birthMonth, birthDay] = ageEl.dataset.dob.split('-').map(Number);
        const now = new Date();
        let age = now.getFullYear() - birthYear;
        const hasHadBirthday =
            now.getMonth() + 1 > birthMonth ||
            (now.getMonth() + 1 === birthMonth && now.getDate() >= birthDay);
        if (!hasHadBirthday) {
            age -= 1;
        }
        ageEl.textContent = `อายุ ${age} ปี`;
    }

    // Project image switcher (for cards with multiple preview screenshots)
    document.querySelectorAll('.project-card__media').forEach((media) => {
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
