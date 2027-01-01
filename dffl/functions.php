<?php
/**
 * DFFL Tides. It writes to the site once, to put up the privacy page. No remote libraries or required plugins. Updates come from the Update URI.
 */
defined( 'ABSPATH' ) || exit;
define( 'DFFL_VERSION', '2.4.0' );
require_once get_theme_file_path( 'inc/customizer.php' );
require_once get_theme_file_path( 'inc/journal.php' );
require_once get_theme_file_path( 'inc/reading.php' );
require_once get_theme_file_path( 'inc/updates.php' );
require_once get_theme_file_path( 'inc/ask.php' );
require_once get_theme_file_path( 'inc/swim.php' );
require_once get_theme_file_path( 'inc/ads.php' );
require_once get_theme_file_path( 'inc/speed.php' );
require_once get_theme_file_path( 'inc/share.php' );
require_once get_theme_file_path( 'inc/count.php' );
require_once get_theme_file_path( 'inc/privacy.php' );
require_once get_theme_file_path( 'inc/log.php' );

function dffl_setup() {
	load_theme_textdomain( 'dffl', get_template_directory() . '/languages' );
	foreach ( array( 'title-tag', 'automatic-feed-links', 'post-thumbnails', 'responsive-embeds', 'align-wide', 'wp-block-styles', 'editor-styles', 'customize-selective-refresh-widgets' ) as $feature ) {
		add_theme_support( $feature );
	}
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
	add_theme_support( 'custom-logo', array( 'height' => 110, 'width' => 360, 'flex-width' => true, 'flex-height' => true ) );
	add_theme_support( 'woocommerce' );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );
	add_editor_style( 'assets/css/editor.css' );
	register_nav_menus( array(
		'primary' => __( 'Main navigation', 'dffl' ),
		'footer' => __( 'Footer navigation', 'dffl' ),
	) );
}
add_action( 'after_setup_theme', 'dffl_setup' );

function dffl_widget_areas() {
	foreach ( array(
		'home-before' => __( 'Journal • Before articles', 'dffl' ),
		'home-after' => __( 'Journal • After articles', 'dffl' ),
		'article-after' => __( 'Article • After content', 'dffl' ),
		'footer' => __( 'Footer • Blocks and signup forms', 'dffl' ),
	) as $id => $name ) {
		register_sidebar( array(
			'name' => $name, 'id' => $id,
			'before_widget' => '<div id="%1$s" class="dffl-widget %2$s">',
			'after_widget' => '</div>', 'before_title' => '<h2>', 'after_title' => '</h2>',
		) );
	}
}
add_action( 'widgets_init', 'dffl_widget_areas' );

function dffl_assets() {
	wp_enqueue_style( 'dffl-tokens', get_theme_file_uri( 'assets/css/tokens.css' ), array(), DFFL_VERSION );
	wp_enqueue_style( 'dffl-site', get_theme_file_uri( 'assets/css/site.css' ), array( 'dffl-tokens' ), DFFL_VERSION );
	wp_enqueue_style( 'dffl-life', get_theme_file_uri( 'assets/css/life.css' ), array( 'dffl-site' ), DFFL_VERSION );
	wp_enqueue_style( 'dffl-posters', get_theme_file_uri( 'assets/css/posters.css' ), array( 'dffl-life' ), DFFL_VERSION );
	wp_enqueue_script( 'dffl-memory', get_theme_file_uri( 'assets/js/memory.js' ), array( 'dffl-site' ), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	wp_enqueue_script( 'dffl-site', get_theme_file_uri( 'assets/js/site.js' ), array(), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	if ( is_page( 'about' ) ) {
		wp_enqueue_style( 'dffl-about', get_theme_file_uri( 'assets/css/about.css' ), array( 'dffl-life' ), DFFL_VERSION );
	}
	if ( is_singular() || is_404() ) {
		wp_enqueue_style( 'dffl-reading', get_theme_file_uri( 'assets/css/reading.css' ), array( 'dffl-site' ), DFFL_VERSION );
		wp_enqueue_script( 'dffl-reading', get_theme_file_uri( 'assets/js/reading.js' ), array(), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
		if ( comments_open() && get_option( 'thread_comments' ) ) {
			wp_enqueue_script( 'comment-reply' );
		}
	}
	if ( is_home() && ! is_paged() && ! dffl_is_gear_listing() ) {
		wp_enqueue_style( 'dffl-ocean', get_theme_file_uri( 'assets/css/ocean.css' ), array( 'dffl-site' ), DFFL_VERSION );
		if ( 'off' !== dffl_setting( 'motion' ) && ! dffl_swim() ) {
			wp_enqueue_script( 'dffl-cover', get_theme_file_uri( 'assets/js/cover.js' ), array( 'dffl-site' ), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
		}
		wp_enqueue_script( 'dffl-ocean', get_theme_file_uri( 'assets/js/ocean.js' ), array( 'dffl-site' ), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	}
	// The living parts of every page. They load last and wait until the page is ready.
	if ( 'off' !== dffl_setting( 'motion' ) ) {
		$late = array( 'strategy' => 'defer', 'in_footer' => true );
		wp_enqueue_script( 'dffl-sea', get_theme_file_uri( 'assets/js/sea.js' ), array( 'dffl-site' ), DFFL_VERSION, $late );
		if ( is_page( 'about' ) ) {
			wp_enqueue_script( 'dffl-about', get_theme_file_uri( 'assets/js/about.js' ), array( 'dffl-site' ), DFFL_VERSION, $late );
		}
		if ( is_404() || is_singular( 'post' ) ) {
			wp_enqueue_script( 'dffl-torch', get_theme_file_uri( 'assets/js/torch.js' ), array( 'dffl-sea' ), DFFL_VERSION, $late );
		}
		if ( dffl_has_steve() ) {
			wp_enqueue_script( 'dffl-steve', get_theme_file_uri( 'assets/js/steve.js' ), array( 'dffl-sea' ), DFFL_VERSION, $late );
		}
	}
	if ( is_child_theme() ) {
		wp_enqueue_style( 'dffl-child', get_stylesheet_uri(), array( 'dffl-site' ), wp_get_theme()->get( 'Version' ) );
	}
}
add_action( 'wp_enqueue_scripts', 'dffl_assets' );
add_action( 'enqueue_block_assets', function() {
	if ( is_admin() ) {
		wp_enqueue_style( 'dffl-editor', get_theme_file_uri( 'assets/css/tokens.css' ), array(), DFFL_VERSION );
	}
} );

/** Steve follows visitors around unless the owner turned him, or motion, off. */
function dffl_has_steve() {
	return 'off' !== dffl_setting( 'motion' ) && dffl_setting( 'show_steve' );
}

function dffl_icon( $name ) {
	static $icons = array();
	if ( ! isset( $icons[ $name ] ) ) {
		$file = get_theme_file_path( 'assets/icons/' . sanitize_key( $name ) . '.svg' );
		// Only bundled theme files, never uploads, post or option data.
		$icons[ $name ] = is_readable( $file ) ? str_replace( '<svg ', '<svg class="icon" aria-hidden="true" focusable="false" ', file_get_contents( $file ) ) : '';
	}
	return $icons[ $name ];
}

/** The dive flag, waving. Ten slices of one flag, moved by CSS. Decoration only. */
function dffl_flag( $class = '' ) {
	$out = '';
	for ( $i = 0; $i < 10; $i++ ) {
		$out .= '<i style="--n:' . $i . '"></i>';
	}
	return '<span class="dive-flag ' . esc_attr( $class ) . '" aria-hidden="true"><span>' . $out . '</span></span>';
}

/** True when the footer widgets hold more than the lists WordPress puts there by itself. */
function dffl_has_footer_widgets() {
	if ( ! is_active_sidebar( 'footer' ) ) {
		return false;
	}
	$used   = wp_get_sidebars_widgets()['footer'] ?? array();
	$blocks = get_option( 'widget_block', array() );
	foreach ( $used as $id ) {
		if ( preg_match( '/^(archives|categories|recent-posts|meta|search)-/', $id ) ) {
			continue;
		}
		if ( preg_match( '/^block-(\\d+)$/', $id, $m ) ) {
			$rest = preg_replace( '~<!--.*?-->|<h2[^>]*>(Archives|Categories|Recent Posts)</h2>|</?div[^>]*>~s', '', $blocks[ $m[1] ]['content'] ?? '' );
			if ( '' === trim( $rest ) ) {
				continue;
			}
		}
		return true;
	}
	return false;
}

function dffl_brand() {
	$style = dffl_setting( 'brand_style' );
	if ( 'lockup' === $style && has_custom_logo() ) {
		the_custom_logo();
		return;
	}
	$logo = array( 'lockup' => 'header', 'wordmark' => 'type-header', 'badge' => 'primary' );
	?>
	<a class="tide-brand is-<?php echo esc_attr( $style ); ?>" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) . ' • ' . __( 'Home', 'dffl' ) ); ?>">
		<?php if ( ! isset( $logo[ $style ] ) ) : ?>
			<?php bloginfo( 'name' ); ?>
		<?php else : ?>
			<img alt="DFFL" src="<?php echo esc_url( get_theme_file_uri( 'assets/logos/' . $logo[ $style ] . '.svg' ) ); ?>">
			<?php if ( 'badge' !== $style ) : ?>
				<img class="reverse" alt="DFFL" src="<?php echo esc_url( get_theme_file_uri( 'assets/logos/' . $logo[ $style ] . '-dark.svg' ) ); ?>">
			<?php endif; ?>
		<?php endif; ?>
	</a>
	<?php
}

function dffl_dives_url( $route = '' ) {
	return trailingslashit( dffl_setting( 'dives_url' ) ?: home_url( '/dives/' ) ) . $route;
}

/** The page where you print your own dive log. */
function dffl_log_url() {
	return dffl_setting( 'log_url' ) ?: home_url( '/log/' );
}

/** The packing list, or nothing until its folder is on the server beside /log and /dives. */
function dffl_pack_url() {
	static $there = null;
	if ( null === $there ) {
		$there = is_file( ABSPATH . 'pack/index.html' );
	}
	return $there ? home_url( '/pack/' ) : '';
}

/** Our own pages with something to print: address, then words. */
function dffl_print_links() {
	return array_diff_key( array( dffl_log_url() => __( 'Print your log', 'dffl' ), dffl_pack_url() => __( 'Packing list', 'dffl' ) ), array( '' => 1 ) );
}

/** Menus made in WordPress get these links too, unless they already have them. */
add_filter( 'wp_nav_menu_items', static function ( $items, $args ) {
	if ( in_array( $args->theme_location, array( 'primary', 'footer' ), true ) ) {
		foreach ( dffl_print_links() as $href => $text ) {
			if ( false === strpos( $items, untrailingslashit( esc_url( $href ) ) ) ) {
				$items .= '<li class="menu-item"><a href="' . esc_url( $href ) . '">' . esc_html( $text ) . '</a></li>';
			}
		}
	}
	return $items;
}, 10, 2 );

function dffl_journal_url() {
	return ( get_option( 'page_for_posts' ) && 'page' === get_option( 'show_on_front' ) ) ? get_permalink( get_option( 'page_for_posts' ) ) : home_url( '/' );
}

function dffl_default_menu() {
	$links = array( dffl_journal_url() . '#articles' => __( 'Journal', 'dffl' ) );
	$gear = dffl_gear_url();
	if ( $gear ) {
		$links[ $gear ] = __( 'Gear', 'dffl' );
	}
	$links[ dffl_dives_url( '#story' ) ] = __( 'Trip stories', 'dffl' );
	$links += dffl_print_links();
	echo '<ul class="tide-menu">';
	foreach ( $links as $href => $text ) {
		echo '<li><a href="' . esc_url( $href ) . '">' . esc_html( $text ) . '</a></li>';
	}
	echo '</ul>';
}

if ( is_admin() ) {
	require_once get_theme_file_path( 'inc/guide.php' );
}
