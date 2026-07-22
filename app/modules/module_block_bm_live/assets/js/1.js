(function($) {
    function toInt(value, fallback, min, max) {
        var number = parseInt(value, 10);
        if (!Number.isFinite(number)) {
            number = fallback;
        }
        if (Number.isFinite(min) && number < min) {
            number = min;
        }
        if (Number.isFinite(max) && number > max) {
            number = max;
        }
        return number;
    }

    function setupFallback(root, list, settings) {
        var isDown = false;
        var pointerStart = 0;
        var scrollStart = 0;
        var timer = null;

        function stopAuto() {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        }

        function startAuto() {
            stopAuto();
            if (!settings.autoplay || list.scrollWidth <= list.clientWidth) {
                return;
            }
            timer = setInterval(function() {
                var maxLeft = list.scrollWidth - list.clientWidth;
                if (list.scrollLeft >= maxLeft - 2) {
                    list.scrollTo({
                        left: 0,
                        behavior: settings.loopMode === 'rewind' ? 'smooth' : 'auto'
                    });
                    return;
                }
                list.scrollBy({
                    left: 220,
                    behavior: 'smooth'
                });
            }, settings.autoplayDelay);
        }

        list.addEventListener('wheel', function(event) {
            if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
                return;
            }
            event.preventDefault();
            list.scrollBy({
                left: event.deltaY,
                behavior: 'smooth'
            });
        }, {
            passive: false
        });

        list.addEventListener('mousedown', function(event) {
            isDown = true;
            pointerStart = event.pageX;
            scrollStart = list.scrollLeft;
        });

        document.addEventListener('mousemove', function(event) {
            if (!isDown) {
                return;
            }
            event.preventDefault();
            var move = event.pageX - pointerStart;
            list.scrollLeft = scrollStart - move;
        });

        document.addEventListener('mouseup', function() {
            isDown = false;
        });

        if (settings.pauseOnHover) {
            root.addEventListener('mouseenter', stopAuto);
            root.addEventListener('mouseleave', startAuto);
        }

        startAuto();
    }

    function initLiveFeed() {
        var root = document.getElementById('LiveFeed');
        if (!root || root.dataset.liveFeedReady === '1') {
            return;
        }

        var viewport = root.querySelector('.live-feed__viewport');
        var list = root.querySelector('.live-feed__list');
        if (!viewport || !list) {
            return;
        }

        var slides = list.querySelectorAll('.live-card');
        if (!slides.length) {
            return;
        }

        root.dataset.liveFeedReady = '1';

        var settings = {
            autoplay: root.dataset.autoplay === '1',
            pauseOnHover: root.dataset.pauseOnHover === '1',
            autoplayDelay: toInt(root.dataset.autoplayDelay, 3200),
            speed: toInt(root.dataset.speed, 550),
            loopMode: root.dataset.loopMode === 'rewind' ? 'rewind' : 'loop'
        };

        root.addEventListener('mouseover', function(event) {
            var card = event.target.closest('.live-card');
            if (!card || !root.contains(card)) {
                return;
            }
            card.classList.add('is-highlighted');
            var video = card.querySelector('.back_video');
            if (video && typeof video.play === 'function') {
                video.play().catch(function() {});
            }
        });

        root.addEventListener('mouseout', function(event) {
            var card = event.target.closest('.live-card');
            if (!card || !root.contains(card) || (event.relatedTarget && card.contains(event.relatedTarget))) {
                return;
            }
            card.classList.remove('is-highlighted');
            var video = card.querySelector('.back_video');
            if (video && typeof video.pause === 'function') {
                video.pause();
            }
        });

        if (typeof window.Swiper !== 'function') {
            setupFallback(root, list, settings);
            return;
        }

        var canLoop = settings.loopMode === 'loop' && slides.length > 2;
        var shouldRewind = !canLoop && slides.length > 1;

        new window.Swiper(viewport, {
            slidesPerView: 'auto',
            spaceBetween: 10,
            speed: settings.speed,
            loop: canLoop,
            rewind: shouldRewind,
            watchOverflow: true,
            allowTouchMove: true,
            grabCursor: true,
            keyboard: {
                enabled: true,
                onlyInViewport: true,
                pageUpDown: false
            },
            mousewheel: {
                enabled: true,
                sensitivity: 0.8,
                releaseOnEdges: true
            },
            autoplay: settings.autoplay && slides.length > 1 ? {
                delay: settings.autoplayDelay,
                disableOnInteraction: false,
                pauseOnMouseEnter: settings.pauseOnHover
            } : false,
            preloadImages: false,
            lazy: {
                enabled: true,
                loadPrevNext: true
            },
            observer: true,
            observeParents: true
        });

    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLiveFeed);
    } else {
        initLiveFeed();
    }

    if (typeof $ === 'function') {
        $(initLiveFeed);
    }
})(window.jQuery || window.$);