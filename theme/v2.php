<?php
defined('ABSPATH') || exit;
$contact=sanitize_email(get_option('eckel_contact',''));
$pages=get_option('eckel_v2_pages',[]);
$id=get_queried_object_id();
$key=array_search($id,$pages,true);
if ($key===false || !is_page()) { status_header(404); exit('Private Vorschau · Seite nicht verfügbar'); }
$en=in_array($key,['en','flux'],true);
$home=in_array($key,['de','en'],true);
$url=static fn($k)=>get_permalink($pages[$k]);
$start=$url($en?'en':'de');
$product=$url($en?'flux':'dfm');
$other=$url($home?($en?'de':'en'):($en?'dfm':'flux'));
$t=static fn($de,$eng)=>esc_html($en?$eng:$de);
$asset=static fn($name)=>esc_url(get_stylesheet_directory_uri().'/'.$name.'.svg');
the_post();
// Keep each locked Gutenberg block in its own layout position. Render additional blocks below.
$slots=[];
$extra=[];
foreach(parse_blocks(get_the_content()) as $block){
    if (preg_match('/(?:^| )slot-([a-z0-9-]+)(?: |$)/', $block['attrs']['className']??'', $m) && !isset($slots[$m[1]])) {
        $slots[$m[1]]=render_block($block);
    } elseif ($block['blockName']) {
        $extra[]=render_block($block);
    }
}
$slot=static fn($k)=>$slots[$k]??'';
$legacy=get_permalink(get_option('eckel_pages')[$key]);

?><!doctype html>
<html lang="<?= $en?'en':'de' ?>"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="alternate" hreflang="<?= $en?'de':'en' ?>" href="<?= esc_url($other) ?>">
<?php wp_head(); ?></head><body <?php body_class($home?'landing':'product'); ?>>
<a class="skip" href="#inhalt"><?= $t('Zum Inhalt','Skip to content') ?></a>
<div class="utility"><div class="wrap row">
<span><?= $t('Privater Entwurf','Private draft') ?> · V2 &nbsp; / &nbsp; <a href="<?= esc_url($legacy) ?>"><?= $t('Version 1 ansehen','View version 1') ?></a></span>
<form method="post" action="<?= esc_url(home_url('/')) ?>">
<input type="hidden" name="ticket" value="<?= esc_attr(wp_create_nonce('eckel-edit')) ?>">
<button name="eckel_edit" value="<?= (int)$id ?>"><?= $t('Seite bearbeiten','Edit page') ?> <span aria-hidden="true">↗</span></button>
</form></div></div>
<header>
<div class="mast wrap">
<a class="brand" href="<?= esc_url($start) ?>" aria-label="<?= $t('Eckel Startseite','Eckel home') ?>">
<svg width="66" height="66" viewBox="0 0 64 64" fill="none" aria-hidden="true">
<path d="M1 32H63M32 1V63" stroke="currentColor" stroke-dasharray="3 2" stroke-width=".8"/>
<path d="M7 7H57V57H7Z" stroke="currentColor" stroke-width="2.5"/>
<path d="M7 57 20 27 57 7 44 37Z" fill="currentColor"/><circle cx="32" cy="32" r="2" fill="white"/></svg>
<span>ECKEL<small><?= $t('Magnetmesstechnik','Magnetic measurement') ?> <em>· <?= $t('Magnetfelder · Weicheisen · Weichferrit · Hartferrit · Seltene Erden','Magnetic fields · Soft iron · Soft ferrites · Hard ferrites · Rare earths') ?></em></small></span></a>
</div>
<nav aria-label="<?= $t('Hauptmenü','Main menu') ?>"><div class="wrap row">
<a href="<?= esc_url($start) ?>" <?= $home?'aria-current="page"':'' ?>><?= $t('Startseite','Home') ?></a>
<a class="range" href="<?= esc_url($start) ?>#produkte"><?= $t('Produkte','Products') ?></a>
<a href="<?= esc_url($product) ?>" <?= !$home?'aria-current="page"':'' ?>><?= $t('Flussmesser','Fluxmeters') ?></a>
<a class="dl" href="<?= esc_url($product) ?>#download">Downloads</a>
<a href="#kontakt"><?= $t('Kontakt','Contact') ?></a>
<div class="langs"><b><?= $en?'EN':'DE' ?></b> / <a href="<?= esc_url($other) ?>" hreflang="<?= $en?'de':'en' ?>"><?= $en?'DE':'EN' ?></a></div>
</div></nav></header>
<aside aria-label="<?= $t('Schnellzugriff','Shortcuts') ?>">
<?php if($contact): ?><a href="mailto:<?= esc_attr($contact) ?>" aria-label="<?= $t('E-Mail schreiben','Email') ?>"><svg viewBox="0 0 24 24"><path d="M2 5h20v14H2zM2 5l10 8L22 5"/></svg></a><?php endif ?>
<button type="button" onclick="window.print()" aria-label="<?= $t('Drucken','Print') ?>"><svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM17 11.5h2"/></svg></button>
</aside>
<main id="inhalt">
<?php if($home): ?>
<section class="hero wrap">
<h1><?php the_title(); ?></h1>
<div class="world"><img src="<?= $asset('globe') ?>" width="1000" height="403" alt="">
<div class="claim"><?= $slot('claim') ?></div></div>
<?= $slot('intro') ?>
</section>
<section class="wrap catalogue" id="produkte" aria-label="<?= $t('Produkte','Products') ?>">
<?= $slot('lineup') ?>
<div class="pair">
<?php foreach([['robo','system'],['inserts','insert']] as [$title,$pic]): ?>
<article><?= $slot($title).$slot($pic).$slot($title==='robo'?'robo-text':'insert-text') ?></article>
<?php endforeach ?>
</div>
<article class="focus"><?= $slot('unit') ?><div><?= $slot('flux').$slot('flux-text') ?>
<a class="primary" href="<?= esc_url($product) ?>">DFM 1 &amp; DFM 2 <?= $t('vergleichen','comparison') ?> →</a></div></article>
</section>
<?php else: ?>
<section class="banner"><div class="wrap">
<div class="label">DFM 1 &amp; DFM 2</div>
<h1><?php the_title(); ?></h1><?= $slot('lead') ?>
<div class="actions"><a href="#modelle"><?= $t('Modelle vergleichen','Compare models') ?> ↓</a>
<a href="#download"><?= $t('Zum Download','Download') ?> ↓</a></div>
</div></section>
<div class="wrap details">
<section class="principle"><?= $slot('principle') ?><div class="how"><?= $slot('coil').$slot('principle-text') ?></div></section>
<section id="modelle"><?= $slot('models') ?>
<div class="pair">
<?php foreach(['one','two'] as $model): ?>
<article><?= $slot($model).$slot($model.'-image').$slot($model.'-text') ?></article>
<?php endforeach ?>
</div>
<?= $slot('compare').$slot('source') ?>
</section>
<section id="download"><?= $slot('docs').$slot('pdf') ?></section>
</div>
<?php endif; ?>
<?php if($extra): ?><div class="wrap"><?= implode('', $extra) ?></div><?php endif ?>
</main>
<footer id="kontakt"><div class="wrap row">
<div><strong>ECKEL</strong><br><?= $t('Magnetmesstechnik','Magnetic measurement') ?></div>
<div><a href="<?= esc_url($start) ?>#produkte"><?= $t('Produkte','Products') ?></a><br><a href="<?= esc_url($product) ?>#download">Downloads</a></div>
<div><?= $t('Fragen zur Messaufgabe?','A measurement question?') ?><br>
<?php if($contact): ?><a href="mailto:<?= esc_attr($contact) ?>"><?= esc_html($contact) ?> ↗</a><?php endif ?></div>
<a href="#inhalt"><?= $t('Nach oben','Top') ?> ↑</a>
</div>
<div class="wrap disclaimer"><?= $t('Private Vorschau · Bilder, Texte und technische Angaben sind noch nicht freigegeben. Der Download ist eine Musterdatei.','Private draft · Images, text and technical data are pending approval. The download is a sample file.') ?></div></footer>
<?php wp_footer(); ?></body></html>
