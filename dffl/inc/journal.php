<?php
defined( 'ABSPATH' ) || exit;

function dffl_reading_time( $id ) {
	$text = wp_strip_all_tags( strip_shortcodes( get_post_field( 'post_content', $id ) ) );
	$minutes = max( 1, (int) ceil( count( preg_split( '/\s+/u', trim( $text ) ) ) / 220 ) );
	return sprintf( __( '%s min read', 'dffl' ), number_format_i18n( $minutes ) );
}

function dffl_art_url( $id ) {
	$url = '';
	if ( 'masters-of-the-deep' === get_post_field( 'post_name', $id ) && is_readable( get_theme_file_path( 'assets/images/masters.webp' ) ) ) {
		$url = get_theme_file_uri( 'assets/images/masters.webp' );
	}
	return apply_filters( 'dffl_art_url', $url, $id );
}

// A topic page says "Trip stories", not "Category: Trip stories".
add_filter( 'get_the_archive_title_prefix', '__return_empty_string' );

/** The words under a topic's name: its description, or ours. Also used when the page is shared. */
function dffl_topic_words() {
	$about = is_archive() ? get_the_archive_description() : '';
	if ( 0 === strcasecmp( trim( wp_strip_all_tags( $about ) ), single_term_title( '', false ) ?: '' ) ) {
		$about = ''; // A description that only repeats the name.
	}
	if ( ! $about && ( is_category( 'gear' ) || dffl_is_gear_listing() ) ) {
		$about = __( 'What we bought, what we looked at, and what it costs.', 'dffl' );
	} elseif ( ! $about && is_category( 'trip-stories' ) ) {
		$about = __( 'Where we went and what we found there.', 'dffl' );
	}
	return $about;
}

// Compatibility for the original site, where the Gear category does not yet
// exist. The real category archive takes over as soon as editors populate it.
function dffl_gear_url() {
	$gear = get_category_by_slug( 'gear' );
	if ( $gear && $gear->count ) {
		return get_category_link( $gear );
	}
	return dffl_gear_ids() ? add_query_arg( 'dffl_gear', '1', dffl_journal_url() ) : '';
}

function dffl_gear_ids() {
	static $ids = null;
	if ( null === $ids ) {
		$ids = get_posts( array(
			'category_name'    => 'gear,lights,dry-suits',
			'fields'           => 'ids',
			'posts_per_page'   => -1,
			'suppress_filters' => false,
		) );
		$masters = get_page_by_path( 'masters-of-the-deep', OBJECT, array( 'post' ) );
		if ( $masters && 'publish' === $masters->post_status && has_category( 'general', $masters ) ) {
			$ids[] = $masters->ID;
		}
	}
	return array_unique( $ids );
}

add_filter( 'query_vars', static function ( $vars ) {
	$vars[] = 'dffl_gear';
	return $vars;
} );

function dffl_is_gear_listing() {
	return is_home() && '1' === get_query_var( 'dffl_gear' );
}

function dffl_filter_home( $query ) {
	if ( is_admin() || ! $query->is_main_query() || ! $query->is_home() || $query->is_feed() || $query->is_search() ) {
		return;
	}
	// The front page shows every recent post at once, so its topics and search cover them all.
	if ( dffl_setting( 'front_swim' ) && '1' !== $query->get( 'dffl_gear' ) ) {
		$query->set( 'posts_per_page', max( 24, (int) get_option( 'posts_per_page' ) ) );
	}
	$category = absint( dffl_setting( 'home_category' ) );
	if ( '1' === $query->get( 'dffl_gear' ) ) {
		$ids = dffl_gear_ids();
		if ( $query->get( 'post__in' ) ) {
			$ids = array_intersect( $ids, (array) $query->get( 'post__in' ) );
		}
		$query->set( 'post__in', $ids ?: array( 0 ) );
	} elseif ( $category ) {
		$query->set( 'cat', $category );
	} elseif ( dffl_setting( 'hide_news' ) ) {
		$legacy = get_terms( array(
			'taxonomy' => 'category', 'fields' => 'ids', 'hide_empty' => false,
			'slug' => array( 'politics', 'rights', 'silver-lining', 'tomorrow', 'uplift', 'economy', 'music', 'opinion', 'security', 'tech' ),
		) );
		if ( $legacy && ! is_wp_error( $legacy ) ) {
			$query->set( 'category__not_in', array_merge( (array) $query->get( 'category__not_in' ), $legacy ) );
		}
	}
	$query->set( 'ignore_sticky_posts', true );
}
add_action( 'pre_get_posts', 'dffl_filter_home' );

function dffl_feature() {
	$id = absint( dffl_setting( 'featured_post' ) );
	if ( $id && 'publish' === get_post_status( $id ) && 'post' === get_post_type( $id ) && ! post_password_required( $id ) ) {
		return get_post( $id );
	}
	global $wp_query;
	$choice = null;
	$legacy_pick = null;
	foreach ( $wp_query->posts as $post ) {
		if ( 'publish' !== $post->post_status || post_password_required( $post ) ) {
			continue;
		}
		if ( is_sticky( $post->ID ) ) {
			return $post;
		}
		if ( ! $legacy_pick && has_category( 'featured', $post ) ) {
			$legacy_pick = $post;
		}
		$choice = $choice ?: $post;
	}
	return $legacy_pick ?: $choice;
}

// Short display titles for the four original comparison guides. The stored headlines,
// permalinks, structured data and article headings are untouched.
function dffl_card_text( $post, $field ) {
	$copy = array(
		'masters-of-the-deep' => array( 'Masters of the Deep', 'How much light do you get at full power? Compare beam angles, burn times and the size of the lights that deliver them.' ),
		'the-divers-guide-to-high-lumen-illumination-a-comprehensive-analysis-of-premium-handheld-dive-lights' => array( 'The diver’s guide to high-lumen lights', 'A narrow beam cuts through murky water. A flood lights up the whole scene. Here’s how the top handhelds compare.' ),
		'the-ultimate-guide-to-high-end-dry-suits-for-recreational-divers-prioritizing-warmth-and-comfort-for-couples' => array( 'Choosing a cold-water dry suit', 'From shoulder mobility to seal options, a closer look at what makes a dry suit comfortable for two very different divers.' ),
		'a-comprehensive-review-of-advanced-thermal-technologies-evaluating-cold-weather-base-layers-and-drysuit-undergarments-as-alternatives-to-bares-omnired' => array( 'What goes under a dry suit?', 'Merino, synthetic fleece and reflective fabrics all trap heat differently. We compare base layers and undersuits for long, cold dives.' ),
	);
	$title = 'title' === $field;
	$override = get_post_meta( $post->ID, $title ? 'dffl_card_title' : 'dffl_deck', true );
	$text = $title ? get_the_title( $post ) : get_the_excerpt( $post );
	if ( ! post_password_required( $post ) ) {
		if ( $override ) {
			$text = $override;
		} elseif ( isset( $copy[ $post->post_name ] ) && ( $title || ! has_excerpt( $post ) ) ) {
			$text = $copy[ $post->post_name ][ $title ? 0 : 1 ];
		}
	}
	return apply_filters( 'dffl_card_text', $text, $post, $field );
}

function dffl_topics( $id ) {
	$topics = array();
	foreach ( get_the_category( $id ) as $cat ) {
		if ( in_array( $cat->slug, array( 'lights', 'dry-suits' ), true ) ) {
			$topics['gear'] = __( 'Gear', 'dffl' );
		} elseif ( ! in_array( $cat->slug, array( 'featured', 'general', 'uncategorized' ), true ) ) {
			$topics[ $cat->slug ] = $cat->name;
		}
	}
	if ( ! $topics && 'masters-of-the-deep' === get_post_field( 'post_name', $id ) ) {
		$topics['gear'] = __( 'Gear', 'dffl' );
	}
	return $topics;
}

/** The topics readers can choose from, with how many posts each one has. */
function dffl_tabs() {
	$tabs = array();
	$hide = array( 'featured', 'general', 'uncategorized', 'lights', 'dry-suits', 'politics', 'rights', 'silver-lining', 'tomorrow', 'uplift', 'economy', 'music', 'opinion', 'security', 'tech' );
	foreach ( get_categories( array( 'orderby' => 'count', 'order' => 'DESC' ) ) as $term ) {
		if ( ! in_array( $term->slug, $hide, true ) ) {
			$tabs[] = array( 'name' => $term->name, 'url' => get_category_link( $term ), 'count' => $term->count, 'here' => is_category( $term->term_id ) );
		}
	}
	return array_slice( $tabs, 0, 7 );
}
