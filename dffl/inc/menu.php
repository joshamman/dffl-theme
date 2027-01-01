<?php
/**
 * The one menu of dffl.com: the blog, /dives, /log and /pack all show the same names, order and icons.
 *
 * assets/menu/ is built by site-menu/build.py in joshamman/scuba. Change the names there, then run it with --theme.
 * Menus made in WordPress are not used here, so the pages can't drift apart again.
 */
defined( 'ABSPATH' ) || exit;

/** An address in the menu, on this copy of the site. */
function dffl_menu_url( $url ) {
	return 0 === strpos( $url, 'https://dffl.com/dives/' ) ? dffl_dives_url( substr( $url, 23 ) ) : home_url( substr( $url, 16 ) );
}

/** The packing list, until its folder is on the server beside /log and /dives. */
function dffl_menu_ready( $at ) {
	return 'pack' !== $at || is_file( ABSPATH . 'pack/index.html' );
}

/** Names and addresses, for the footer. */
function dffl_menu_list( $parts = false ) {
	$list = array();
	foreach ( (array) json_decode( (string) file_get_contents( get_theme_file_path( 'assets/menu/site-menu.json' ) ), true ) as $link ) {
		if ( $parts === ( 0 === strpos( $link['at'], 'dives-' ) ) && dffl_menu_ready( $link['at'] ) ) {
			$list[ dffl_menu_url( $link['url'] ) ] = $link['name'];
		}
	}
	return $list;
}

/** Which link is this page, and is it the page itself or something inside it? */
function dffl_menu_here() {
	$whole = ! is_single();
	if ( is_page( 'about' ) ) {
		return array( 'about', true );
	}
	foreach ( array( 'gear' => 'gear', 'trip-stories' => 'stories' ) as $slug => $at ) {
		if ( is_category( $slug ) || ( is_single() && has_category( $slug ) ) ) {
			return array( $at, $whole );
		}
	}
	return array( '', true );
}

function dffl_menu() {
	$steve = dffl_has_steve() ? sprintf( 'data-steve-call aria-pressed="true" data-send="%s" data-call="%s"', esc_attr__( 'Send Steve away', 'dffl' ), esc_attr__( 'Call Steve back', 'dffl' ) ) : '';
	$skin  = dffl_setting( 'show_theme_switch' ) ? sprintf( 'data-skin aria-label="%s" aria-pressed="false"', esc_attr__( 'Dark mode', 'dffl' ) ) : '';
	$sun   = dffl_icon( 'moon' ) . dffl_icon( 'sun' );
	$tools = '';
	$also  = '';
	if ( dffl_setting( 'show_search' ) ) {
		$tools .= sprintf( '<button type="button" class="dm-item js-only" data-search-open aria-haspopup="dialog" aria-label="%s">%s<span>%s</span></button>', esc_attr__( 'Search articles', 'dffl' ), dffl_icon( 'search' ), esc_html__( 'Search', 'dffl' ) );
	}
	if ( $steve ) {
		$tools .= sprintf( '<button type="button" class="dm-item dm-big js-only steve-switch" %s>%s</button>', $steve, dffl_icon( 'fish' ) );
		$also  .= sprintf( '<button type="button" class="js-only" %s>%s<span>%s</span></button>', $steve, dffl_icon( 'fish' ), esc_html__( 'Send Steve away', 'dffl' ) );
	}
	if ( $skin ) {
		$tools .= sprintf( '<button type="button" class="dm-item dm-big js-only" %s>%s</button>', $skin, $sun );
		$also  .= sprintf( '<button type="button" class="js-only" %s>%s<span>%s</span></button>', $skin, $sun, esc_html__( 'Dark mode', 'dffl' ) );
	}
	list( $here, $whole ) = dffl_menu_here();
	$html = (string) file_get_contents( get_theme_file_path( 'assets/menu/site-menu.html' ) );
	if ( ! dffl_menu_ready( 'pack' ) ) {
		$html = preg_replace( '~<li[^>]*><a[^>]*data-at="pack".*?</li>~s', '', $html );
	}
	$html = preg_replace_callback( '~href="(https://dffl\.com/[^"]*)"~', static function ( $m ) {
		return 'href="' . esc_url( dffl_menu_url( $m[1] ) ) . '"';
	}, $html );
	$html = preg_replace_callback( '~\{\{at:(\w+)\}\}~', static function ( $m ) use ( $here, $whole ) {
		return $m[1] !== $here ? '' : ( $whole ? ' aria-current="page"' : ' aria-current="true"' );
	}, $html );
	echo strtr( $html, array( '{{tools}}' => $tools, '{{also}}' => $also ) ); // phpcs:ignore -- our own file, with the parts escaped above.
}

add_action( 'wp_enqueue_scripts', static function () {
	wp_enqueue_style( 'dffl-menu', get_theme_file_uri( 'assets/menu/site-menu.css' ), array( 'dffl-site' ), DFFL_VERSION );
	wp_enqueue_script( 'dffl-menu', get_theme_file_uri( 'assets/menu/site-menu.js' ), array(), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
} );
