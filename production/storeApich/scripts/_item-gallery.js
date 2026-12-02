(function () {
    'use strict';

    const DESKTOP_BREAKPOINT = '(min-width: 768px)';

    function isMobileViewport() {
        return !window.matchMedia(DESKTOP_BREAKPOINT).matches;
    }

    function initAltGallery(galleryRoot) {
        const mainEl = galleryRoot.querySelector('[data-alt-gallery-main]');
        const thumbsEl = galleryRoot.querySelector('[data-alt-gallery-thumbs]');
        const mainPrevBtn = galleryRoot.querySelector('[data-alt-gallery-main-prev]');
        const mainNextBtn = galleryRoot.querySelector('[data-alt-gallery-main-next]');
        const thumbsPrevBtn = galleryRoot.querySelector('[data-alt-gallery-thumbs-prev]');
        const thumbsNextBtn = galleryRoot.querySelector('[data-alt-gallery-thumbs-next]');
        const mobilePrevBtn = galleryRoot.querySelector('[data-alt-gallery-mobile-prev]');
        const mobileNextBtn = galleryRoot.querySelector('[data-alt-gallery-mobile-next]');
        const paginationEl = galleryRoot.querySelector('[data-alt-gallery-pagination]');

        if (!mainEl || typeof Swiper === 'undefined') return;

        const mainSlides = Array.from(mainEl.querySelectorAll('.alt-gallery__item'));
        const thumbButtons = thumbsEl
            ? Array.from(thumbsEl.querySelectorAll('.alt-gallery__thumb'))
            : [];
        const pageVideos = Array.from(mainEl.querySelectorAll('[data-alt-gallery-video]'));
        const videoFsBtns = Array.from(mainEl.querySelectorAll('[data-alt-gallery-video-fs]'));

        let mainSwiper = null;
        let thumbsSwiper = null;
        let isPhotoSwipeOpen = false;

        // Память состояния видео на странице по индексу слайда
        const pageVideoStates = new Map();
        mainSlides.forEach((slide, idx) => {
            if (slide.querySelector('video')) {
                pageVideoStates.set(idx, {
                    userPaused: false,
                    hasControls: !isMobileViewport(),
                });
            }
        });

        function updateActiveThumb(activeIndex) {
            thumbButtons.forEach((btn, idx) => {
                const isCurrent = idx === activeIndex;
                btn.classList.toggle('alt-gallery__thumb--current', isCurrent);
                if (isCurrent) {
                    btn.setAttribute('aria-current', 'true');
                } else {
                    btn.removeAttribute('aria-current');
                }
            });

            if (thumbsSwiper && !thumbsSwiper.destroyed) {
                const targetIndex = Math.max(0, activeIndex - 2);
                thumbsSwiper.slideTo(targetIndex);
            }
        }

        function updateArrowButtons() {
            if (mainSwiper && !mainSwiper.destroyed && mainPrevBtn && mainNextBtn) {
                const canScroll = mainSlides.length > 1;
                mainPrevBtn.hidden = !canScroll;
                mainNextBtn.hidden = !canScroll;
                mainPrevBtn.disabled = mainSwiper.isBeginning;
                mainNextBtn.disabled = mainSwiper.isEnd;
            }

            if (thumbsSwiper && !thumbsSwiper.destroyed && thumbsPrevBtn && thumbsNextBtn) {
                const isLocked = thumbsSwiper.isLocked;
                thumbsPrevBtn.hidden = isLocked;
                thumbsNextBtn.hidden = isLocked;
                thumbsPrevBtn.disabled = thumbsSwiper.isBeginning;
                thumbsNextBtn.disabled = thumbsSwiper.isEnd;
            }
        }

        function updateVideoControlsForDevice() {
            const mobile = isMobileViewport();
            pageVideos.forEach((video) => {
                const slide = video.closest('.alt-gallery__item');
                const idx = mainSlides.indexOf(slide);
                const state = pageVideoStates.get(idx);

                if (mobile) {
                    const showControls = state ? state.hasControls : false;
                    video.controls = showControls;
                    if (!showControls) {
                        video.removeAttribute('controlslist');
                    }
                } else {
                    video.controls = true;
                    video.setAttribute('controlslist', 'nofullscreen');
                    if (state) state.hasControls = true;
                }
            });
        }

        function syncPageVideoPlayback() {
            if (!mainSwiper || mainSwiper.destroyed) return;
            const activeIndex = mainSwiper.activeIndex;

            mainSlides.forEach((slide, idx) => {
                const video = slide.querySelector('video');
                if (!video) return;

                const state = pageVideoStates.get(idx) || { userPaused: false };

                if (idx === activeIndex && !isPhotoSwipeOpen) {
                    if (!state.userPaused) {
                        video.play().catch(function () {});
                    } else {
                        video.pause();
                    }
                } else {
                    video.pause();
                }
            });
        }

        function openPhotoSwipe(initialIndex) {
            if (typeof PhotoSwipe === 'undefined') return;

            isPhotoSwipeOpen = true;
            const mobile = isMobileViewport();
            const pswpVideoStates = new Map();

            const dataSource = mainSlides.map((slide, idx) => {
                const video = slide.querySelector('video');
                if (video) {
                    const videoSrc = video.currentSrc || video.getAttribute('src') || '';
                    const poster = video.getAttribute('poster') || '';
                    const posterAttr = poster ? 'poster="' + poster + '"' : '';
                    const pageState = pageVideoStates.get(idx);

                    pswpVideoStates.set(idx, {
                        userPaused: false,
                        hasControls: pageState ? pageState.hasControls : !mobile,
                    });

                    return {
                        html:
                            '<div class="pswp-video-container">' +
                            '<video src="' + videoSrc + '" ' + posterAttr +
                            ' loop muted playsinline preload="auto" data-slide-index="' + idx + '"></video>' +
                            '</div>',
                        element: video,
                    };
                }

                const img = slide.querySelector('img.alt-gallery__image');
                const imgSrc = (img && (img.currentSrc || img.getAttribute('src'))) || '';
                const width = (img && (img.naturalWidth || Number(img.getAttribute('width')))) || 750;
                const height = (img && (img.naturalHeight || Number(img.getAttribute('height')))) || 1000;

                return {
                    src: imgSrc,
                    msrc: imgSrc,
                    width: width,
                    height: height,
                    alt: (img && img.alt) || '',
                    element: img || undefined,
                };
            });

            // Ставим видео на странице на паузу пока открыт лайтбокс
            pageVideos.forEach((v) => v.pause());

            const pswp = new PhotoSwipe({
                dataSource: dataSource,
                index: initialIndex,
                bgOpacity: 0.9,
            });

            // Разрешаем нативные pointer-события на видео-элементе
            pswp.addFilter('preventPointerEvent', function (prevent, e) {
                if (e.target && e.target.closest && e.target.closest('video')) {
                    return false;
                }
                return prevent;
            });

            // Блокируем перетаскивание слайда при взаимодействии с нижней полосой контролов видео
            pswp.on('pointerDown', function (e) {
                const target = e.originalEvent && e.originalEvent.target;
                const video = target && target.closest ? target.closest('video') : null;
                if (video) {
                    const rect = video.getBoundingClientRect();
                    if (e.originalEvent.clientY >= rect.bottom - 56) {
                        e.preventDefault();
                    }
                }
            });

            // Отключаем зум по двойному клику на видео
            pswp.on('doubleTapAction', function (e) {
                const target = e.originalEvent && e.originalEvent.target;
                if (target && target.closest && target.closest('video')) {
                    e.preventDefault();
                }
            });

            function syncPswpVideos() {
                if (!pswp.element) return;
                const currIdx = pswp.currIndex;
                pswp.element.querySelectorAll('video').forEach((video) => {
                    const slideIdx = Number(video.dataset.slideIndex);
                    const state = pswpVideoStates.get(slideIdx) || { userPaused: false };

                    if (slideIdx === currIdx) {
                        if (!state.userPaused) {
                            video.play().catch(function () {});
                        } else {
                            video.pause();
                        }
                    } else {
                        video.pause();
                    }
                });
            }

            pswp.on('contentAppend', function (e) {
                const video = e.content.element && e.content.element.querySelector('video');
                if (!video) return;

                const slideIdx = e.content.index;
                const state = pswpVideoStates.get(slideIdx) || {
                    userPaused: false,
                    hasControls: !mobile,
                };
                pswpVideoStates.set(slideIdx, state);

                if (state.hasControls) {
                    video.controls = true;
                    video.setAttribute('controlslist', 'nofullscreen');
                } else {
                    video.controls = false;
                }

                let wasPausedOnDown = false;
                let downPos = { x: 0, y: 0 };

                video.addEventListener('pointerdown', function (ev) {
                    if (isMobileViewport()) return;
                    downPos = { x: ev.clientX, y: ev.clientY };
                    wasPausedOnDown = video.paused;
                });

                video.addEventListener('click', function (ev) {
                    ev.stopPropagation();

                    if (isMobileViewport()) {
                        if (!state.hasControls) {
                            state.hasControls = true;
                            state.userPaused = true;
                            video.controls = true;
                            video.pause();
                        }
                        return;
                    }

                    const dist = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
                    if (dist > 6) return;

                    const rect = video.getBoundingClientRect();
                    if (ev.clientY < rect.bottom - 56) {
                        if (wasPausedOnDown) {
                            video.play().catch(function () {});
                        } else {
                            video.pause();
                        }
                    }
                });

                video.addEventListener('pause', function () {
                    if (pswp.currIndex === slideIdx && !pswp.isDestroying) {
                        state.userPaused = true;
                    }
                });

                video.addEventListener('play', function () {
                    if (pswp.currIndex === slideIdx) {
                        state.userPaused = false;
                    }
                });

                if (slideIdx === pswp.currIndex) {
                    if (!state.userPaused) {
                        video.play().catch(function () {});
                    } else {
                        video.pause();
                    }
                }
            });

            pswp.on('change', syncPswpVideos);
            pswp.on('contentActivate', syncPswpVideos);
            pswp.on('afterInit', syncPswpVideos);

            pswp.on('contentDeactivate', function (e) {
                const video = e.content.element && e.content.element.querySelector('video');
                if (video) video.pause();
            });

            pswp.on('close', function () {
                isPhotoSwipeOpen = false;

                if (pswp.element) {
                    pswp.element.querySelectorAll('video').forEach((v) => v.pause());
                }

                const targetIndex = pswp.currIndex;
                if (mainSwiper && !mainSwiper.destroyed) {
                    mainSwiper.slideTo(targetIndex, 0);
                }

                updateActiveThumb(targetIndex);
                updateArrowButtons();
                syncPageVideoPlayback();
            });

            pswp.init();
        }

        function setupSwipers() {
            const currentIndex = mainSwiper && !mainSwiper.destroyed ? mainSwiper.activeIndex : 0;
            const isDesktop = !isMobileViewport();

            if (mainSwiper && !mainSwiper.destroyed) {
                mainSwiper.destroy(true, true);
                mainSwiper = null;
            }
            if (thumbsSwiper && !thumbsSwiper.destroyed) {
                thumbsSwiper.destroy(true, true);
                thumbsSwiper = null;
            }

            if (isDesktop && thumbsEl) {
                thumbsSwiper = new Swiper(thumbsEl, {
                    direction: 'vertical',
                    slidesPerView: 'auto',
                    spaceBetween: 10,
                    freeMode: true,
                    watchSlidesProgress: true,
                    navigation: {
                        prevEl: thumbsPrevBtn,
                        nextEl: thumbsNextBtn,
                    },
                    on: {
                        init: updateArrowButtons,
                        slideChange: updateArrowButtons,
                        reachBeginning: updateArrowButtons,
                        reachEnd: updateArrowButtons,
                        fromEdge: updateArrowButtons,
                        resize: updateArrowButtons,
                    },
                });
            }

            if (isDesktop) {
                mainSwiper = new Swiper(mainEl, {
                    direction: 'vertical',
                    initialSlide: currentIndex,
                    slidesPerView: 1,
                    spaceBetween: 12,
                    speed: 400,
                    noSwipingSelector: '.alt-gallery__fs',
                    navigation: {
                        prevEl: mainPrevBtn,
                        nextEl: mainNextBtn,
                    },
                    on: {
                        init: function (swiper) {
                            updateActiveThumb(swiper.activeIndex);
                            updateArrowButtons();
                            syncPageVideoPlayback();
                        },
                        slideChange: function (swiper) {
                            updateActiveThumb(swiper.activeIndex);
                            updateArrowButtons();
                            syncPageVideoPlayback();
                        },
                    },
                });
            } else {
                const containerPadding = window
                    .getComputedStyle(document.documentElement)
                    .getPropertyValue('--container-padding');

                mainSwiper = new Swiper(mainEl, {
                    direction: 'horizontal',
                    initialSlide: currentIndex,
                    slidesPerView: 1,
                    spaceBetween: parseInt(containerPadding, 10) || 20,
                    speed: 400,
                    noSwipingSelector: '.alt-gallery__fs',
                    navigation: {
                        prevEl: mobilePrevBtn,
                        nextEl: mobileNextBtn,
                        disabledClass: 'swiper-control--disabled',
                    },
                    pagination: {
                        el: paginationEl,
                        clickable: true,
                    },
                    on: {
                        init: function () {
                            syncPageVideoPlayback();
                        },
                        slideChange: function () {
                            syncPageVideoPlayback();
                        },
                    },
                });
            }

            updateVideoControlsForDevice();
            updateArrowButtons();
        }

        // Клик по миниатюре переключает главный слайд
        thumbButtons.forEach((btn, idx) => {
            btn.addEventListener('click', function () {
                if (mainSwiper && !mainSwiper.destroyed) {
                    mainSwiper.slideTo(idx);
                }
            });
        });

        // Клик по слайду открывает PhotoSwipe (работает и на смартфонах, и на десктопе)
        let mainDownPos = { x: 0, y: 0 };
        mainEl.addEventListener('pointerdown', function (event) {
            mainDownPos = { x: event.clientX, y: event.clientY };
        });

        mainEl.addEventListener('click', function (event) {
            const target = event.target;
            if (!target) return;
            if (target.closest('video') || target.tagName === 'VIDEO') return;
            if (target.closest('[data-alt-gallery-video-fs]')) return;
            if (target.closest('.alt-gallery__mobile-footer')) return;

            const dist = Math.hypot(event.clientX - mainDownPos.x, event.clientY - mainDownPos.y);
            if (dist > 6) return;

            const slide = target.closest('.alt-gallery__item');
            if (!slide) return;

            const index = mainSlides.indexOf(slide);
            if (index !== -1) {
                openPhotoSwipe(index);
            }
        });

        // Отдельная кнопка на видео открывает PhotoSwipe
        videoFsBtns.forEach((btn) => {
            btn.addEventListener('click', function (event) {
                event.stopPropagation();
                const slide = btn.closest('.alt-gallery__item');
                const index = mainSlides.indexOf(slide);
                if (index !== -1) {
                    openPhotoSwipe(index);
                }
            });

            ['pointerdown', 'touchstart', 'mousedown'].forEach((evtName) => {
                btn.addEventListener(evtName, function (event) {
                    event.stopPropagation();
                });
            });
        });

        // Управление play/pause по клику на видео + отслеживание осознанной паузы
        pageVideos.forEach((video) => {
            const slide = video.closest('.alt-gallery__item');
            const slideIdx = mainSlides.indexOf(slide);

            let wasPausedOnDown = false;
            let downPos = { x: 0, y: 0 };

            video.addEventListener('pointerdown', function (event) {
                if (isMobileViewport()) return;
                downPos = { x: event.clientX, y: event.clientY };
                wasPausedOnDown = video.paused;
            });

            video.addEventListener('click', function (event) {
                event.stopPropagation();
                const state = pageVideoStates.get(slideIdx);

                // На смартфонах первый тап показывает контролы и ставит на паузу
                if (isMobileViewport()) {
                    if (state && !state.hasControls) {
                        state.hasControls = true;
                        state.userPaused = true;
                        video.controls = true;
                        video.pause();
                    }
                    return;
                }

                const dist = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y);
                if (dist > 6) return;

                const rect = video.getBoundingClientRect();
                if (event.clientY < rect.bottom - 56) {
                    if (wasPausedOnDown) {
                        video.play().catch(function () {});
                    } else {
                        video.pause();
                    }
                }
            });

            video.addEventListener('pause', function () {
                if (
                    mainSwiper &&
                    !mainSwiper.destroyed &&
                    slideIdx === mainSwiper.activeIndex &&
                    !isPhotoSwipeOpen &&
                    !document.querySelector('.pswp--open')
                ) {
                    const state = pageVideoStates.get(slideIdx);
                    if (state) state.userPaused = true;
                }
            });

            video.addEventListener('play', function () {
                if (mainSwiper && !mainSwiper.destroyed && slideIdx === mainSwiper.activeIndex) {
                    const state = pageVideoStates.get(slideIdx);
                    if (state) state.userPaused = false;
                }
            });
        });

        // Переинициализация при пересечении брейкпоинта 768px
        const mq = window.matchMedia(DESKTOP_BREAKPOINT);
        if (mq.addEventListener) {
            mq.addEventListener('change', setupSwipers);
        } else if (mq.addListener) {
            mq.addListener(setupSwipers);
        }

        setupSwipers();
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('[data-alt-gallery]').forEach(initAltGallery);
    });
})();
