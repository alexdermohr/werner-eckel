<?php
/**
 * Plugin Name: ECKEL – geschützte Vorschau
 * Only for this isolated installation. Apache authorizes every request, including files.
 */
defined('ABSPATH') || exit;
if (PHP_SAPI !== 'cli') {
    $expected = getenv('ECKEL_OWNER');
    if (!$expected || !hash_equals($expected, $_SERVER['HTTP_TAILSCALE_USER_LOGIN'] ?? '') ||
        ($_SERVER['HTTP_HOST'] ?? '') !== parse_url(WP_HOME, PHP_URL_HOST) . ':' . parse_url(WP_HOME, PHP_URL_PORT)) {
        http_response_code(403);
        exit;
    }
}
add_filter('pre_wp_mail', '__return_false');
add_filter('pre_http_request', static fn() => new WP_Error('offline', 'Externe Dienste sind in der Vorschau deaktiviert.'));
add_filter('xmlrpc_enabled', '__return_false');
add_filter('show_admin_bar', '__return_false');
add_filter('wp_resource_hints', '__return_empty_array');
add_filter('wp_sitemaps_enabled', '__return_false');
add_filter('comments_open', '__return_false');
add_filter('pings_open', '__return_false');
add_filter('show_avatars', '__return_false');
add_filter('load_remote_block_patterns', '__return_false');
add_action('init', static function () {
    remove_action('wp_head', 'print_emoji_detection_script', 7);
    remove_action('wp_head', 'wp_generator');
    remove_action('wp_head', 'wp_oembed_add_discovery_links');
    if (!isset($_POST['eckel_edit'])) return;
    if (PHP_SAPI === 'cli' || ($_SERVER['HTTP_ORIGIN'] ?? '') !== WP_HOME ||
        !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['ticket'] ?? '')), 'eckel-edit')) {
        wp_die('Bitte die Vorschau neu laden.', '', ['response'=>403]);
    }
    $user = get_user_by('login','redaktion');
    $id = absint($_POST['eckel_edit']);
    if (!$user || $user->roles !== ['eckel_redaktion'] || !user_can($user,'edit_page',$id) ||
        get_post_type($id) !== 'page') wp_die('Kein Zugriff.', '', ['response'=>403]);
    wp_set_current_user($user->ID);
    wp_set_auth_cookie($user->ID, false, true);
    wp_safe_redirect(admin_url("post.php?post=$id&action=edit"),303);
    exit;
},20);
add_action('admin_menu', static function () {
    if (!current_user_can('manage_options')) {
        foreach (['edit.php','edit-comments.php','tools.php','profile.php'] as $menu) remove_menu_page($menu);
    }
},99);
add_filter('block_editor_settings_all', static function($settings) {
    if (current_user_can('manage_options')) return $settings;
    $settings['canLockBlocks'] = false;
    $settings['codeEditingEnabled'] = false;
    $settings['enableOpenverseMediaCategory'] = false;
    return $settings;
});
add_filter('allowed_block_types_all', static fn() => ['core/paragraph','core/heading','core/image','core/file','core/list','core/list-item']);
add_filter('upload_mimes',static fn($m) => array_intersect_key($m, array_flip(['jpg|jpeg|jpe','png','webp','pdf'])));
