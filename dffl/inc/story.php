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

/** The button between the two ways to read a post. */
function dffl_story_choice() {
	if ( dffl_is_story() && 'off' !== dffl_setting( 'motion' ) ) {
		printf( '<button type="button" class="s-plain js-only" id="facts" aria-pressed="false" data-on="%s">%s<span>%s</span></button>', 'compare' === dffl_story_kind() ? esc_attr__( 'Show the big version', 'dffl' ) : esc_attr__( 'Show the full story', 'dffl' ), dffl_icon( 'list' ), esc_html__( 'Just read it', 'dffl' ) ); // phpcs:ignore
	}
}

function dffl_is_story() {
	return '' !== dffl_story_kind();
}

/** A story with a 3D scene of its own names it in the post: data-stage="gopro". */
function dffl_story_stage() {
	$text = get_post_field( 'post_content', get_queried_object_id(), 'raw' );
	return preg_match( '/\bdata-stage="([a-z0-9-]+)"/', $text, $m ) && is_file( get_theme_file_path( 'assets/js/story/' . $m[1] . '.js' ) ) ? $m[1] : '';
}

/** How wide the poster is drawn: a phone gets the middle size, not the largest. */
const DFFL_POSTER_SIZES = '(max-width: 700px) 68vw, 1100px';

/** What a 3D scene needs first, a small still first and its script last. */
function dffl_story_first( $stage ) {
	$first = array( 'gopro' => array( 'reef-s', 'reef', 'fish', 'reef-d', 'fish-h' ) );
	$files = array();
	foreach ( $first[ $stage ] ?? array() as $name ) {
		$files[] = get_theme_file_uri( "assets/images/story/$stage/$name.webp" );
	}
	$files[] = get_theme_file_uri( "assets/js/story/$stage.js" ) . '?ver=' . DFFL_VERSION;
	return $files;
}

// Before the first paint, so nobody sees one version turn into the other. The choice is the one the front page uses too.
add_action( 'wp_head', static function () {
	if ( dffl_is_story() && 'off' !== dffl_setting( 'motion' ) && ! post_password_required( get_queried_object_id() ) ) {
		echo "<script>try{if(localStorage.getItem('dffl-facts')!=='yes')throw 0}catch(e){document.documentElement.classList.add('story-live')}</script>\n";
		$poster = 'story' === dffl_story_kind() && dffl_setting( 'show_hero_image' ) ? get_post_thumbnail_id( get_queried_object_id() ) : 0;
		if ( $poster ) {
			// "Just read it" opens with the poster. The story version hides it and never asks for it.
			printf( '<meta name="dffl-poster" content="%s" data-set="%s">' . "\n", esc_url( wp_get_attachment_image_url( $poster, 'full' ) ), esc_attr( wp_get_attachment_image_srcset( $poster, 'full' ) ) );
			echo "<script>if(!document.documentElement.classList.contains('story-live')){const m=document.querySelector('meta[name=dffl-poster]'),l=document.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';l.imageSrcset=m.dataset.set;l.imageSizes='" . esc_js( DFFL_POSTER_SIZES ) . "';l.href=m.content;document.head.append(l)}</script>\n";
		}
		$stage = dffl_story_stage();
		if ( $stage ) {
			// Fetched side by side from the start, in place of one after the other. Nothing of this for "Just read it".
			printf( '<meta name="dffl-first" content="%s">' . "\n", esc_attr( implode( ' ', dffl_story_first( $stage ) ) ) );
			echo "<script>document.documentElement.classList.contains('story-live')&&document.querySelector('meta[name=dffl-first]').content.split(' ').forEach(u=>{const l=document.createElement('link'),s=/\\.js/.test(u);l.rel='preload';l.as=s?'script':'image';l.fetchPriority=s?'low':/-s\\.webp/.test(u)?'high':'auto';l.href=u;document.head.append(l)})</script>\n";
		}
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
