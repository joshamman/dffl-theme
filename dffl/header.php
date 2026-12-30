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
<header class="tide-header<?php echo dffl_setting( 'sticky_header' ) ? ' is-sticky' : ''; ?>">
<?php
$button_text = dffl_setting( 'show_nav_cta' ) ? dffl_setting( 'nav_cta' ) : '';
$button_href = dffl_setting( 'nav_cta_url' ) ?: dffl_dives_url();
?>
<div class="wrap tide-bar">
	<?php dffl_brand(); ?>
	<nav class="tide-nav" id="tide-nav" aria-label="<?php esc_attr_e( 'Main menu', 'dffl' ); ?>">
		<?php wp_nav_menu( array( 'theme_location' => 'primary', 'container' => false, 'menu_class' => 'tide-menu', 'fallback_cb' => 'dffl_default_menu' ) ); ?>
		<?php if ( $button_text ) : ?>
			<a class="dive-link compact-link" href="<?php echo esc_url( $button_href ); ?>"><?php echo dffl_icon( 'mask' ) . esc_html( $button_text ); ?></a>
		<?php endif; ?>
	</nav>
	<div class="tide-actions">
		<?php if ( dffl_setting( 'show_search' ) ) : ?>
			<button class="icon-button js-only" data-search-open aria-haspopup="dialog" aria-label="<?php esc_attr_e( 'Search articles', 'dffl' ); ?>"><?php echo dffl_icon( 'search' ); ?></button>
			<noscript><?php get_search_form(); ?></noscript>
		<?php endif; ?>
			<?php if ( dffl_has_steve() ) : ?>
				<button class="icon-button js-only steve-switch" data-steve-call aria-pressed="true" data-send="<?php esc_attr_e( 'Send Steve away', 'dffl' ); ?>" data-call="<?php esc_attr_e( 'Call Steve back', 'dffl' ); ?>"><?php echo dffl_icon( 'fish' ); ?></button>
			<?php endif; ?>
			<?php if ( dffl_setting( 'show_theme_switch' ) ) : ?>
			<button class="icon-button js-only" data-skin aria-label="<?php esc_attr_e( 'Dark mode', 'dffl' ); ?>" aria-pressed="false"><?php echo dffl_icon( 'moon' ) . dffl_icon( 'sun' ); ?></button>
		<?php endif; ?>
		<?php if ( $button_text ) : ?>
			<a class="dive-link" href="<?php echo esc_url( $button_href ); ?>"><?php echo dffl_icon( 'mask' ) . esc_html( $button_text ); ?></a>
		<?php endif; ?>
		<button class="icon-button js-only" data-menu aria-expanded="false" aria-controls="tide-nav" aria-label="<?php esc_attr_e( 'Menu', 'dffl' ); ?>"><?php echo dffl_icon( 'menu' ) . dffl_icon( 'close' ); ?></button>
	</div>
</div>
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
