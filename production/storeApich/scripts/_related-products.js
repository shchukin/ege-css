(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        if (typeof Swiper === 'undefined') return;

        const containerPaddingStyle = window
            .getComputedStyle(document.documentElement)
            .getPropertyValue('--container-padding');

        document.querySelectorAll('[data-product-carousel]').forEach(function (root) {
            const swiperEl = root.querySelector('.related-products__swiper');
            const prevBtn = root.querySelector('.swiper-control--prev');
            const nextBtn = root.querySelector('.swiper-control--next');
            const paginationEl = root.querySelector('.swiper-pagination');
            const sidePrev = root.querySelector('.related-products__arrow--prev');
            const sideNext = root.querySelector('.related-products__arrow--next');

            if (!swiperEl) return;

            function updateSideArrows(swiper) {
                if (sidePrev) {
                    sidePrev.classList.toggle('related-products__arrow--disabled', swiper.isBeginning);
                }
                if (sideNext) {
                    sideNext.classList.toggle('related-products__arrow--disabled', swiper.isEnd);
                }
            }

            const slider = new Swiper(swiperEl, {
                slidesPerView: 5,
                slidesPerGroup: 5,
                autoHeight: false,
                speed: 600,
                spaceBetween: 16,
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
                        spaceBetween: parseInt(containerPaddingStyle, 10) || 20,
                        pagination: {
                            type: 'fraction',
                        },
                    },
                    768: {
                        slidesPerView: 3,
                        slidesPerGroup: 3,
                        spaceBetween: 16,
                        pagination: {
                            type: 'bullets',
                            clickable: true,
                        },
                    },
                    1024: {
                        slidesPerView: 4,
                        slidesPerGroup: 4,
                        spaceBetween: 16,
                        pagination: {
                            type: 'bullets',
                            clickable: true,
                        },
                    },
                    1340: {
                        slidesPerView: 5,
                        slidesPerGroup: 5,
                        spaceBetween: 12,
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
