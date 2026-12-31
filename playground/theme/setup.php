<?php
defined('ABSPATH') || exit;
require_once ABSPATH.'wp-admin/includes/image.php';
add_role('demo_editor','Redaktion',array_fill_keys(['read','edit_pages','edit_published_pages','publish_pages','upload_files','edit_posts'],true));
$editor=wp_insert_user(['user_login'=>'redaktion','user_pass'=>wp_generate_password(40,true,true),'display_name'=>'Redaktion','role'=>'demo_editor']);
if(is_wp_error($editor))throw new Exception('Redaktion');
wp_set_current_user($editor);
update_user_meta($editor,'wp_persisted_preferences',['core/edit-post'=>['welcomeGuide'=>false,'fullscreenMode'=>false],'core/edit-site'=>['welcomeGuide'=>false]]);
update_user_meta($editor,'show_welcome_panel',0);
update_option('blog_public','0');
update_option('blogdescription','Lokale Testkopie');
update_option('default_comment_status','closed');
update_option('default_ping_status','closed');
update_option('timezone_string','Europe/Berlin');
update_option('permalink_structure','/%postname%/');
$GLOBALS['wp_rewrite']->init();
function demo_page($title,$slug,$body,$parent=0){
    $id=wp_insert_post(wp_slash(['post_type'=>'page','post_status'=>'publish','post_title'=>$title,'post_name'=>$slug,'post_parent'=>$parent,'post_content'=>$body,'post_author'=>get_current_user_id()]),true);
    if(is_wp_error($id))throw new Exception('Seite');
    return $id;
}
function demo_media($file){
    static $files=[];
    if(isset($files[$file]))return $files[$file];
    $item=wp_upload_bits(basename($file),null,file_get_contents(__DIR__.'/'.$file));
    if($item['error'])throw new Exception('Mediendatei');
    $mime=wp_check_filetype($item['file'])['type'];
    $id=wp_insert_attachment(['post_title'=>pathinfo($file,PATHINFO_FILENAME),'post_mime_type'=>$mime,'post_status'=>'inherit','post_author'=>get_current_user_id()],$item['file']);
    wp_update_attachment_metadata($id,wp_generate_attachment_metadata($id,$item['file']));
    return $files[$file]=$id;
}
add_filter('intermediate_image_sizes_advanced',static fn($sizes)=>array_intersect_key($sizes,['thumbnail'=>true]));
update_option('blogname','Eckel');
$groups=[];
$front=0;
foreach(json_decode(file_get_contents(__DIR__.'/pages.json'),true,512,JSON_THROW_ON_ERROR) as $v=>$entries){
    $ids=[];
    foreach($entries as $key=>$entry){
        [$title,$blocks]=$entry;
        $body='';
        $en=in_array($key,['en','flux'],true);
        foreach($blocks as [$type,$slot,$text,$extra]){
            $attrs=['lock'=>['move'=>true,'remove'=>true]];
            $cls=$slot?' slot-'.$slot:'';
            if($slot)$attrs['className']=trim($cls);
            $html='';
            if($type==='paragraph')$html='<p'.($cls?' class="'.trim($cls).'"':'').'>'.esc_html($text).'</p>';
            if($type==='heading'){
                [$lvl,$anchor]=$extra;
                if($lvl!==2)$attrs['level']=$lvl;
                if($anchor)$attrs['anchor']=$anchor;
                $tag='h'.$lvl;
                $html='<'.$tag.' class="wp-block-heading'.$cls.'"'.($anchor?' id="'.$anchor.'"':'').'>'.esc_html($text).'</'.$tag.'>';
            }
            if($type==='image'){
                $id=demo_media('media/'.$extra.'.png');
                $attrs+=['id'=>$id,'sizeSlug'=>'full','linkDestination'=>'none'];
                $html='<figure class="wp-block-image size-full'.$cls.'"><img src="'.esc_url(wp_get_attachment_url($id)).'" alt="'.esc_attr($text).'" class="wp-image-'.$id.'"/></figure>';
            }
            if($type==='file'){
                $id=demo_media('media/DFM-'.($en?'EN':'DE').'.pdf');
                $href=wp_get_attachment_url($id);
                $attrs+=['id'=>$id,'href'=>$href,'displayPreview'=>false];
                $html='<div class="wp-block-file'.$cls.'"><a>'.esc_html($text).'</a><a class="wp-block-file__button wp-element-button" download href="'.esc_url($href).'">'.($en?'Download PDF':'PDF herunterladen').'</a></div>';
            }
            if($type==='table'){
                $attrs['hasFixedLayout']=false;
                $html='<figure class="wp-block-table'.$cls.'">'.$text.'</figure>';
            }
            $body.=get_comment_delimited_block_content('core/'.$type,$attrs,"\n".$html."\n")."\n\n";
        }
        $home=in_array($key,['de','en'],true);
        $parent=match($key){'flux'=>$ids['en'],'dfm','en'=>$v===2?$ids['de']:0,default=>0};
        $slug=match($key){'de'=>$v===2?'v2':'start','en'=>'en',default=>'dfm'};
        $id=$ids[$key]=demo_page($title,$slug,trim($body),$parent);
        $groups['Version '.$v.' · '.($en?'English':'Deutsch')][$id]=$home?'Startseite':'DFM 1 & 2 · '.($v===2?'Tabelle, Bilder und PDF':'Texte, Bild und PDF');
    }
    update_option($v===1?'eckel_pages':'eckel_v2_pages',$ids);
    if($v===1)$front=$ids['de'];
}

update_option('show_on_front','page');
update_option('page_on_front',$front);
update_option('demo_groups',$groups);
flush_rewrite_rules(false);
