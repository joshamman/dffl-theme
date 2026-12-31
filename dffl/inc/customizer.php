<?php
/**
 * DFFL Tides theme settings and WordPress Customizer controls.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

/**
 * One definition for each public default, its input constraints and its control.
 * Only the Customizer loads the choices backed by the WordPress database.
 */
function dffl_settings_schema() {
	static $fields = array();
	if ( $fields ) {
		return $fields;
	}

	$section = 'header';
	$add     = static function ( $key, $type, $default, $label, $description = '', $args = array() ) use ( &$fields, &$section ) {
		$fields[ $key ] = compact( 'section', 'type', 'default', 'label', 'description' ) + $args;
	};

	$add( 'brand_style', 'select', 'lockup', __( 'Header identity', 'dffl' ), __( 'The full logo uses your Site Identity upload when available.', 'dffl' ), array(
		'choices' => array(
			'lockup'   => __( 'Full logo', 'dffl' ),
			'wordmark' => __( 'Wordmark', 'dffl' ),
			'badge'    => __( 'Circular badge', 'dffl' ),
			'title'    => __( 'Site title', 'dffl' ),
		),
	) );
	$add( 'logo_width', 'number', 174, __( 'Logo width (px)', 'dffl' ), '', array( 'min' => 110, 'max' => 260, 'unit' => 'px' ) );
	$add( 'sticky_header', 'checkbox', true, __( 'Keep the header in view', 'dffl' ) );
	$add( 'show_search', 'checkbox', true, __( 'Show search', 'dffl' ) );
	$add( 'show_theme_switch', 'checkbox', true, __( 'Let readers switch light and dark modes', 'dffl' ) );
	$add( 'default_theme', 'select', 'dark', __( 'Initial color mode', 'dffl' ), __( 'Applies before a reader chooses a preference.', 'dffl' ), array(
		'choices' => array(
			'light'  => __( 'Light', 'dffl' ),
			'dark'   => __( 'Dark', 'dffl' ),
			'system' => __( 'Follow device', 'dffl' ),
		),
	) );
	$add( 'show_nav_cta', 'checkbox', true, __( 'Show the header button', 'dffl' ) );
	$add( 'nav_cta', 'text', __( 'Dive in', 'dffl' ), __( 'Button label', 'dffl' ) );
	$add( 'nav_cta_url', 'url', '', __( 'Button link', 'dffl' ), __( 'Leave blank to use the dive log address.', 'dffl' ) );

	$section = 'cover';
	$add( 'hero_style', 'select', 'ocean', __( 'Cover artwork', 'dffl' ), '', array(
		'choices' => array(
			'ocean' => __( 'Illustrated ocean', 'dffl' ),
			'image' => __( 'Media Library image', 'dffl' ),
			'off'   => __( 'Hide the cover', 'dffl' ),
		),
	) );
	$add( 'show_picks', 'checkbox', true, __( 'Show “Start here” on the front page', 'dffl' ) );
	$add( 'front_swim', 'checkbox', true, __( 'Open with the reef swim', 'dffl' ), __( 'Real reef photos to swim through, in place of the illustrated ocean. Turn it off to bring the illustrated ocean back.', 'dffl' ) );
	$add( 'hero_image', 'image', 0, __( 'Custom cover', 'dffl' ), __( 'Choose Media Library image above to show this artwork. Preview it at phone and desktop widths.', 'dffl' ) );
	$add( 'hero_eyebrow', 'text', __( 'An independent dive journal', 'dffl' ), __( 'Above the headline', 'dffl' ) );
	$add( 'hero_line_1', 'text', __( 'Dive Far.', 'dffl' ), __( 'Headline, first line', 'dffl' ) );
	$add( 'hero_line_2', 'text', __( 'Find Life.', 'dffl' ), __( 'Headline, second line', 'dffl' ) );
	$add( 'hero_button', 'text', __( 'Latest articles', 'dffl' ), __( 'Article button label', 'dffl' ) );
	$add( 'show_hero_dives', 'checkbox', true, __( 'Link to the dive log on the cover', 'dffl' ) );
	$add( 'show_feature', 'checkbox', true, __( 'Show a featured story', 'dffl' ) );
	$add( 'featured_post', 'post', 0, __( 'Featured story', 'dffl' ), __( 'Automatic checks this page for a sticky post, then a post in Featured, then the latest story.', 'dffl' ) );

	$section = 'journal';
	$add( 'journal_title', 'text', __( 'Latest stories', 'dffl' ), __( 'Section heading', 'dffl' ) );
	$add( 'home_category', 'category', 0, __( 'Category on the posts page', 'dffl' ) );
	$add( 'hide_news', 'checkbox', true, __( 'Hide legacy news on the posts page', 'dffl' ), __( 'The original posts and their archive links remain available.', 'dffl' ) );
	$add( 'show_filters', 'checkbox', true, __( 'Show category filters', 'dffl' ) );
	$add( 'archive_layout', 'select', 'grid', __( 'Archive layout', 'dffl' ), '', array(
		'choices' => array( 'grid' => __( 'Grid', 'dffl' ), 'list' => __( 'List', 'dffl' ) ),
	) );
	$add( 'card_columns', 'select', 3, __( 'Grid columns on desktop', 'dffl' ), '', array(
		'choices' => array( 2 => '2', 3 => '3', 4 => '4' ),
	) );
	$add( 'show_card_excerpt', 'checkbox', true, __( 'Show story summaries', 'dffl' ) );
	$add( 'excerpt_length', 'number', 23, __( 'Summary length (words)', 'dffl' ), '', array( 'min' => 10, 'max' => 60 ) );

	$section = 'dives';
	$add( 'dives_url', 'url', '', __( 'Dive log address', 'dffl' ), __( 'Leave blank for /dives/ on this site. Use a folder address without a query or anchor.', 'dffl' ), array( 'folder' => true ) );
	$add( 'log_url', 'url', '', __( 'Printable log address', 'dffl' ), __( 'Leave blank for /log/ on this site. The menu and footer link to it.', 'dffl' ), array( 'folder' => true ) );
	$add( 'show_dive_strip', 'checkbox', true, __( 'Show the dive statistics strip', 'dffl' ), __( 'Enable this to customize the depth profile and public log refresh.', 'dffl' ) );
	$add( 'show_profile', 'checkbox', true, __( 'Interactive depth profile', 'dffl' ), __( 'Lets readers trace a dive on the statistics strip with a pointer or arrow keys.', 'dffl' ) );
	$add( 'show_trips', 'checkbox', true, __( 'Show trips from the dive log', 'dffl' ) );
	$add( 'trips_title', 'text', __( 'From the dive log', 'dffl' ), __( 'Trip section heading', 'dffl' ) );
	$add( 'use_live_dives', 'checkbox', true, __( 'Refresh from the public dive log', 'dffl' ), __( 'Reads dives.json when the log shares this site’s origin. A bundled snapshot is available offline.', 'dffl' ) );

	$section = 'articles';
	$add( 'show_hero_image', 'checkbox', true, __( 'Featured image', 'dffl' ) );
	$add( 'show_byline', 'checkbox', true, __( 'Author byline', 'dffl' ) );
	$add( 'show_date', 'checkbox', true, __( 'Publication date on stories and cards', 'dffl' ) );
	$add( 'show_reading_time', 'checkbox', true, __( 'Reading time on stories and cards', 'dffl' ) );
	$add( 'show_progress', 'checkbox', true, __( 'Reading progress indicator', 'dffl' ) );
	$add( 'show_toc', 'checkbox', true, __( 'Table of contents', 'dffl' ) );
	$add( 'show_tags', 'checkbox', true, __( 'Tags', 'dffl' ) );
	$add( 'show_share', 'checkbox', true, __( 'Sharing controls', 'dffl' ) );
	$add( 'show_author_bio', 'checkbox', false, __( 'Author biography', 'dffl' ), __( 'Edit biographical information in the author’s WordPress profile.', 'dffl' ) );
	$add( 'show_post_nav', 'checkbox', true, __( 'Previous and next posts', 'dffl' ) );
	$add( 'show_related', 'checkbox', true, __( 'Related stories', 'dffl' ) );

	$section = 'colors';
	$add( 'abyss', 'color', '#071F30', __( 'Abyss', 'dffl' ), __( 'Dark ink and night background', 'dffl' ) );
	$add( 'midnight', 'color', '#10384B', __( 'Midnight', 'dffl' ), __( 'Deep surfaces', 'dffl' ) );
	$add( 'ocean', 'color', '#087EAA', __( 'Ocean', 'dffl' ) );
	$add( 'deep_teal', 'color', '#086B78', __( 'Deep teal', 'dffl' ), __( 'Links on light surfaces', 'dffl' ) );
	$add( 'sea_glass', 'color', '#4FC6A0', __( 'Sea glass', 'dffl' ) );
	$add( 'shallow_water', 'color', '#82D9A4', __( 'Shallow water', 'dffl' ), __( 'Links on dark surfaces', 'dffl' ) );
	$add( 'parchment', 'color', '#FFF0C2', __( 'Parchment', 'dffl' ) );
	$add( 'signal', 'color', '#E85D18', __( 'Signal orange', 'dffl' ), __( 'Primary actions', 'dffl' ) );
	$add( 'paper', 'color', '#F7F7ED', __( 'Paper', 'dffl' ), __( 'Day background and light ink', 'dffl' ) );

	$section = 'layout';
	$add( 'display_font', 'select', 'barlow', __( 'Headlines', 'dffl' ), '', array(
		'choices' => array( 'barlow' => __( 'Barlow Condensed', 'dffl' ), 'system' => __( 'System display', 'dffl' ) ),
		'fonts'   => array( 'barlow' => '"Barlow Condensed", Impact, "Arial Narrow", sans-serif', 'system' => 'Impact, "Arial Narrow", system-ui, sans-serif' ),
	) );
	$add( 'body_font', 'select', 'inter', __( 'Body text', 'dffl' ), '', array(
		'choices' => array( 'inter' => __( 'Inter', 'dffl' ), 'system' => __( 'System sans', 'dffl' ), 'georgia' => __( 'Georgia', 'dffl' ) ),
		'fonts'   => array( 'inter' => 'Inter, system-ui, sans-serif', 'system' => 'system-ui, sans-serif', 'georgia' => 'Georgia, "Times New Roman", serif' ),
	) );
	$add( 'reading_size', 'number', 19, __( 'Article text size (px)', 'dffl' ), __( 'Scales with the reader’s browser font preference.', 'dffl' ), array( 'min' => 16, 'max' => 24, 'unit' => 'rem' ) );
	$add( 'measure', 'number', 65, __( 'Article line length (ch)', 'dffl' ), __( 'One ch is the width of a zero in the current font.', 'dffl' ), array( 'min' => 48, 'max' => 80, 'unit' => 'ch' ) );
	$add( 'container', 'number', 1280, __( 'Page width (px)', 'dffl' ), '', array( 'min' => 1040, 'max' => 1600, 'unit' => 'px' ) );
	$add( 'radius', 'number', 4, __( 'Corner radius (px)', 'dffl' ), '', array( 'min' => 0, 'max' => 24, 'unit' => 'px' ) );

	$section = 'motion';
	$add( 'motion', 'select', 'full', __( 'Animation level', 'dffl' ), __( 'The reader’s reduced motion preference takes priority.', 'dffl' ), array(
		'choices' => array( 'full' => __( 'Full', 'dffl' ), 'gentle' => __( 'Gentle', 'dffl' ), 'off' => __( 'Off', 'dffl' ) ),
	) );
	$add( 'show_steve', 'checkbox', true, __( 'Steve the squirrelfish on every page', 'dffl' ), __( 'Visitors can send him away and call him back.', 'dffl' ) );
	$add( 'show_reef', 'checkbox', true, __( 'Living reef above the footer', 'dffl' ) );

	$add( 'story_swim', 'checkbox', true, __( 'Reef scenes in the Roatán story and the lights guide', 'dffl' ) );

	$section = 'footer';
	$add( 'footer_line', 'text', __( 'Dive Far. Find Life.', 'dffl' ), __( 'Footer tagline', 'dffl' ) );
	$add( 'footer_credit', 'text', '', __( 'Credit line', 'dffl' ), __( 'Leave blank to display the site title.', 'dffl' ) );
	$add( 'show_back_top', 'checkbox', true, __( 'Show the back to top link', 'dffl' ) );

	return $fields;
}

/** Normalize values from the Customizer, manual theme mods and imports alike. */
function dffl_clean_setting( $value, $field ) {
	if ( ! is_scalar( $value ) ) {
		return $field['default'];
	}

	switch ( $field['type'] ) {
		case 'checkbox':
			return filter_var( $value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE ) ?? $field['default'];
		case 'number':
			return is_numeric( $value ) ? max( $field['min'], min( $field['max'], (int) $value ) ) : $field['default'];
		case 'select':
			if ( ! isset( $field['choices'][ (string) $value ] ) ) {
				return $field['default'];
			}
			return is_int( $field['default'] ) ? (int) $value : (string) $value;
		case 'image':
		case 'post':
		case 'category':
			return preg_match( '/^[0-9]+$/D', (string) $value ) ? (int) $value : 0;
		case 'color':
			return sanitize_hex_color( (string) $value ) ?: $field['default'];
		case 'url':
			$url = trim( (string) $value );
			if ( ( ! empty( $field['folder'] ) && false !== strpbrk( $url, '?#' ) ) || false !== strpos( $url, '\\' ) ) {
				return '';
			}
			if ( preg_match( '~^/(?!/)|^[#?]~', $url ) || ( preg_match( '~^https?://~i', $url ) && wp_parse_url( $url, PHP_URL_HOST ) ) ) {
				return esc_url_raw( $url, array( 'https', 'http' ) );
			}
			return '';
		default:
			return sanitize_text_field( (string) $value );
	}
}

/** Read a typed setting by its short name, e.g. dffl_setting( 'hero_style' ). */
function dffl_setting( $key ) {
	$fields = dffl_settings_schema();
	if ( ! isset( $fields[ $key ] ) ) {
		return null;
	}

	$field = $fields[ $key ];
	return dffl_clean_setting( get_theme_mod( 'dffl_' . $key, $field['default'] ), $field );
}

/** Build a safe presentation map shared by PHP and the live preview. */
function dffl_style_settings() {
	$rules = array();
	foreach ( dffl_settings_schema() as $key => $field ) {
		if ( 'color' !== $field['type'] && ! isset( $field['unit'] ) && ! isset( $field['fonts'] ) ) {
			continue;
		}
		$rule         = array_intersect_key( $field, array_flip( array( 'default', 'unit', 'min', 'max', 'fonts' ) ) );
		$rule['name'] = '--dffl-' . str_replace( '_', '-', preg_replace( '/_font$/', '', $key ) );
		$rules[ $key ] = $rule;
	}
	return $rules;
}

/** A child theme supplying theme.json has full control of its own presets. */
function dffl_inherits_block_presets() {
	return ! is_child_theme() || ! is_readable( get_stylesheet_directory() . '/theme.json' );
}

/** Update only existing theme presets, leaving custom and plugin origins intact. */
function dffl_customize_block_settings( $data ) {
	if ( ! did_action( 'after_setup_theme' ) || ! dffl_inherits_block_presets() ) {
		return $data;
	}

	$fields   = dffl_settings_schema();
	$settings = $data->get_data()['settings'] ?? array();
	$updates  = array();
	$palette  = $settings['color']['palette']['theme'] ?? array();
	foreach ( $palette as $i => $swatch ) {
		$key = str_replace( '-', '_', $swatch['slug'] ?? '' );
		if ( ! isset( $fields[ $key ] ) || 'color' !== $fields[ $key ]['type'] ) {
			continue;
		}
		$base = $fields[ $key ]['default'];
		$hex  = dffl_setting( $key );
		if ( 0 === strcasecmp( $swatch['color'] ?? '', $base ) && 0 !== strcasecmp( $hex, $base ) ) {
			$palette[ $i ]['color'] = $hex;
		}
	}
	if ( $palette && $palette !== $settings['color']['palette']['theme'] ) {
		$updates['color']['palette'] = $palette;
	}

	$families = $settings['typography']['fontFamilies']['theme'] ?? array();
	foreach ( $families as $i => $family ) {
		$key   = ( $family['slug'] ?? '' ) . '_font';
		$field = $fields[ $key ] ?? null;
		if ( ! isset( $field['fonts'] ) ) {
			continue;
		}
		$base  = $field['fonts'][ $field['default'] ];
		$value = dffl_setting( $key );
		if ( str_replace( "'", '"', $family['fontFamily'] ?? '' ) === $base && $value !== $field['default'] ) {
			$families[ $i ]['name']       = $field['choices'][ $value ];
			$families[ $i ]['fontFamily'] = $field['fonts'][ $value ];
		}
	}
	if ( $families && $families !== $settings['typography']['fontFamilies']['theme'] ) {
		$updates['typography']['fontFamilies'] = $families;
	}
	foreach ( array( 'measure' => 'contentSize', 'container' => 'wideSize' ) as $key => $size ) {
		$value = dffl_setting( $key );
		$base  = 'container' === $key ? '80rem' : '65ch';
		if ( $base === ( $settings['layout'][ $size ] ?? '' ) && $value !== $fields[ $key ]['default'] ) {
			$updates['layout'][ $size ] = $value . $fields[ $key ]['unit'];
		}
	}
	return $updates ? $data->update_with( array( 'version' => 3, 'settings' => $updates ) ) : $data;
}
add_filter( 'wp_theme_json_data_theme', 'dffl_customize_block_settings', 5 );

/** All output values are hex colors, clamped numbers or literal font stacks. */
function dffl_style_variables() {
	$css = '';
	foreach ( dffl_style_settings() as $key => $rule ) {
		$value = dffl_setting( $key );
		if ( isset( $rule['fonts'] ) ) {
			$value = $rule['fonts'][ $value ];
		} elseif ( isset( $rule['unit'] ) ) {
			$value = ( 'rem' === $rule['unit'] ? $value / 16 : $value ) . $rule['unit'];
		}
		$css .= $rule['name'] . ':' . $value . ';';
	}
	return ':root{' . $css . '}';
}

add_action( 'wp_enqueue_scripts', static function () {
	wp_add_inline_style( 'dffl-site', dffl_style_variables() );
}, 25 );

add_action( 'enqueue_block_assets', static function () {
	if ( is_admin() ) {
		wp_add_inline_style( 'dffl-editor', dffl_style_variables() );
	}
}, 25 );

/** Return actionable messages in the controls pane before saving an invalid value. */
function dffl_customize_validate( $validity, $value, $setting ) {
	$key   = substr( $setting->id, 5 );
	$field = dffl_settings_schema()[ $key ];
	if ( ! is_scalar( $value ) ) {
		$validity->add( 'invalid_value', __( 'Choose a single value.', 'dffl' ) );
		return $validity;
	}

	switch ( $field['type'] ) {
		case 'number':
			if ( ! preg_match( '/^[0-9]+$/D', (string) $value ) || $value < $field['min'] || $value > $field['max'] ) {
				/* translators: 1: minimum value, 2: maximum value. */
				$validity->add( 'out_of_bounds', sprintf( __( 'Enter a whole number from %1$d to %2$d.', 'dffl' ), $field['min'], $field['max'] ) );
			}
			break;
		case 'select':
			if ( ! isset( $field['choices'][ (string) $value ] ) ) {
				$validity->add( 'invalid_choice', __( 'Choose an option from the menu.', 'dffl' ) );
			}
			break;
		case 'url':
			if ( '' !== trim( $value ) && ! dffl_clean_setting( $value, $field ) ) {
				$validity->add( 'invalid_url', __( 'Enter a site path or a full HTTP or HTTPS address.', 'dffl' ) );
			}
			break;
		case 'image':
		case 'category':
		case 'post':
			if ( empty( $value ) ) {
				break;
			}
			$id = (int) $value;
			if ( ! preg_match( '/^[0-9]+$/D', (string) $value )
				|| ( 'image' === $field['type'] && ! wp_attachment_is_image( $id ) )
				|| ( 'category' === $field['type'] && ! term_exists( $id, 'category' ) )
				|| ( 'post' === $field['type'] && ( 'post' !== get_post_type( $id ) || 'publish' !== get_post_status( $id ) || '' !== get_post_field( 'post_password', $id, 'raw' ) ) )
			) {
				$validity->add( 'invalid_object', __( 'Choose an available item or clear the selection.', 'dffl' ) );
			}
			break;
		case 'color':
			if ( '' !== $value && ! sanitize_hex_color( $value ) ) {
				$validity->add( 'invalid_color', __( 'Enter a hex color such as #071F30.', 'dffl' ) );
			}
			break;
	}
	return $validity;
}

/** Populate the two menus only in the controls pane. */
function dffl_customize_choices( $type ) {
	$choices = array();
	if ( ! is_admin() || wp_doing_ajax() ) {
		return $choices;
	}
	if ( 'category' === $type ) {
		$choices[0] = __( 'All categories', 'dffl' );
		foreach ( get_categories( array( 'hide_empty' => false ) ) as $category ) {
			$choices[ $category->term_id ] = $category->name;
		}
	} else {
		$choices[0] = __( 'Automatic', 'dffl' );
		$articles   = get_posts( array(
			'numberposts'            => -1,
			'post_status'            => 'publish',
			'has_password'           => false,
			'suppress_filters'       => false,
			'update_post_term_cache' => false,
			'update_post_meta_cache' => false,
		) );
		foreach ( $articles as $article ) {
			$choices[ $article->ID ] = wp_strip_all_tags( $article->post_title ) . ' (#' . $article->ID . ')';
		}
	}
	return $choices;
}

function dffl_customize_register( $manager ) {
	$manager->add_panel( 'dffl_tides', array(
		'priority'    => 35,
		'title'       => __( 'DFFL Tides', 'dffl' ),
		'description' => __( 'Preview your journal at different screen sizes. Publish to apply changes or save a draft to share a preview.', 'dffl' ),
	) );

	$sections = array(
		'header'   => array( __( 'Header & navigation', 'dffl' ), __( 'Use Site Identity to upload a logo or change the site title. Assign your links in Menus.', 'dffl' ) ),
		'cover'    => array( __( 'Magazine cover', 'dffl' ), __( 'Visit the first page of your journal in the preview to see the cover and featured story.', 'dffl' ) ),
		'journal'  => array( __( 'Stories & archives', 'dffl' ), __( 'A single category selection takes priority over the legacy news filter.', 'dffl' ) ),
		'dives'    => array( __( 'Dive log & trips', 'dffl' ), __( 'Connect the journal to the Amy + Josh dive log. These settings leave the separate log untouched.', 'dffl' ) ),
		'articles' => array( __( 'Article pages', 'dffl' ), __( 'Open a story in the preview to see the reading tools and article details.', 'dffl' ) ),
		'colors'   => array( __( 'Color palette', 'dffl' ), __( 'Preview both light and dark modes. The badge and illustrations retain their original inks.', 'dffl' ) ),
		'layout'   => array( __( 'Typography & spacing', 'dffl' ), __( 'Headlines, body text and layout update as you edit. Check an article to preview the reading width and size.', 'dffl' ) ),
		'motion'   => array( __( 'Motion', 'dffl' ), __( 'Choose how much movement appears on the journal.', 'dffl' ) ),
		'footer'   => array( __( 'Footer', 'dffl' ), __( 'Use Widgets for blocks and forms, and Menus for the footer navigation.', 'dffl' ) ),
	);
	$priority = 0;
	foreach ( $sections as $key => $section ) {
		$manager->add_section( 'dffl_' . $key, array(
			'panel'       => 'dffl_tides',
			'priority'    => ++$priority,
			'title'       => $section[0],
			'description' => $section[1],
		) );
	}

	$styles = dffl_style_settings();
	foreach ( dffl_settings_schema() as $key => $field ) {
		$id = 'dffl_' . $key;
		$manager->add_setting( $id, array(
			'default'           => $field['default'],
			'transport'         => isset( $styles[ $key ] ) ? 'postMessage' : 'refresh',
			'validate_callback' => 'dffl_customize_validate',
			'sanitize_callback' => static function ( $value ) use ( $field ) {
				return dffl_clean_setting( $value, $field );
			},
		) );
		$args            = array_intersect_key( $field, array_flip( array( 'type', 'description', 'label', 'choices' ) ) );
		$args['section'] = 'dffl_' . $field['section'];
		switch ( $field['type'] ) {
			case 'color':
				$manager->add_control( new WP_Customize_Color_Control( $manager, $id, $args ) );
				continue 2;
			case 'image':
				unset( $args['type'] );
				$args['mime_type'] = 'image';
				$manager->add_control( new WP_Customize_Media_Control( $manager, $id, $args ) );
				continue 2;
			case 'category':
			case 'post':
				$args['type']    = 'select';
				$args['choices'] = dffl_customize_choices( $field['type'] );
				break;
			case 'number':
				$args['input_attrs'] = array( 'min' => $field['min'], 'max' => $field['max'], 'step' => 1 );
				break;
			case 'url':
				// Native URL input rejects site-relative addresses.
				$args['type']        = 'text';
				$args['input_attrs'] = array( 'inputmode' => 'url', 'spellcheck' => 'false' );
				break;
		}
		$manager->add_control( $id, $args );
	}
}
add_action( 'customize_register', 'dffl_customize_register' );

/** Preview bridge. Never enqueue the controls or their dependencies for readers. */
function dffl_customize_preview() {
	$rules = dffl_style_settings();
	if ( dffl_inherits_block_presets() ) {
		foreach ( $rules as $key => $rule ) {
			if ( isset( $rule['fonts'] ) ) {
				$rules[ $key ]['preset'] = '--wp--preset--font-family--' . substr( $rule['name'], 7 );
			} elseif ( ! isset( $rule['unit'] ) ) {
				$rules[ $key ]['preset'] = '--wp--preset--color--' . substr( $rule['name'], 7 );
			}
		}
		$rules['measure']['preset']   = '--wp--style--global--content-size';
		$rules['container']['preset'] = '--wp--style--global--wide-size';
	}
	wp_enqueue_script( 'dffl-preview', get_theme_file_uri( 'assets/js/customizer-preview.js' ), array( 'customize-preview' ), DFFL_VERSION, true );
	wp_add_inline_script( 'dffl-preview', 'window.dfflPreviewRules=' . wp_json_encode( $rules, JSON_HEX_TAG ) . ';', 'before' );
}
add_action( 'customize_preview_init', 'dffl_customize_preview' );

function dffl_customize_controls() {
	global $wp_customize;

	$control = $wp_customize->get_control( 'dffl_featured_post' );
	$stories = $control ? array_filter( array_keys( $control->choices ) ) : array();
	$defaults = array();
	foreach ( dffl_settings_schema() as $key => $field ) {
		$defaults[ 'dffl_' . $key ] = $field['default'];
	}
	$config = array(
		'defaults' => $defaults,
		'journal'  => dffl_journal_url(),
		'article'  => $stories ? get_permalink( reset( $stories ) ) : '',
		'labels'   => array(
			'find'     => __( 'Find a setting', 'dffl' ),
			'journal'  => __( 'Preview journal', 'dffl' ),
			'article'  => __( 'Preview latest article', 'dffl' ),
			'empty'    => __( 'No settings found. Try another word.', 'dffl' ),
			/* translators: %d: Number of matching controls. */
			'matches'  => __( 'Matching settings: %d', 'dffl' ),
			'restore'  => __( 'Restore section defaults', 'dffl' ),
			/* translators: %s: Customizer section title. */
			'confirm'  => __( 'Restore the defaults for “%s”? You can review the changes before publishing.', 'dffl' ),
			'contrast' => __( 'Text contrast · target 4.5∶1', 'dffl' ),
			'text'     => __( 'Body text', 'dffl' ),
			'light'    => __( 'Light mode links', 'dffl' ),
			'dark'     => __( 'Dark mode links', 'dffl' ),
			'button'   => __( 'Primary button', 'dffl' ),
			'low'      => __( 'Low', 'dffl' ),
		),
	);
	wp_enqueue_style( 'dffl-controls', get_theme_file_uri( 'assets/css/customizer-controls.css' ), array( 'customize-controls' ), DFFL_VERSION );
	wp_enqueue_script( 'dffl-controls', get_theme_file_uri( 'assets/js/customizer-controls.js' ), array( 'customize-controls' ), DFFL_VERSION, true );
	wp_add_inline_script( 'dffl-controls', 'window.dfflControls=' . wp_json_encode( $config, JSON_HEX_TAG ) . ';', 'before' );
}
add_action( 'customize_controls_enqueue_scripts', 'dffl_customize_controls' );
