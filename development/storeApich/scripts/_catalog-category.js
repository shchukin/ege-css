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
            const isFiveTiles = root.getAttribute('data-catalog-carousel') === '5-tiles';

            if (!swiperEl) return;

            function updateSideArrows(swiper) {
                if (sidePrev) {
                    sidePrev.classList.toggle('catalog-category__arrow--disabled', swiper.isBeginning);
                }
                if (sideNext) {
                    sideNext.classList.toggle('catalog-category__arrow--disabled', swiper.isEnd);
                }
            }

            const defaultSpace = parseInt(containerPaddingStyle, 10) || 20;

            const breakpoints = isFiveTiles
                ? {
                      0: {
                          slidesPerView: 1,
                          slidesPerGroup: 1,
                          spaceBetween: defaultSpace,
                          pagination: {
                              type: 'fraction',
                          },
                      },
                      768: {
                          slidesPerView: 2,
                          slidesPerGroup: 2,
                          spaceBetween: 12,
                          pagination: {
                              type: 'bullets',
                              clickable: true,
                          },
                      },
                      1024: {
                          slidesPerView: 3,
                          slidesPerGroup: 3,
                          spaceBetween: 12,
                          pagination: {
                              type: 'bullets',
                              clickable: true,
                          },
                      },
                      1340: {
                          slidesPerView: 4,
                          slidesPerGroup: 4,
                          spaceBetween: 12,
                          pagination: {
                              type: 'bullets',
                              clickable: true,
                          },
                      },
                  }
                : {
                      0: {
                          slidesPerView: 1,
                          slidesPerGroup: 1,
                          spaceBetween: defaultSpace,
                          pagination: {
                              type: 'fraction',
                          },
                      },
                      768: {
                          slidesPerView: 2,
                          slidesPerGroup: 2,
                          spaceBetween: defaultSpace,
                          pagination: {
                              type: 'bullets',
                              clickable: true,
                          },
                      },
                      1024: {
                          slidesPerView: 3,
                          slidesPerGroup: 3,
                          spaceBetween: defaultSpace,
                          pagination: {
                              type: 'bullets',
                              clickable: true,
                          },
                      },
                  };

            const slider = new Swiper(swiperEl, {
                slidesPerView: isFiveTiles ? 4 : 3,
                slidesPerGroup: isFiveTiles ? 4 : 3,
                autoHeight: false,
                speed: 600,
                spaceBetween: isFiveTiles ? 12 : defaultSpace,
                navigation: {
                    prevEl: prevBtn,
                    nextEl: nextBtn,
                    disabledClass: 'swiper-control--disabled',
                },
                pagination: {
                    el: paginationEl,
                    clickable: true,
                },
                breakpoints: breakpoints,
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
