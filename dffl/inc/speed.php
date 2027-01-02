<?php
/**
 * Faster first screens: the first photo is asked for early, and PNG posters get a WebP copy.
 * The copies sit next to the originals (name.png.webp). The originals and the media library stay as they are,
 * and sharing cards keep using them. A copy goes away with its picture.
 */
defined( 'ABSPATH' ) || exit;

add_action( 'wp_head', static function () {
	if ( 'home' === dffl_swim() ) {
		printf( '<link rel="preload" as="image" type="image/webp" fetchpriority="high" href="%s">' . "\n", esc_url( get_theme_file_uri( 'assets/images/reef/8066.webp' ) ) );
	}
}, 1 );

/** The WebP address for a PNG in uploads, or the PNG itself while it has none. */
function dffl_webp( $url ) {
	static $up = null, $known = array();
	$up = $up ?? wp_get_upload_dir();
	if ( '.png' !== strtolower( substr( $url, -4 ) ) || 0 !== strpos( $url, $up['baseurl'] . '/' ) ) {
		return $url;
	}
	if ( ! isset( $known[ $url ] ) ) {
		$known[ $url ] = is_file( $up['basedir'] . rawurldecode( substr( $url, strlen( $up['baseurl'] ) ) ) . '.webp' ) ? $url . '.webp' : $url;
	}
	return $known[ $url ];
}

add_filter( 'wp_get_attachment_image_attributes', static function ( $attr, $image ) {
	if ( is_admin() || 'image/png' !== $image->post_mime_type ) {
		return $attr;
	}
	if ( ! get_post_meta( $image->ID, '_dffl_webp', true ) && ! wp_next_scheduled( 'dffl_make_webp', array( $image->ID ) ) ) {
		wp_schedule_single_event( time(), 'dffl_make_webp', array( $image->ID ) );
	}
	$attr['src'] = dffl_webp( $attr['src'] ?? '' );
	if ( ! empty( $attr['srcset'] ) ) {
		$attr['srcset'] = preg_replace_callback( '~(?<=^|, )\S+~', static function ( $m ) { return dffl_webp( $m[0] ); }, $attr['srcset'] );
	}
	return $attr;
}, 20, 2 );

/** Every size of one picture, full size included. */
function dffl_png_files( $id ) {
	$file = get_attached_file( $id );
	$meta = wp_get_attachment_metadata( $id );
	if ( ! $file ) {
		return array();
	}
	$files = array( $file );
	foreach ( $meta['sizes'] ?? array() as $size ) {
		$files[] = dirname( $file ) . '/' . wp_basename( $size['file'] );
	}
	return array_unique( preg_grep( '/\.png$/i', $files ) );
}

add_action( 'dffl_make_webp', static function ( $id ) {
	// Marked first, so a server that runs out of memory does not try again on every visit.
	update_post_meta( $id, '_dffl_webp', '1' );
	if ( ! wp_image_editor_supports( array( 'mime_type' => 'image/png', 'output_mime_type' => 'image/webp' ) ) || ! wp_image_editor_supports( array( 'mime_type' => 'image/webp' ) ) ) {
		return;
	}
	foreach ( array_reverse( dffl_png_files( $id ) ) as $file ) { // Small ones first.
		if ( ! is_file( $file ) || is_file( $file . '.webp' ) ) {
			continue;
		}
		$editor = wp_get_image_editor( $file );
		if ( is_wp_error( $editor ) ) {
			continue;
		}
		$editor->set_quality( 84 );
		$made = $editor->save( $file . '.webp', 'image/webp' );
		if ( ! is_wp_error( $made ) && is_file( $made['path'] ) && ( $made['path'] !== $file . '.webp' || filesize( $made['path'] ) >= filesize( $file ) ) ) {
			wp_delete_file( $made['path'] ); // No gain.
		}
	}
	do_action( 'dffl_made_webp' );
} );

add_action( 'delete_attachment', static function ( $id ) {
	foreach ( dffl_png_files( $id ) as $file ) {
		if ( is_file( $file . '.webp' ) ) {
			wp_delete_file( $file . '.webp' );
		}
	}
} );

/* ---- The next page, ready before it opens. The guessing is in assets/menu/site-menu.js (site-menu/ahead.js in joshamman/scuba). ---- */

// Ours replaces WordPress' own rules. Theirs also reach Safari 27.3, which can show a blank page after them on iPhone and iPad.
add_filter( 'wp_speculation_rules_configuration', '__return_null' );

/**
 * A visitor's own browser may keep a page for two minutes, so a page fetched ahead of time is the page that opens.
 * Two minutes is also the longest anybody can see an old page after a change. People who are logged in, or who left a comment, always get a fresh one.
 */
add_filter( 'wp_headers', static function ( $headers, $wp ) {
	$method = $_SERVER['REQUEST_METHOD'] ?? 'GET'; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	if ( isset( $headers['Cache-Control'] ) || ! in_array( $method, array( 'GET', 'HEAD' ), true ) || is_user_logged_in() || $_GET || ! empty( $wp->query_vars['error'] ) || ! empty( $wp->query_vars['feed'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return $headers;
	}
	foreach ( array_keys( $_COOKIE ) as $name ) {
		if ( preg_match( '/^(comment_author|wp-postpass|wordpress_logged_in)_/', (string) $name ) ) {
			return $headers;
		}
	}
	$headers['Cache-Control'] = 'private, max-age=120';
	return $headers;
}, 10, 2 );

// A page that turns out to be missing or locked is never kept.
add_action( 'template_redirect', static function () {
	if ( is_404() || ( is_singular() && post_password_required() ) ) {
		nocache_headers();
	}
	// An ad network's code must not run on a page nobody has opened. Chrome drops the hidden copy, and opens the page the normal way.
	if ( false !== strpos( $_SERVER['HTTP_SEC_PURPOSE'] ?? '', 'prerender' ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		foreach ( array_keys( dffl_ad_places() ) as $place ) {
			if ( 'code' === ( dffl_ad( $place )['use'] ?? '' ) ) {
				nocache_headers();
				status_header( 503 );
				exit;
			}
		}
	}
}, 2 );

/* ---- Finished pages kept by the Cache Enabler plugin. It clears them when a post, a comment, a widget, the theme or its look changes. These are the rest. ---- */

function dffl_clear_kept_pages() {
	do_action( 'cache_enabler_clear_complete_cache' ); // Nothing happens without the plugin.
}
foreach ( array( 'dffl_ads', 'dffl_ask' ) as $dffl_option ) {
	add_action( 'update_option_' . $dffl_option, 'dffl_clear_kept_pages' );
	add_action( 'add_option_' . $dffl_option, 'dffl_clear_kept_pages' );
}
foreach ( array( 'customize_save_after', 'wp_update_nav_menu', 'dffl_made_webp' ) as $dffl_hook ) {
	add_action( $dffl_hook, 'dffl_clear_kept_pages', 10, 0 );
}

// A kept page can't tell who asks, so with an ad network's code on the site no page is kept (see 'prerender' above).
add_action( 'template_redirect', static function () {
	foreach ( array_keys( dffl_ad_places() ) as $place ) {
		if ( 'code' === ( dffl_ad( $place )['use'] ?? '' ) && ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true );
		}
	}
}, 3 );

/** Phones have very sharp screens. Two dots for every point is plenty for a photo; three only makes the file twice as big. */
function dffl_sizes( $sizes, $phone ) {
	return '(max-width: 640px) and (min-resolution: 2.5dppx) ' . $phone . ', ' . $sizes;
}

/** The still picture of a film in an article loads when the reader gets near it (reading.js), at the right size from the start. */
add_filter( 'the_content', static function ( $html ) {
	if ( ! is_singular() || is_feed() || false === strpos( $html, '<video' ) ) {
		return $html;
	}
	return preg_replace_callback( '~<video\b[^>]*\bposter="([^"]+)"[^>]*>~i', static function ( $m ) {
		if ( preg_match( '~\b(autoplay|data-poster)\b~i', $m[0] ) ) {
			return $m[0];
		}
		$tag  = preg_replace( '~\sposter=~i', ' data-poster=', $m[0], 1 );
		$more = preg_match( '~\spreload=~i', $tag ) ? '' : ' preload="none"';
		$path = (string) wp_parse_url( $m[1], PHP_URL_PATH );
		$file = in_array( wp_parse_url( $m[1], PHP_URL_HOST ), array( wp_parse_url( home_url(), PHP_URL_HOST ), 'dffl.com' ), true ) && preg_match( '~^/(dives|wp-content/uploads)/[\w/.-]+\.(jpe?g|png|webp)$~i', $path ) && false === strpos( $path, '..' ) ? ABSPATH . ltrim( $path, '/' ) : '';
		if ( ! preg_match( '~\swidth=~i', $tag ) ) {
			$size = $file && is_file( $file ) ? getimagesize( $file ) : false;
			if ( ! $size ) {
				return $m[0]; // Without its size the page would jump.
			}
			$more .= sprintf( ' width="%d" height="%d"', $size[0], $size[1] );
		}
		return substr( $tag, 0, -1 ) . $more . '>';
	}, $html );
}, 30 );

/** Google still lists the old dry suit topic. Its posts are in Gear now. */
add_action( 'template_redirect', static function () {
	if ( is_404() && preg_match( '~/category/dry-suits(?:/|$)~', (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ) ) && dffl_gear_url() ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		wp_safe_redirect( dffl_gear_url(), 301 );
		exit;
	}
}, 1 );
