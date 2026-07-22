$(function() {
    var $periodButtonsContainer = $('.lk-top__buttons');
    var $loaders = $('#lk-top-loaders');
    var $content = $('#lk-top-content');
    var currentTypeRadio = $('input[name="top-block"]:checked').val() || 'topDonors';
    var currentCategory = '7d';

    function updateActiveButtons() {
        $periodButtonsContainer.find('.lk-top__chips-btn').removeClass('active');
        $periodButtonsContainer.find('[data-show-id="' + currentCategory + '"]').addClass('active');
    }

    function loadTop() {
        var type = currentTypeRadio;
        $loaders.show();
        $content.hide();
        updateActiveButtons();

        $.ajax({
            url: location.href,
            method: 'POST',
            data: {
                getLkTop: true,
                type: type,
                category: currentCategory
            },
            dataType: 'json',
            global: false,
            success: function(response) {
                if (response.status === 'success' && response.data.length > 0) {
                    $content.empty();
                    response.data.forEach(function(player) {
                        checkAndRenderAvatar(player.check_avatar, player.steam);
                        $content.append(
                            '<a href="/profiles/' + player.steam + '/?search=1" target="_blank" class="lk-top__user-data ' + player.pos_class + '">' +
                            '<div class="lk-top__user-avatar">' +
                            '<img class="lk-top__user-avatar-image" src="' + player.avatar + '" alt="" title="" id="avatar" avatarid="' + player.steam + '">' +
                            '</div>' +
                            '<div class="lk-top__user-details">' +
                            '<span class="lk-top__place">' + player.pos + ' ' + player.pos_text + (player.top_text ? ' ' + player.top_text : '') + '</span>' +
                            '<span class="lk-top__user-name ' + player.pos_class + '" id="name" nameid="' + player.steam + '">' + player.name + '</span>' +
                            '</div>' +
                            '<span class="lk-top__place-hashtag ' + player.pos_class + '">#</span>' +
                            '<span class="lk-top__place-number ' + player.pos_class + '">' + player.pos + '</span>' +
                            '</a>'
                        );
                    });
                    RenderingAvatar();
                    $loaders.hide();
                    $content.show();
                } else {
                    $content.hide();
                    $loaders.show();
                }
            }
        });
    }

    $(document).on('click', '.lk-top__chips-btn', function() {
        var key = $(this).data('show-id');
        if (key && key !== currentCategory) {
            currentCategory = key;
            loadTop();
        }
    });

    $(document).on('change', 'input[name="top-block"]', function() {
        currentTypeRadio = $(this).val();
        loadTop();
    });

    updateActiveButtons();
    loadTop();
});

function checkAndRenderAvatar(check, steamid) {
    if (check === 1) {
        avatar.push(steamid);
    }
}