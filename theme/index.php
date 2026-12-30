<?php
defined('ABSPATH') || exit;
$contact=sanitize_email(get_option('eckel_contact',''));
$pages=get_option('eckel_pages',[]);
$id=get_queried_object_id();
$key=array_search($id,$pages,true);
if ($key===false || !is_page()) { status_header(404); exit('Private Vorschau · Seite nicht verfügbar'); }
$en=in_array($key,['en','flux'],true);
$home=in_array($key,['de','en'],true);
$start=eckel_page($en?'en':'de');
$product=eckel_page($en?'flux':'dfm');
$other=eckel_page($home?($en?'de':'en'):($en?'dfm':'flux'));
$t=static fn($de,$eng)=>esc_html($en?$eng:$de);
$asset=static fn($name)=>esc_url(get_stylesheet_directory_uri().'/'.$name.'.svg');
the_post();
?><!doctype html>
<html lang="<?= $en?'en':'de' ?>"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="alternate" hreflang="<?= $en?'de':'en' ?>" href="<?= esc_url($other) ?>">
<?php wp_head(); ?></head><body <?php body_class($home?'landing':'product'); ?>>
<a class="skip" href="#inhalt"><?= $t('Zum Inhalt','Skip to content') ?></a>
<div class="utility"><div class="wrap row">
<span><?= $t('Private Vorschau · Musterinhalte','Private preview · Sample content') ?></span>
<form method="post" action="<?= esc_url(home_url('/')) ?>">
<input type="hidden" name="ticket" value="<?= esc_attr(wp_create_nonce('eckel-edit')) ?>">
<button name="eckel_edit" value="<?= (int)$id ?>"><?= $t('Seite bearbeiten','Edit page') ?> <span aria-hidden="true">↗</span></button>
</form></div></div>
<header><div class="wrap row mast">
<a class="brand" href="<?= esc_url($start) ?>" aria-label="<?= $t('Eckel Startseite','Eckel home') ?>">
<svg width="54" height="54" viewBox="0 0 56 56" fill="none" aria-hidden="true"><rect x="5" y="5" width="46" height="46" stroke="currentColor" stroke-width="2"/><path d="M1 28h54M28 0v56" stroke="currentColor" stroke-dasharray="2 2"/><path d="M5 43L43 5H53V15L15 53H5Z" fill="currentColor"/><circle cx="29" cy="29" r="4" fill="white"/></svg>
<span>ECKEL<small><?= $t('Magnetmesstechnik','Magnet Test Equipment') ?></small></span></a>
<div class="langs"><b><?= $en?'EN':'DE' ?></b><span>/</span><a href="<?= esc_url($other) ?>" hreflang="<?= $en?'de':'en' ?>"><?= $en?'DE':'EN' ?></a></div>
</div>
<nav aria-label="<?= $t('Hauptmenü','Main menu') ?>"><div class="wrap row">
<a href="<?= esc_url($start) ?>" <?= $home?'aria-current="page"':'' ?>><?= $t('Startseite','Home') ?></a>
<a href="<?= esc_url($product) ?>" <?= !$home?'aria-current="page"':'' ?>><?= $t('Flussmesser','Fluxmeters') ?></a>
<a class="dl" href="<?= esc_url($product) ?>#download"><?= $t('Downloads','Downloads') ?></a>
<a href="#kontakt"><?= $t('Kontakt','Contact') ?> <span aria-hidden="true">↘</span></a>
</div></nav></header>
<main id="inhalt">
<?php if($home): ?>
<section class="hero wrap">
<div class="intro"><div class="kicker"><?= $t('Magnetmesstechnik','Magnetic measurement') ?></div>
<h1><?php the_title(); ?><i>.</i></h1>
<?php the_content(); ?>
<a class="primary" href="<?= esc_url($product) ?>"><?= $t('Flussmesser entdecken','Explore fluxmeters') ?> <span aria-hidden="true">→</span></a></div>
<figure class="world"><img src="<?= $asset('map') ?>" alt="" width="1000" height="403"></figure>
</section>
<section class="spot wrap">
<div class="instrument"><img src="<?= $asset('device') ?>" alt="<?= $t('Schematische Ansicht eines digitalen Flussmessers','Illustration of a digital fluxmeter') ?>" width="760" height="395"><small><?= $t('Schematische Darstellung','Illustration') ?></small></div>
<div class="copy"><div class="kicker"><?= $t('Digitale Flussmesser','Digital fluxmeters') ?></div><h2>DFM 1 &amp; DFM 2</h2>
<p><?= $t('Zwei Modelle für die Messung des magnetischen Flusses. Lernen Sie das Messprinzip und die Unterschiede kennen.','Two models for measuring magnetic flux. Explore the operating principle and compare the models.') ?></p>
<a class="link" href="<?= esc_url($product) ?>#modelle"><?= $t('Zu den Modellen','View models') ?> →</a></div>
</section>
<?php else: ?>
<section class="banner"><div class="wrap">
<div><div class="kicker">DFM 1 &amp; DFM 2</div><h1><?php the_title(); ?></h1>
<a href="#modelle"><?= $t('Modelle vergleichen','Compare models') ?> ↓</a> <a href="#download"><?= $t('Zum Download','Download') ?> ↓</a></div>
<img src="<?= $asset('device') ?>" width="760" height="395" alt="<?= $t('Geräteskizze der DFM-Serie','DFM series illustration') ?>"></div></section>
<article class="wrap details"><?php the_content(); ?></article>
<?php endif; ?>
</main>
<footer id="kontakt"><div class="wrap row"><div><div class="kicker"><?= $t('Kontakt','Contact') ?></div>
<h2><?= $t('Fragen zur Messaufgabe?','A measurement question?') ?></h2>
<?php if($contact): ?><a href="mailto:<?= esc_attr($contact) ?>"><?= esc_html($contact) ?> ↗</a><?php endif; ?></div>
<div class="meta">ECKEL · <?= $t('Magnetmesstechnik','Magnet Test Equipment') ?><br><a href="<?= esc_url($start) ?>"><?= $t('Zur Startseite','Home') ?> ↑</a></div></div>
<div class="wrap disclaimer"><?= $t('Interner Entwurf. Bilder und Downloads dienen der Demonstration. Technische Angaben sind noch nicht freigegeben.','Internal draft. Images and downloads are for demonstration. Technical information is awaiting approval.') ?></div></footer>
<?php wp_footer(); ?></body></html>