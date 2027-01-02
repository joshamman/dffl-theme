<?php
/**
 * The swim: real reef photos you move through on the front page, in the Roatán story and in the lights guide.
 * Photos: Gustavo Markiewicz, Deep Photos. Without scripts or 3D, the same photos stand still behind the words.
 */
defined( 'ABSPATH' ) || exit;

const DFFL_SWIM_LIGHTS = 'the-divers-guide-to-high-lumen-illumination-a-comprehensive-analysis-of-premium-handheld-dive-lights';
const DFFL_SWIM_ROATAN = 'roatan-fish-and-luna';
const DFFL_SWIM_GOPRO  = 'my-gopro-now-has-headlights';

/** Which swim this page has: home, lights, roatan or nothing. */
function dffl_swim() {
	if ( is_home() && ! is_paged() && ! dffl_is_gear_listing() ) {
		return dffl_setting( 'front_swim' ) && 'ocean' === dffl_setting( 'hero_style' ) ? 'home' : '';
	}
	if ( is_singular( 'post' ) && dffl_setting( 'story_swim' ) && ! post_password_required( get_queried_object_id() ) ) {
		$places = array( DFFL_SWIM_LIGHTS => 'lights', DFFL_SWIM_ROATAN => 'roatan' );
		return $places[ get_post_field( 'post_name', get_queried_object_id(), 'raw' ) ] ?? '';
	}
	return '';
}

function dffl_swim_assets() {
	$place = dffl_swim();
	if ( ! $place ) {
		return;
	}
	$late = array( 'strategy' => 'defer', 'in_footer' => true );
	wp_enqueue_style( 'dffl-swim', get_theme_file_uri( 'assets/css/swim.css' ), array( 'dffl-posters' ), DFFL_VERSION );
	if ( 'lights' === $place && is_page_template( 'compare.php' ) ) {
		// The lights guide as a Gear comparison: finished pictures of every beam, no 3D.
		wp_enqueue_script( 'dffl-lab', get_theme_file_uri( 'assets/js/story/lab.js' ), array( 'dffl-memory' ), DFFL_VERSION, $late );
		wp_localize_script( 'dffl-lab', 'dfflLab', array( 'base' => get_theme_file_uri( 'assets/images/compare/lights/beams/' ) ) );
		return;
	}
	wp_enqueue_script( 'dffl-gsap', get_theme_file_uri( 'assets/js/swim/gsap.min.js' ), array(), DFFL_VERSION, $late );
	$needs = array( 'dffl-gsap', 'dffl-memory' );
	foreach ( array( 'ScrollTrigger.min', 'Draggable.min', 'scenes', 'reef' ) as $file ) {
		if ( 'Draggable.min' === $file && 'roatan' !== $place ) {
			continue;
		}
		wp_enqueue_script( 'dffl-swim-' . strtolower( strtok( $file, '.' ) ), get_theme_file_uri( 'assets/js/swim/' . $file . '.js' ), array( 'dffl-gsap' ), DFFL_VERSION, $late );
		$needs[] = 'dffl-swim-' . strtolower( strtok( $file, '.' ) );
	}
	wp_enqueue_script( 'dffl-swim', get_theme_file_uri( 'assets/js/swim/swim.js' ), $needs, DFFL_VERSION, $late );
}
add_action( 'wp_enqueue_scripts', 'dffl_swim_assets', 20 );

/** The water itself. It sits behind the page. */
function dffl_swim_canvas() {
	$words = array( strtoupper( dffl_setting( 'hero_line_1' ) ), strtoupper( dffl_setting( 'hero_line_2' ) ) );
	printf( '<canvas id="swim-sea" aria-hidden="true" data-base="%s" data-models="%s" data-lines="%s"></canvas>', esc_url( get_theme_file_uri( 'assets/images/reef/' ) ), esc_url( get_theme_file_uri( 'assets/models/' ) ), esc_attr( wp_json_encode( $words ) ) );
}

/** The still photo behind a stop, for pages without scripts or 3D. */
function dffl_swim_photo( $number ) {
	return sprintf( 'data-photo="%1$d" style="--photo:url(%2$s)"', $number, esc_url( get_theme_file_uri( 'assets/images/reef/' . $number . '.webp' ) ) );
}

/** The address of a published post, or nothing. */
function dffl_swim_link( $slug ) {
	$post = get_page_by_path( $slug, OBJECT, 'post' );
	return $post && 'publish' === $post->post_status && ! post_password_required( $post ) ? get_permalink( $post ) : '';
}

/** What a post is about, in a few plain tags. The browser uses them to choose what to show next. Nothing leaves the browser. */
function dffl_likes( $id ) {
	$likes = array();
	foreach ( array_keys( dffl_topics( $id ) ) as $topic ) {
		$likes[] = array( 'trip-stories' => 'trips', 'dive-travel' => 'trips', 'marine-life' => 'reef' )[ $topic ] ?? $topic;
	}
	$text = get_the_title( $id ) . ' ' . wp_strip_all_tags( get_post_field( 'post_content', $id ) );
	foreach ( array(
		'dark'   => '~\blumens?\b|dive lights?|video lights?~i',
		'dogs'   => '~\bpupp(?:y|ies)\b~i',
		'cold'   => '~\bdry ?suits?\b|\bundersuits?\b~i',
		'wrecks' => '~\b(?:ship)?wrecks?\b~i',
		'reef'   => '~\breefs?\b|\bcoral\b|\bturtles?\b|squirrelfish~i',
	) as $tag => $pattern ) {
		if ( preg_match_all( $pattern, $text ) > 1 ) {
			$likes[] = $tag;
		}
	}
	return apply_filters( 'dffl_likes', array_slice( array_values( array_unique( $likes ) ), 0, 4 ), $id );
}
