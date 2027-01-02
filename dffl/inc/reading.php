<?php
/**
 * Editorial fields and progressive enhancements for singular entries.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

function dffl_reading_bases() {
	return array(
		'research' => __( 'Specification research', 'dffl' ),
		'field'    => __( 'Firsthand field report', 'dffl' ),
		'mixed'    => __( 'Research and field testing', 'dffl' ),
	);
}

function dffl_reading_field( $key ) {
	$value = get_post_meta( get_the_ID(), 'dffl_' . $key, true );
	return is_string( $value ) ? trim( $value ) : '';
}

function dffl_reading_meta_box() {
	add_meta_box( 'dffl-editorial', __( 'DFFL article details', 'dffl' ), 'dffl_reading_fields', 'post' );
}
add_action( 'add_meta_boxes_post', 'dffl_reading_meta_box' );

function dffl_reading_fields() {
	wp_nonce_field( 'dffl_save_article_' . get_the_ID(), 'dffl_article_nonce' );
	?>
	<p>
		<label for="dffl-card-title"><?php esc_html_e( 'Short headline · Shown on article cards only', 'dffl' ); ?></label>
		<input class="widefat" id="dffl-card-title" name="dffl_card_title" value="<?php echo esc_attr( dffl_reading_field( 'card_title' ) ); ?>">
	</p>
	<p>
		<label for="dffl-deck"><?php esc_html_e( 'Deck · A short introduction below the title', 'dffl' ); ?></label>
		<textarea class="widefat" rows="2" id="dffl-deck" name="dffl_deck"><?php echo esc_textarea( dffl_reading_field( 'deck' ) ); ?></textarea>
	</p>
	<p>
		<label for="dffl-summary"><?php esc_html_e( 'Quick answer · Include any important exceptions', 'dffl' ); ?></label>
		<textarea class="widefat" rows="3" id="dffl-summary" name="dffl_summary"><?php echo esc_textarea( dffl_reading_field( 'summary' ) ); ?></textarea>
	</p>
	<p>
		<label for="dffl-basis"><?php esc_html_e( 'How was this article researched?', 'dffl' ); ?></label>
		<select id="dffl-basis" name="dffl_basis">
			<option value=""><?php esc_html_e( 'Leave unlabeled', 'dffl' ); ?></option>
			<?php foreach ( dffl_reading_bases() as $basis => $label ) : ?>
				<option value="<?php echo esc_attr( $basis ); ?>" <?php selected( dffl_reading_field( 'basis' ), $basis ); ?>><?php echo esc_html( $label ); ?></option>
			<?php endforeach; ?>
		</select>
	</p>
	<?php
}

function dffl_reading_save_fields( $post_id ) {
	if ( ! isset( $_POST['dffl_article_nonce'] ) || ! is_string( $_POST['dffl_article_nonce'] )
		|| ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['dffl_article_nonce'] ) ), 'dffl_save_article_' . $post_id )
		|| ! current_user_can( 'edit_post', $post_id ) || wp_is_post_autosave( $post_id ) || wp_is_post_revision( $post_id ) ) {
		return;
	}

	foreach ( array( 'dffl_card_title', 'dffl_deck', 'dffl_summary', 'dffl_basis' ) as $key ) {
		if ( ! isset( $_POST[ $key ] ) || ! is_string( $_POST[ $key ] ) || ! current_user_can( 'edit_post_meta', $post_id, $key ) ) {
			continue;
		}
		$value = 'dffl_card_title' === $key ? sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) : sanitize_textarea_field( wp_unslash( $_POST[ $key ] ) );
		if ( '' === $value ) {
			delete_post_meta( $post_id, $key );
		} elseif ( 'dffl_basis' !== $key || isset( dffl_reading_bases()[ $value ] ) ) {
			update_post_meta( $post_id, $key, wp_slash( $value ) );
		}
	}
}
add_action( 'save_post_post', 'dffl_reading_save_fields' );

/** Use a responsive original on image attachment pages. Keep core audio and video players. */
function dffl_reading_attachment( $html ) {
	if ( ! is_attachment() || ! in_the_loop() || ! is_main_query() ) {
		return $html;
	}
	if ( post_password_required() ) {
		return '';
	}
	if ( ! wp_attachment_is_image() || 0 !== strpos( $html, '<p class="attachment">' ) ) {
		return $html;
	}
	$id      = get_the_ID();
	$image   = wp_get_attachment_image( $id, 'full', false, array( 'sizes' => '(min-width: 1423px) 1280px, 90vw' ) );
	$caption = wp_get_attachment_caption( $id );
	if ( ! $image ) {
		return $html;
	}
	$label = get_post_meta( $id, '_wp_attachment_image_alt', true ) ? '' : ' aria-label="' . esc_attr__( 'Open full-size image', 'dffl' ) . '"';
	return '<figure class="attachment alignwide"><a href="' . esc_url( wp_get_attachment_url( $id ) ) . '"' . $label . '>' . $image . '</a>' .
		( $caption ? '<figcaption>' . wp_kses_post( $caption ) . '</figcaption>' : '' ) . '</figure>';
}
add_filter( 'prepend_attachment', 'dffl_reading_attachment', 5 );

/**
 * Correct only known article tables with their original shape and headings.
 * Neither stored content nor unrelated tables are changed.
 */
function dffl_reading_comparison( $figure, &$records ) {
	$masters = false !== strpos( $figure, '<tbody><tr><th>Model</th><th>Max Lumens (Wide)</th>' );
	$head    = $masters ? 'th' : 'td';
	$pattern = '~^(<figure\b[^>]*>\s*<table\b[^>]*>)\s*' .
		( $masters ? '<tbody>\s*(<tr>.*?</tr>)' : '<thead>\s*(<tr>.*?</tr>)\s*</thead>\s*<tbody>' ) .
		'(.*?)</tbody>\s*</table>\s*</figure>$~s';
	if ( ! preg_match( $pattern, $figure, $parts ) ) {
		return $figure;
	}

	$columns = substr_count( $parts[2], '<' . $head . '>' );
	$models  = substr_count( $parts[3], '<tr><td>' );
	$key     = $columns . 'x' . $models;
	if ( ! isset( $records[ $key ] ) || false === strpos( $parts[2], $records[ $key ][0] )
		|| $models * $columns !== substr_count( $parts[3], '<td>' ) ) {
		return $figure;
	}

	$caption = $records[ $key ][1];
	unset( $records[ $key ] );
	$headers = str_replace( array( '<' . $head . '>', '</' . $head . '>' ), array( '<th scope="col">', '</th>' ), $parts[2] );
	$rows    = preg_replace( '~<tr><td>(.*?)</td>~s', '<tr><th scope="row">$1</th>', $parts[3] );
	$wrapper = new WP_HTML_Tag_Processor( $parts[1] );
	$wrapper->next_tag( 'figure' );
	$wrapper->add_class( 'table-scroll' );
	$wrapper->add_class( 'dffl-comparison' );
	$wrapper->set_attribute( 'tabindex', '0' );
	$wrapper->set_attribute( 'role', 'region' );
	$wrapper->set_attribute( 'aria-label', $caption . '. ' . __( 'Scroll sideways for more columns.', 'dffl' ) );
	if ( ! $wrapper->get_attribute( 'id' ) ) {
		$wrapper->set_attribute( 'id', 'dffl-compare-' . $key );
	}
	$id = $wrapper->get_attribute( 'id' );
	$controls = '<div class="dffl-table-tools" hidden><span>' . esc_html( $caption ) . '</span>' .
		'<button type="button" class="icon-button" aria-controls="' . esc_attr( $id ) . '" aria-label="' . esc_attr__( 'Previous column', 'dffl' ) . '">' . dffl_icon( 'arrow-left' ) . '</button>' .
		'<button type="button" class="icon-button" aria-controls="' . esc_attr( $id ) . '" aria-label="' . esc_attr__( 'Next column', 'dffl' ) . '">' . dffl_icon( 'arrow-right' ) . '</button></div>';
	return $controls . $wrapper->get_updated_html() . '<caption class="screen-reader-text">' . esc_html( $caption ) .
		'</caption><thead>' . $headers . '</thead><tbody>' . $rows . '</tbody></table></figure>';
}

function dffl_reading_legacy( $html ) {
	$slug = get_post_field( 'post_name', get_the_ID(), 'raw' );
	switch ( $slug ) {
		case 'masters-of-the-deep':
			$tables = array(
				'7x6' => array( '<th>Model</th><th>Max Lumens (Wide)</th>', __( 'Dive lights · Wide and spot modes', 'dffl' ) ),
			);
			break;
		case 'the-divers-guide-to-high-lumen-illumination-a-comprehensive-analysis-of-premium-handheld-dive-lights':
			$tables = array(
				'11x7' => array( '<td>Model Name</td><td>Max Lumens (Peak)</td>', __( 'Handheld dive light specifications', 'dffl' ) ),
			);
			break;
		case 'the-ultimate-guide-to-high-end-dry-suits-for-recreational-divers-prioritizing-warmth-and-comfort-for-couples':
			$tables = array(
				'12x13' => array( '<td>Brand/Model</td><td>Material</td>', __( 'Trilaminate dry suits', 'dffl' ) ),
				'12x4'  => array( '<td>Brand/Model</td><td>Material</td>', __( 'Neoprene and hybrid dry suits', 'dffl' ) ),
				'5x5'   => array( '<td>Water Temperature Range</td>', __( 'Undergarments by water temperature', 'dffl' ) ),
			);
			break;
		case 'a-comprehensive-review-of-advanced-thermal-technologies-evaluating-cold-weather-base-layers-and-drysuit-undergarments-as-alternatives-to-bares-omnired':
			$tables = array(
				'7x8' => array( '<td>Product Name</td><td>Brand</td>', __( 'Thermal layers and undergarments', 'dffl' ) ),
			);
			break;
		default:
			return $html;
	}

	// Promote only the known set of five peer headings. Keep any existing anchors.
	if ( 'masters-of-the-deep' === $slug && ! preg_match( '~<h2\b~i', $html )
		&& 5 === preg_match_all( '~<h3\b([^>]*)>([^<]*)</h3>~i', $html, $matches )
		&& array( 'Introduction', 'Lumen Power Ranking', 'Detailed Spec Showdown', 'Performance vs. Endurance', 'Curated Top Picks' ) === $matches[2] ) {
		$html = preg_replace( '~<h3\b([^>]*)>([^<]*)</h3>~i', '<h2$1>$2</h2>', $html );
	}
	return preg_replace_callback(
		'~<figure\b[^>]*class="wp-block-table[^"]*"[^>]*>\s*<table\b[^>]*>.*?</figure>~s',
		static function ( $match ) use ( &$tables ) {
			return dffl_reading_comparison( $match[0], $tables );
		},
		$html
	) ?? $html;
}

/**
 * Build working fragment links from the final rendered HTML, including
 * classic posts. A second pass avoids collisions with author-defined IDs.
 */
function dffl_reading_outline( &$html ) {
	$scan     = new WP_HTML_Tag_Processor( $html );
	$ids      = array();
	$headings = array();
	$inside   = false;
	while ( $scan->next_token() ) {
		if ( $inside && '#text' === $scan->get_token_type() ) {
			$headings[ count( $headings ) - 1 ]['text'] .= $scan->get_modifiable_text();
		} elseif ( $inside && 'BR' === $scan->get_tag() ) {
			$headings[ count( $headings ) - 1 ]['text'] .= ' ';
		}
		if ( ! $scan->get_tag() ) {
			continue;
		}
		$id = $scan->get_attribute( 'id' );
		if ( is_string( $id ) && '' !== $id ) {
			$ids[ $id ] = true;
		}
		if ( 'H2' === $scan->get_tag() ) {
			$inside = ! $scan->is_tag_closer();
			if ( $inside ) {
				$headings[] = array(
					'id'   => is_string( $id ) ? $id : '',
					'text' => $scan->has_class( 'screen-reader-text' ) ? null : '',
				);
				$inside     = null !== end( $headings )['text'];
			}
		}
	}
	if ( count( $headings ) < 2 ) {
		return array();
	}

	$links = array();
	$tags  = new WP_HTML_Tag_Processor( $html );
	foreach ( $headings as $heading ) {
		if ( ! $tags->next_tag( 'h2' ) || '' === trim( (string) $heading['text'] ) ) {
			continue;
		}
		$id = $heading['id'];
		if ( '' === $id ) {
			$base = 'dffl-' . urldecode( sanitize_title( $heading['text'], 'section' ) );
			$id   = $base;
			for ( $i = 2; isset( $ids[ $id ] ); $i++ ) {
				$id = $base . '-' . $i;
			}
			$ids[ $id ] = true;
			$tags->set_attribute( 'id', $id );
		}
		$links[ $id ] = trim( $heading['text'] );
	}
	$html = $tags->get_updated_html();
	return count( $links ) >= 2 ? $links : array();
}

function dffl_reading_rail( $links ) {
	?>
	<div class="dffl-rail">
		<details class="dffl-contents">
			<summary aria-controls="dffl-sections">
				<?php echo dffl_icon( 'list' ); ?>
				<?php esc_html_e( 'In this article', 'dffl' ); ?>
				<?php echo dffl_icon( 'chevron-down' ); ?>
			</summary>
			<nav id="dffl-sections" aria-label="<?php esc_attr_e( 'In this article', 'dffl' ); ?>">
				<ol>
					<?php foreach ( $links as $id => $label ) : ?>
						<li><a href="#<?php echo esc_attr( rawurlencode( $id ) ); ?>"><?php echo esc_html( $label ); ?></a></li>
					<?php endforeach; ?>
				</ol>
				<a class="dffl-surface-link" href="#main"><?php echo dffl_icon( 'waves' ); ?> <?php esc_html_e( 'Back to the surface', 'dffl' ); ?></a>
			</nav>
		</details>
	</div>
	<?php
}

function dffl_reading_tools( $comparison ) {
	?>
	<div class="dffl-reading-tools">
		<?php if ( $comparison ) : ?>
			<a class="dffl-compare-link" href="#<?php echo esc_attr( $comparison ); ?>"><?php echo dffl_icon( 'grid' ); ?> <?php esc_html_e( 'Jump to comparison', 'dffl' ); ?></a>
		<?php endif; ?>
		<?php if ( dffl_setting( 'show_share' ) ) : ?>
			<div class="dffl-share" hidden data-link="<?php the_permalink(); ?>">
				<button type="button" data-copy data-done="<?php esc_attr_e( 'Copied', 'dffl' ); ?>">
					<?php echo dffl_icon( 'copy' ); ?><span aria-live="polite"><?php esc_html_e( 'Copy link', 'dffl' ); ?></span>
				</button>
				<button type="button" data-share hidden><?php echo dffl_icon( 'share' ); ?><?php esc_html_e( 'Share', 'dffl' ); ?></button>
				<input readonly type="url" aria-label="<?php esc_attr_e( 'Article link', 'dffl' ); ?>" value="<?php the_permalink(); ?>" hidden>
			</div>
		<?php endif; ?>
	</div>
	<?php
}

function dffl_reading_header( $editorial, $comparison = false, $deck = '' ) {
	$show_art = ! post_password_required() && ! is_attachment() && dffl_setting( 'show_hero_image' );
	$featured = $show_art && has_post_thumbnail();
	$poster   = $show_art && $editorial && ! $featured ? dffl_art_url( get_the_ID() ) : '';
	if ( $show_art && ! $featured && is_privacy_policy() ) {
		$poster = get_theme_file_uri( 'assets/images/privacy.svg' );
	}
	$basis    = $editorial ? dffl_reading_field( 'basis' ) : '';
	$topics   = $editorial ? dffl_topics( get_the_ID() ) : array();
	$lab      = $editorial && 'lights' === dffl_swim();
	$title    = get_the_title();
	// The four original guides have headlines too long for a poster, so the poster carries their short title.
	if ( $editorial && strlen( wp_strip_all_tags( $title ) ) > 68 ) {
		$title = esc_html( dffl_card_text( get_post(), 'title' ) );
	}
	$classes  = $featured || $poster ? ' has-art' : '';
	$classes .= strlen( wp_strip_all_tags( $title ) ) > 68 ? ' long-title' : '';
	?>
	<header class="dffl-opener<?php echo esc_attr( $classes ); ?>">
		<?php if ( $lab ) : ?>
			<?php get_template_part( 'template-parts/swim-lights' ); ?>
		<?php else : ?>
		<div class="poster">
			<?php if ( $featured || $poster ) : ?>
			<figure class="dffl-story-art">
				<?php
				if ( $featured ) {
					the_post_thumbnail( 'full', array( 'fetchpriority' => 'high', 'loading' => 'eager', 'sizes' => dffl_sizes( '100vw', '62vw' ) ) );
					if ( get_the_post_thumbnail_caption() ) {
						echo '<figcaption>';
						the_post_thumbnail_caption();
						echo '</figcaption>';
					}
				} else {
					?>
					<img src="<?php echo esc_url( $poster ); ?>" alt="" width="1440" height="960" fetchpriority="high">
					<?php
				}
				?>
			</figure>
			<?php else : ?>
			<div class="rays" aria-hidden="true"></div><i class="sun" aria-hidden="true"></i>
			<?php endif; ?>
			<h1 class="entry-title slab"><span><?php echo $title ? wp_kses_post( $title ) : esc_html__( 'Untitled', 'dffl' ); ?></span></h1>
		</div>
		<?php endif; ?>
		<div class="opener-facts cut"><div class="wrap">
			<?php if ( $editorial ) : ?>
				<div class="eyebrow">
					<?php
					$categories = array();
					if ( ! $topics ) {
						$topics = wp_list_pluck( get_the_category(), 'name', 'slug' );
					}
					foreach ( $topics as $slug => $name ) {
						$category = get_category_by_slug( $slug );
						$url = 'gear' === $slug ? dffl_gear_url() : ( $category ? get_category_link( $category ) : '' );
						$categories[] = $url ? '<a href="' . esc_url( $url ) . '">' . esc_html( $name ) . '</a>' : esc_html( $name );
					}
					echo $categories ? wp_kses_post( implode( ' / ', $categories ) ) : esc_html( implode( ' / ', $topics ) );
					?>
				</div>
			<?php endif; ?>
			<?php if ( $deck ) : ?>
				<p class="dffl-deck"><?php echo esc_html( $deck ); ?></p>
			<?php endif; ?>
			<?php if ( $editorial ) : ?>
				<div class="dffl-byline">
					<?php if ( isset( dffl_reading_bases()[ $basis ] ) ) : ?>
						<span class="dffl-basis"><?php echo esc_html( dffl_reading_bases()[ $basis ] ); ?></span>
					<?php endif; ?>
					<?php if ( dffl_setting( 'show_byline' ) ) : ?>
						<span><?php esc_html_e( 'By', 'dffl' ); ?> <?php the_author_posts_link(); ?></span>
					<?php endif; ?>
					<?php if ( dffl_setting( 'show_date' ) ) : ?>
						<time datetime="<?php echo esc_attr( get_the_date( DATE_W3C ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
					<?php endif; ?>
					<?php if ( dffl_setting( 'show_reading_time' ) ) : ?>
						<span><?php echo dffl_icon( 'clock' ); ?> <?php echo esc_html( dffl_reading_time( get_the_ID() ) ); ?></span>
					<?php endif; ?>
				</div>
				<?php dffl_reading_tools( $comparison ); ?>
			<?php endif; ?>
		</div></div>
	</header>
	<?php
}
function dffl_reading_related() {
	$categories = array_keys( dffl_topics( get_the_ID() ) );
	if ( ! $categories ) {
		return;
	}
	$args = array(
		'category_name'       => implode( ',', $categories ),
		'posts_per_page'      => 3,
		'post__not_in'        => array( get_the_ID() ),
		'post_status'         => 'publish',
		'has_password'        => false,
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
	);
	if ( array( 'gear' ) === $categories && ! has_category( 'gear' ) ) {
		unset( $args['category_name'], $args['post__not_in'] );
		$args['post__in'] = array_values( array_diff( dffl_gear_ids(), array( get_the_ID() ) ) ) ?: array( 0 );
	}
	$related = new WP_Query( $args );
	if ( $related->have_posts() ) :
		?>
		<section class="dffl-related wrap">
			<h2><?php esc_html_e( 'Keep exploring', 'dffl' ); ?></h2>
			<div class="dffl-grid">
				<?php
				while ( $related->have_posts() ) {
					$related->the_post();
					get_template_part( 'template-parts/card' );
				}
				?>
			</div>
		</section>
		<?php
		wp_reset_postdata();
	endif;
}

/** The last two words of the comment form's checkbox stay together. */
add_filter( 'comment_form_default_fields', static function ( $fields ) {
	if ( isset( $fields['cookies'] ) ) {
		$fields['cookies'] = preg_replace( '/ (\S+)<\/label>/u', "\u{00a0}$1</label>", $fields['cookies'] );
	}
	return $fields;
} );
