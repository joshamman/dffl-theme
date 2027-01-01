<?php
/**
 * Google Analytics waits for the visitor.
 *
 * MonsterInsights prints its settings as before, but not the address of Google's script.
 * assets/js/count.js gets the address instead. It loads Google's script at once outside Europe,
 * and after a yes in Europe or where the browser doesn't say. Until then nothing goes to Google
 * and no cookie is set. The choice is made in the browser, so saved copies of a page work too.
 *
 * Without MonsterInsights there is no Analytics and no question.
 */
defined( 'ABSPATH' ) || exit;

function dffl_count_src( $set = null ) {
	static $src = '';
	if ( null !== $set ) {
		$src = $set;
	}
	return $src;
}

add_filter( 'monsterinsights_frontend_output_gtag_src', static function ( $src ) {
	if ( is_string( $src ) && preg_match( '~^(https?:)?//www\.googletagmanager\.com/gtag/js\?id=G-\w+~', $src ) ) {
		dffl_count_src( set_url_scheme( $src, 'https' ) );
		return ''; // A script tag with an empty address loads nothing.
	}
	return $src;
}, PHP_INT_MAX );

add_action( 'wp_enqueue_scripts', static function () {
	wp_enqueue_script( 'dffl-count', get_theme_file_uri( 'assets/js/count.js' ), array(), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	wp_enqueue_script( 'dffl-press', get_theme_file_uri( 'assets/js/press.js' ), array( 'dffl-count' ), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) ); // Names every press. The same file runs on /dives.
}, 30 );

// The head has run by now, so the address is known.
add_filter( 'script_loader_tag', static function ( $tag, $handle ) {
	if ( 'dffl-count' !== $handle ) {
		return $tag;
	}
	return str_replace( ' src=', sprintf( ' data-src="%s" data-privacy="%s" src=', esc_url( dffl_count_src() ), esc_url( get_privacy_policy_url() ) ), $tag );
}, 10, 2 );
