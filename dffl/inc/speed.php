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
} );

add_action( 'delete_attachment', static function ( $id ) {
	foreach ( dffl_png_files( $id ) as $file ) {
		if ( is_file( $file . '.webp' ) ) {
			wp_delete_file( $file . '.webp' );
		}
	}
} );

/** Google still lists the old dry suit topic. Its posts are in Gear now. */
add_action( 'template_redirect', static function () {
	if ( is_404() && preg_match( '~/category/dry-suits(?:/|$)~', (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ) ) && dffl_gear_url() ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		wp_safe_redirect( dffl_gear_url(), 301 );
		exit;
	}
}, 1 );
