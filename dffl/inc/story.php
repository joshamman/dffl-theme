<?php
/**
 * The Story and Gear comparison post templates (story.php, compare.php): which scene a post has, and its files.
 * Plain is what the page is without scripts or 3D. The full-screen story goes on top of it when the visitor wants it.
 */
defined( 'ABSPATH' ) || exit;

/** story, compare, or nothing: the two templates with a plain version. */
function dffl_story_kind() {
	return is_singular( 'post' ) ? ( is_page_template( 'story.php' ) ? 'story' : ( is_page_template( 'compare.php' ) ? 'compare' : '' ) ) : '';
}

function dffl_is_story() {
	return '' !== dffl_story_kind();
}

/** A story with a 3D scene of its own names it in the post: data-stage="gopro". */
function dffl_story_stage() {
	$text = get_post_field( 'post_content', get_queried_object_id(), 'raw' );
	return preg_match( '/\bdata-stage="([a-z0-9-]+)"/', $text, $m ) && is_file( get_theme_file_path( 'assets/js/story/' . $m[1] . '.js' ) ) ? $m[1] : '';
}

// Before the first paint, so nobody sees one version turn into the other. The choice is the one the front page uses too.
add_action( 'wp_head', static function () {
	if ( dffl_is_story() && 'off' !== dffl_setting( 'motion' ) && ! post_password_required( get_queried_object_id() ) ) {
		echo "<script>try{if(localStorage.getItem('dffl-facts')!=='yes')throw 0}catch(e){document.documentElement.classList.add('story-live')}</script>\n";
	}
}, 2 );

add_action( 'wp_enqueue_scripts', static function () {
	if ( ! dffl_is_story() ) {
		return;
	}
	wp_enqueue_style( 'dffl-story', get_theme_file_uri( 'assets/css/' . dffl_story_kind() . '.css' ), array( 'dffl-reading', 'dffl-posters' ), DFFL_VERSION );
	if ( 'off' === dffl_setting( 'motion' ) ) {
		return;
	}
	wp_enqueue_script( 'dffl-story', get_theme_file_uri( 'assets/js/story/story.js' ), array( 'dffl-site' ), DFFL_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	$stage = dffl_story_stage();
	wp_localize_script( 'dffl-story', 'dfflStory', array( 'stage' => $stage ? get_theme_file_uri( 'assets/js/story/' . $stage . '.js' ) . '?ver=' . DFFL_VERSION : '' ) );
}, 20 );
