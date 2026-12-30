<?php
// Only run via PHP CLI on the empty private test volume.
if (PHP_SAPI !== 'cli' || !getenv('ECKEL_OWNER')) exit(1);
define('WP_INSTALLING',true);
require 'wp-load.php';
require_once ABSPATH.'wp-admin/includes/upgrade.php';
if (is_blog_installed() || wp_get_environment_type() !== 'local') exit(2);
wp_install('ECKEL Magnetmesstechnik','musterverwaltung','redaktion@example.invalid',false,'',wp_generate_password(60,true,true),'de_DE');
update_option('WPLANG','de_DE');
update_option('blog_public','0');
update_option('blogdescription','Private Vorschau');
update_option('default_comment_status','closed');
update_option('default_ping_status','closed');
update_option('permalink_structure','/%postname%/');
$GLOBALS['wp_rewrite']->init();
wp_installing(false);
wp_set_current_user(1);
switch_theme('eckel');
WP_Theme_JSON_Resolver::get_user_data_from_wp_global_styles(wp_get_theme(),true);
update_option('timezone_string','Europe/Berlin');
update_option('eckel_contact',sanitize_email(getenv('ECKEL_CONTACT') ?: 'demo@example.invalid'));
add_role('eckel_redaktion','Produktredaktion',array_fill_keys(['read','edit_pages','edit_published_pages','publish_pages','upload_files'],true));
$editor=wp_insert_user(['user_login'=>'redaktion','user_pass'=>wp_generate_password(62,true,true),'display_name'=>'Produktredaktion','role'=>'eckel_redaktion','user_email'=>'muster@example.invalid']);
if (is_wp_error($editor)) exit(3);
update_user_meta($editor,'show_welcome_panel',0);
update_user_meta($editor,'wp_persisted_preferences',['core/edit-post'=>['welcomeGuide'=>false,'fullscreenMode'=>false],'core/edit-site'=>['welcomeGuide'=>false]]);
foreach(get_posts(['post_type'=>['page','post'],'post_status'=>'any','numberposts'=>-1]) as $demo) wp_update_post(['ID'=>$demo->ID,'post_status'=>'draft']);
require_once ABSPATH.'wp-admin/includes/image.php';
foreach(['coil.png','device.png','Muster.pdf','Probe.pdf'] as $name){
 $f=wp_upload_bits($name,null,file_get_contents('/tmp/'.$name));
 if ($f['error']) throw new Exception($f['error']);
 $id=wp_insert_attachment(['post_author'=>$editor,'post_title'=>explode('.',$name)[0],'post_mime_type'=>wp_check_filetype($name)['type'],'post_status'=>'inherit'],$f['file']);
 wp_update_attachment_metadata($id,wp_generate_attachment_metadata($id,$f['file']));
 $assets[$name]=[$id,wp_get_attachment_url($id)];
}
update_post_meta($assets['coil.png'][0],'_wp_attachment_image_alt','Schematische Darstellung einer Messspule mit Magnet');
update_post_meta($assets['device.png'][0],'_wp_attachment_image_alt','Flussmesser, schematisch');
update_option('eckel_media',$assets);
$ids=[];
foreach(['de'=>['Magnetismus präzise messen','start'], 'dfm'=>['Digitale Flussmesser','dfm-1-dfm-2'], 'en'=>['Measuring magnetic flux','en'], 'flux'=>['Digital fluxmeters','dfm-1-dfm-2']] as $key=>[$title,$slug]){
 $ids[$key]=wp_insert_post(['post_type'=>'page','post_status'=>'publish','post_title'=>$title,'post_name'=>$slug,'post_author'=>$editor,'post_parent'=>$key==='flux'?$ids['en']:0,'post_content'=>'<!-- wp:paragraph --><p>Private Vorschau</p><!-- /wp:paragraph -->']);
}
update_option('eckel_pages',$ids);
update_option('show_on_front','page');
update_option('page_on_front',$ids['de']);
flush_rewrite_rules(false);
echo json_encode([$ids,$assets,get_locale(),get_stylesheet(),get_permalink($ids['dfm'])]);
