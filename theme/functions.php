<?php
defined('ABSPATH') || exit;
add_action('after_setup_theme', static function() {
    add_theme_support('title-tag');
    add_theme_support('editor-styles');
    add_editor_style('editor.css');
    add_theme_support('html5', ['style','script','gallery','caption']);
    remove_theme_support('core-block-patterns');
});
add_action('wp_enqueue_scripts', static function() {
    if (eckel_v2_key() !== false) {
        wp_enqueue_style('eckel-v2', get_stylesheet_directory_uri().'/v2.css', [], filemtime(__DIR__.'/v2.css'));
        return;
    }
    wp_enqueue_style('eckel', get_stylesheet_uri(), [], filemtime(get_stylesheet_directory().'/style.css'));
});
function eckel_page($key) {
    return get_permalink((int)get_option('eckel_pages')[$key]);
}

// V1 keeps its existing query, template and styles. V2 has its own page IDs.
function eckel_v2_key() {
    return is_page() ? array_search(get_queried_object_id(), get_option('eckel_v2_pages', []), true) : false;
}
add_filter('template_include', static function ($template) {
    return eckel_v2_key() === false ? $template : __DIR__.'/v2.php';
});
add_filter('allowed_block_types_all', static function ($allowed, $context) {
    if (is_array($allowed) && isset($context->post) &&
        in_array($context->post->ID, get_option('eckel_v2_pages', []), true)) {
        $allowed[] = 'core/table';
    }
    return $allowed;
}, 20, 2);
