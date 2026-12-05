(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        if (typeof Swiper === 'undefined') return;

        const containerPaddingStyle = window
            .getComputedStyle(document.documentElement)
            .getPropertyValue('--container-padding');

        document.querySelectorAll('[data-catalog-carousel]').forEach(function (root) {
            const swiperEl = root.querySelector('.catalog-category__swiper');
            const prevBtn = root.querySelector('.swiper-control--prev');
            const nextBtn = root.querySelector('.swiper-control--next');
            const paginationEl = root.querySelector('.swiper-pagination');
            const sidePrev = root.querySelector('.catalog-category__arrow--prev');
            const sideNext = root.querySelector('.catalog-category__arrow--next');

            if (!swiperEl) return;

            function updateSideArrows(swiper) {
                if (sidePrev) {
                    sidePrev.classList.toggle('catalog-category__arrow--disabled', swiper.isBeginning);
                }
                if (sideNext) {
                    sideNext.classList.toggle('catalog-category__arrow--disabled', swiper.isEnd);
                }
            }

            const slider = new Swiper(swiperEl, {
                slidesPerView: 3,
                slidesPerGroup: 3,
                autoHeight: false,
                speed: 600,
                spaceBetween: parseInt(containerPaddingStyle, 10) || 20,
                navigation: {
                    prevEl: prevBtn,
                    nextEl: nextBtn,
                    disabledClass: 'swiper-control--disabled',
                },
                pagination: {
                    el: paginationEl,
                    clickable: true,
                },
                breakpoints: {
                    0: {
                        slidesPerView: 1,
                        slidesPerGroup: 1,
                        pagination: {
                            type: 'fraction',
                        },
                    },
                    768: {
                        slidesPerView: 2,
                        slidesPerGroup: 2,
                        pagination: {
                            type: 'bullets',
                            clickable: true,
                        },
                    },
                    1024: {
                        slidesPerView: 3,
                        slidesPerGroup: 3,
                        pagination: {
                            type: 'bullets',
                            clickable: true,
                        },
                    },
                },
                on: {
                    init: updateSideArrows,
                    slideChange: updateSideArrows,
                    resize: updateSideArrows,
                },
            });

            if (sidePrev) {
                sidePrev.addEventListener('click', function () {
                    slider.slidePrev();
                });
            }

            if (sideNext) {
                sideNext.addEventListener('click', function () {
                    slider.slideNext();
                });
            }
        });
    });
})();
