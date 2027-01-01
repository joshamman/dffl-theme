<?php
/** Sharing tags for category pages, when no SEO plugin prints them. Posts and pages are left to the plugin. */
defined( 'ABSPATH' ) || exit;

function dffl_share_tags() {
	$topic = get_queried_object();
	$about = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( dffl_topic_words() ) ) );
	$image = content_url( 'uploads/2026/12/squirrelfish.webp' );
	$newest = get_posts( array(
		'category'       => $topic->term_id,
		'posts_per_page' => 1,
		'has_password'   => false,
		'meta_key'       => '_thumbnail_id', // phpcs:ignore WordPress.DB.SlowDBQuery
		'fields'         => 'ids',
	) );
	if ( $newest ) {
		$image = get_the_post_thumbnail_url( $newest[0], 'full' ) ?: $image; // The original file: some apps can't show a WebP copy.
	}
	$tags = array(
		'og:type'        => 'website',
		'og:title'       => $topic->name . ' | ' . get_bloginfo( 'name' ),
		'og:description' => $about,
		'og:url'         => get_category_link( $topic ),
		'og:image'       => $image,
	);
	$html = '';
	foreach ( array_filter( $tags ) as $name => $value ) {
		$html .= sprintf( '<meta property="%s" content="%s">' . "\n", $name, 'og:url' === $name || 'og:image' === $name ? esc_url( $value ) : esc_attr( wp_specialchars_decode( $value, ENT_QUOTES ) ) );
	}
	return $html . '<meta name="twitter:card" content="summary_large_image">' . "\n";
}

// The head is held back for a moment, to see whether a plugin has already printed its own.
add_action( 'wp_head', static function () {
	if ( is_category() ) {
		ob_start();
		$GLOBALS['dffl_head_level'] = ob_get_level();
	}
}, PHP_INT_MIN );

add_action( 'wp_head', static function () {
	if ( empty( $GLOBALS['dffl_head_level'] ) || ob_get_level() !== $GLOBALS['dffl_head_level'] ) {
		return;
	}
	$head = ob_get_clean();
	unset( $GLOBALS['dffl_head_level'] );
	echo $head; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	if ( ! preg_match( '~<meta[^>]+(?:property|name)=["\'](?:og|twitter):~i', $head ) ) {
		echo dffl_share_tags(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
}, PHP_INT_MAX );
