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
defined('ABSPATH') || exit;
add_filter('pre_wp_mail','__return_false');
add_filter('show_admin_bar','__return_false');
add_filter('load_remote_block_patterns','__return_false');
add_action('admin_menu',static function(){
    if(!current_user_can('manage_options')){
        foreach(['edit.php','edit-comments.php','tools.php'] as $menu) remove_menu_page($menu);
    }
    add_menu_page('Redaktion','Redaktion','edit_pages','redaktion','demo_overview','dashicons-edit-page',2);
},90);
function demo_overview(){
    if(!current_user_can('edit_pages'))return;
    $groups=get_option('demo_groups',[]);
    ?>
    <div class="wrap"><h1><?=esc_html(get_bloginfo('name'))?> · Redaktion</h1>
    <p>Wähle eine Seite, ändere Text oder Bild und klicke auf <strong>Speichern</strong>. Über „Seite anzeigen“ siehst du das Ergebnis.</p>
    <p>Diese Testkopie läuft nur in diesem Browser. Zum Zurücksetzen den Tab schließen und die Demo erneut starten. Bitte nur Testdateien verwenden.</p>
    <?php foreach($groups as $title=>$rows): ?>
    <h2><?=esc_html($title)?></h2>
    <table class="widefat striped" style="max-width:900px"><tbody>
    <?php foreach($rows as $id=>$hint): ?>
    <tr><td><strong><a href="<?=esc_url(get_edit_post_link($id,'raw'))?>"><?=esc_html(get_the_title($id))?></a></strong><br><?=esc_html($hint)?></td>
    <td style="width:100px"><a class="button button-primary" href="<?=esc_url(get_edit_post_link($id,'raw'))?>">Bearbeiten</a><br><a href="<?=esc_url(get_permalink($id))?>">Ansehen →</a></td></tr>
    <?php endforeach ?>
    </tbody></table>
    <?php endforeach ?></div>
    <?php
}
