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
    wp_enqueue_style('eckel', get_stylesheet_uri(), [], filemtime(get_stylesheet_directory().'/style.css'));
});
function eckel_page($key) {
    return get_permalink((int)get_option('eckel_pages')[$key]);
}
