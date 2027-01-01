<!doctype html>
<html <?php language_attributes(); ?> data-theme="<?php echo 'dark' === dffl_setting( 'default_theme' ) ? 'dark' : 'light'; ?>" data-motion="<?php echo esc_attr( dffl_setting( 'motion' ) ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php if ( ! has_site_icon() ) : ?>
<link rel="icon" type="image/svg+xml" href="<?php echo esc_url( get_theme_file_uri( 'assets/logos/favicon.svg' ) ); ?>">
<?php endif; ?>
<style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>
<script>
addEventListener('pagereveal',function(e){var t=e.viewTransition,d=document.documentElement.dataset;if(!t)return;t.ready.catch(function(){});t.finished.catch(function(){});if(d.paused==='true'||d.motion!=='full')t.skipTransition()});
(function(root,mode,preview){try{if(!preview){if(<?php echo wp_json_encode( dffl_setting( 'show_theme_switch' ) ); ?>)mode=localStorage.getItem('dffl-skin')||mode;if(localStorage.getItem('dffl-still')==='yes')root.dataset.paused='true';}}catch(e){}root.classList.add('js');root.dataset.theme=(mode==='dark'||(mode==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))?'dark':'light'})(document.documentElement,<?php echo wp_json_encode( dffl_setting( 'default_theme' ) ); ?>,<?php echo wp_json_encode( is_customize_preview() ); ?>);
</script>
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link screen-reader-text" href="#main"><?php esc_html_e( 'Skip to content', 'dffl' ); ?></a>
<header class="tide-header dm<?php echo dffl_setting( 'sticky_header' ) ? ' is-sticky' : ''; ?>" id="site-menu">
<?php dffl_menu(); ?>
</header>
<?php if ( dffl_setting( 'show_search' ) ) : ?>
<dialog id="tide-search" aria-labelledby="search-title">
	<div class="tide-row">
		<h2 id="search-title"><?php dffl_ask_visible() ? esc_html_e( 'Ask. Steve finds it.', 'dffl' ) : esc_html_e( 'Search the journal', 'dffl' ); ?></h2>
		<form method="dialog"><button class="icon-button" aria-label="<?php esc_attr_e( 'Close search', 'dffl' ); ?>"><?php echo dffl_icon( 'close' ); ?></button></form>
	</div>
	<?php
	get_search_form();
	if ( dffl_ask_visible() ) {
		dffl_ask_box();
	}
	?>
	<p class="eyebrow"><?php esc_html_e( 'Recent articles', 'dffl' ); ?></p>
	<?php foreach ( get_posts( array( 'numberposts' => 3, 'has_password' => false, 'suppress_filters' => false ) ) as $recent ) : ?>
		<a class="tide-result" href="<?php echo esc_url( get_permalink( $recent ) ); ?>"><?php echo esc_html( dffl_card_text( $recent, 'title' ) ) . dffl_icon( 'arrow-right' ); ?></a>
	<?php endforeach; ?>
</dialog>
<?php endif; ?>
