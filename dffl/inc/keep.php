<?php
/**
 * Makes the kept pages (Cache Enabler, see speed.php) again before a visitor has to wait for them.
 * After a change clears them, and again every 9 hours, the site opens its own pages: one at a time, with a rest in between.
 * No browser is involved, so no script runs and nothing is counted as a visit.
 */

defined( 'ABSPATH' ) || exit;

const DFFL_KEEP_AGAIN = 9 * HOUR_IN_SECONDS; // The plugin drops pages after 12 hours. WordPress only does timed work when somebody asks it for something, so leave room.
const DFFL_KEEP_MOST  = 80; // Pages in one round.
const DFFL_KEEP_TIME  = 40; // Seconds in one go. The rest waits for the next.

/** The pages to keep ready, the most visited kinds first. */
function dffl_keep_list() {
	$list = array( home_url( '/' ) );
	$ask  = array( 'post_status' => 'publish', 'has_password' => false, 'fields' => 'ids', 'numberposts' => DFFL_KEEP_MOST );
	foreach ( get_posts( array( 'post_type' => 'post' ) + $ask ) as $id ) {
		$list[] = get_permalink( $id );
	}
	foreach ( get_posts( array( 'post_type' => 'page' ) + $ask ) as $id ) {
		$list[] = get_permalink( $id );
	}
	foreach ( get_categories() as $category ) {
		$list[] = get_category_link( $category );
	}
	$own = wp_parse_url( home_url(), PHP_URL_HOST );
	return array_slice( array_values( array_unique( array_filter( $list, static function ( $url ) use ( $own ) {
		return is_string( $url ) && wp_parse_url( $url, PHP_URL_HOST ) === $own && false === strpos( $url, '?' );
	} ) ) ), 0, DFFL_KEEP_MOST );
}

/** Is there anything to keep? Not without the plugin, and not with an ad network's code on (see speed.php). */
function dffl_keeps_pages() {
	if ( ! class_exists( 'Cache_Enabler' ) ) {
		return false;
	}
	foreach ( array_keys( dffl_ad_places() ) as $place ) {
		if ( 'code' === ( dffl_ad( $place )['use'] ?? '' ) ) {
			return false;
		}
	}
	return true;
}

/** Read the settings from the database again: a round takes a while, and others change them meanwhile. */
function dffl_keep_fresh() {
	foreach ( array( 'alloptions', 'notoptions', 'cron', 'dffl_keep' ) as $key ) {
		wp_cache_delete( $key, 'options' );
	}
}

/** Plan one round. A new plan replaces the old one, so ten changes in a row still make one round. */
function dffl_keep_plan( $seconds ) {
	dffl_keep_fresh(); // Or a plan somebody else made during this round, such as a post set to go out later, would be lost.
	wp_clear_scheduled_hook( 'dffl_keep_pages' );
	wp_schedule_single_event( time() + $seconds, 'dffl_keep_pages' );
}

// Everything was cleared: start over, half a minute after the last change.
// The last one is the theme asking for it (speed.php): it counts even when nothing was kept, as when an ad network's code is taken off.
foreach ( array( 'cache_enabler_site_cache_cleared', 'cache_enabler_complete_cache_cleared', 'cache_enabler_clear_complete_cache' ) as $dffl_hook ) {
	add_action( $dffl_hook, static function () {
		update_option( 'dffl_keep', array( 'left' => null, 'old' => false, 'round' => wp_generate_uuid4() ), false );
		dffl_keep_plan( 30 );
	}, 10, 0 );
}

// The first time, and if a plan ever got lost.
add_action( 'init', static function () {
	if ( class_exists( 'Cache_Enabler' ) && ! wp_next_scheduled( 'dffl_keep_pages' ) && ! wp_doing_cron() ) {
		dffl_keep_plan( 30 );
	}
} );

add_action( 'dffl_keep_pages', static function () {
	if ( ! dffl_keeps_pages() ) {
		dffl_keep_plan( DFFL_KEEP_AGAIN );
		return;
	}
	$state = (array) get_option( 'dffl_keep', array() );
	$round = $state['round'] ?? '';
	$old   = $state['old'] ?? true; // True when the kept pages are there but getting old, so each is dropped just before it is made again.
	$left  = is_array( $state['left'] ?? null ) ? $state['left'] : dffl_keep_list();
	$stop  = time() + DFFL_KEEP_TIME;
	$fails = 0;
	dffl_keep_plan( 2 * MINUTE_IN_SECONDS ); // If the server ends this early, the rest goes on then.
	while ( $left && time() < $stop ) {
		$url = array_shift( $left );
		if ( $old ) {
			do_action( 'cache_enabler_clear_page_cache_by_url', $url );
		}
		$answer = wp_remote_get( $url, array(
			'timeout'     => 10,
			'redirection' => 0,
			'user-agent'  => 'DFFL theme, keeping pages ready',
			'headers'     => array( 'Accept' => 'text/html' ), // The plugin keeps nothing for anybody who doesn't ask for HTML.
		) );
		$fails = is_wp_error( $answer ) || wp_remote_retrieve_response_code( $answer ) >= 500 ? $fails + 1 : 0;
		dffl_keep_fresh();
		if ( ( get_option( 'dffl_keep', array() )['round'] ?? '' ) !== $round ) {
			return; // Something changed meanwhile, and a new round is planned.
		}
		update_option( 'dffl_keep', array( 'left' => $left, 'old' => $old, 'round' => $round ), false );
		if ( $fails >= 3 ) {
			$left = array(); // The server is having a hard time. Leave it alone.
		}
		if ( $left ) {
			sleep( 1 );
		}
	}
	if ( ! $left ) {
		update_option( 'dffl_keep', array( 'left' => null, 'old' => true, 'round' => $round ), false );
		dffl_keep_plan( DFFL_KEEP_AGAIN );
	}
} );

add_action( 'switch_theme', static function () {
	wp_clear_scheduled_hook( 'dffl_keep_pages' );
	delete_option( 'dffl_keep' );
} );
