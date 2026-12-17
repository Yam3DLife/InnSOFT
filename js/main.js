document.addEventListener('DOMContentLoaded', () => {

    // ===== ПОДСВЕТКА АКТИВНОЙ ССЫЛКИ В МЕНЮ =====
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (currentPath === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });

    // ===== МОДАЛЬНОЕ ОКНО-ЗАГЛУШКА =====
    const modalOverlay = document.getElementById('modalOverlay');
    const modalIcon = document.getElementById('modalIcon');
    const modalTitle = document.getElementById('modalTitle');
    const modalText = document.getElementById('modalText');
    const modalClose = document.getElementById('modalClose');

    function showModal(icon, title, text) {
        if (!modalOverlay) return;
        modalIcon.textContent = icon;
        modalTitle.textContent = title;
        modalText.textContent = text;
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        if (!modalOverlay) return;
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });

    // ===== ЗАГЛУШКИ ДЛЯ КНОПОК "СКАЧАТЬ" =====
    document.querySelectorAll('a.file-download').forEach(btn => {
        const href = btn.getAttribute('href');
        if (!href || href === '#' || href === '') {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                showModal('⏳', 'Файл ещё не добавлен', 'Этот файл пока не загружен. Мы скоро его добавим — следите за обновлениями.');
            });
        }
    });

    // ===== ЛАЙТБОКС ДЛЯ СКРИНШОТОВ =====
    const lightbox = document.getElementById('lightbox');

    if (lightbox) {
        const lightboxImg = document.getElementById('lightboxImg');
        const lightboxClose = document.getElementById('lightboxClose');
        const zoomInBtn = document.getElementById('zoomIn');
        const zoomOutBtn = document.getElementById('zoomOut');
        const zoomResetBtn = document.getElementById('zoomReset');

        let currentScale = 1;
        const MIN_SCALE = 1;
        const MAX_SCALE = 4;
        let translateX = 0;
        let translateY = 0;

        function applyTransform() {
            lightboxImg.style.transform =
                `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
        }

        function resetPosition() {
            translateX = 0;
            translateY = 0;
            currentScale = 1;
            applyTransform();
        }

        function openLightbox(src, alt) {
            lightboxImg.src = src;
            lightboxImg.alt = alt || '';
            resetPosition();
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
            lightboxImg.style.transition = 'none';
        }

        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            lightboxImg.src = '';
            resetPosition();
        }

        function zoomIn() {
            currentScale = Math.min(MAX_SCALE, currentScale + 0.5);
            applyTransform();
        }

        function zoomOut() {
            currentScale = Math.max(MIN_SCALE, currentScale - 0.5);
            if (currentScale === 1) {
                translateX = 0;
                translateY = 0;
            }
            applyTransform();
        }

        function zoomReset() {
            resetPosition();
        }

        document.querySelectorAll('img.zoomable').forEach(img => {
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', () => {
                openLightbox(img.src, img.alt);
            });
        });

        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        zoomInBtn.addEventListener('click', (e) => { e.stopPropagation(); zoomIn(); });
        zoomOutBtn.addEventListener('click', (e) => { e.stopPropagation(); zoomOut(); });
        zoomResetBtn.addEventListener('click', (e) => { e.stopPropagation(); zoomReset(); });

        // Перетаскивание мышью
        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let dragStartX = 0;
        let dragStartY = 0;

        lightboxImg.addEventListener('mousedown', (e) => {
            if (currentScale <= 1) return;
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            dragStartX = translateX;
            dragStartY = translateY;
            lightboxImg.style.cursor = 'grabbing';
            e.preventDefault();
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            translateX = dragStartX + (e.clientX - startX);
            translateY = dragStartY + (e.clientY - startY);
            applyTransform();
        });

        window.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            lightboxImg.style.cursor = '';
        });

        // Тач: перетаскивание и пинч-зум
        let touchStartX = 0;
        let touchStartY = 0;
        let touchDragStartX = 0;
        let touchDragStartY = 0;
        let initialPinchDistance = 0;
        let initialPinchScale = 1;
        let isTouching = false;
        let isPinching = false;

        function getDistance(touches) {
            const dx = touches[0].clientX - touches[1].clientX;
            const dy = touches[0].clientY - touches[1].clientY;
            return Math.sqrt(dx * dx + dy * dy);
        }

        lightboxImg.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                if (currentScale <= 1) return;
                isTouching = true;
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                touchDragStartX = translateX;
                touchDragStartY = translateY;
                e.preventDefault();
            } else if (e.touches.length === 2) {
                isPinching = true;
                initialPinchDistance = getDistance(e.touches);
                initialPinchScale = currentScale;
                e.preventDefault();
            }
        }, { passive: false });

        lightboxImg.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1 && isTouching) {
                const dx = e.touches[0].clientX - touchStartX;
                const dy = e.touches[0].clientY - touchStartY;
                translateX = touchDragStartX + dx;
                translateY = touchDragStartY + dy;
                applyTransform();
                e.preventDefault();
            } else if (e.touches.length === 2 && isPinching) {
                const newDistance = getDistance(e.touches);
                const ratio = newDistance / initialPinchDistance;
                currentScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, initialPinchScale * ratio));
                applyTransform();
                e.preventDefault();
            }
        }, { passive: false });

        lightboxImg.addEventListener('touchend', (e) => {
            if (e.touches.length === 0) {
                isTouching = false;
                isPinching = false;
            } else if (e.touches.length === 1) {
                isPinching = false;
                isTouching = true;
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                touchDragStartX = translateX;
                touchDragStartY = translateY;
            }
        }, { passive: true });

        // Свайп вниз для закрытия
        let swipeStartY = 0;
        let swipeStartX = 0;

        lightbox.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                swipeStartY = e.touches[0].clientY;
                swipeStartX = e.touches[0].clientX;
            }
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            if (currentScale > 1) return;
            if (e.changedTouches.length !== 1) return;
            const dy = e.changedTouches[0].clientY - swipeStartY;
            const dx = e.changedTouches[0].clientX - swipeStartX;
            if (Math.abs(dy) > 100 && Math.abs(dy) > Math.abs(dx)) {
                closeLightbox();
            }
        }, { passive: true });

        lightbox.addEventListener('wheel', (e) => {
            if (!lightbox.classList.contains('active')) return;
            e.preventDefault();
            if (e.deltaY < 0) zoomIn();
            else zoomOut();
        }, { passive: false });

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === '+' || e.key === '=') zoomIn();
            if (e.key === '-') zoomOut();
            if (e.key === '0') zoomReset();
        });
    }

    // ===== КОПИРОВАНИЕ ПРОКСИ-ССЫЛКИ + ЗАГЛУШКА =====
    const copyProxyBtn = document.getElementById('copyProxyBtn');
    const proxyLink = document.getElementById('proxyLink');

    if (copyProxyBtn && proxyLink) {
        copyProxyBtn.addEventListener('click', async () => {
            const text = proxyLink.textContent.trim();

            // Заглушка: прокси не добавлен
            if (!text || text === '#' || text === '') {
                showModal('🌐', 'Прокси пока не добавлен', 'Ссылка на прокси-сервер ещё не опубликована. Мы скоро её добавим — следите за обновлениями.');
                return;
            }

            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(text);
                } else {
                    const ta = document.createElement('textarea');
                    ta.value = text;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    document.body.removeChild(ta);
                }

                const original = copyProxyBtn.innerHTML;
                copyProxyBtn.classList.add('copied');
                copyProxyBtn.innerHTML = '✅ Скопировано';
                setTimeout(() => {
                    copyProxyBtn.classList.remove('copied');
                    copyProxyBtn.innerHTML = original;
                }, 2000);
            } catch (err) {
                showModal('⚠️', 'Не удалось скопировать', 'Выделите ссылку вручную и скопируйте её. Или попробуйте ещё раз.');
            }
        });
    }

});