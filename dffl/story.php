<?php
/**
 * Template Name: Story • full width, big pictures
 * Template Post Type: post
 *
 * One post, two ways to read it. The story fills the screen; "Just read it" shows the same words and pictures as a plain post.
 * The words and pictures are in the post itself. Everything above the "Read more" block opens the story, next to the title.
 */
defined( 'ABSPATH' ) || exit;
$kind = dffl_story_kind();
get_header();
?>
<main id="main" class="dffl-reading <?php echo esc_attr( $kind ); ?>" tabindex="-1">
	<?php
	while ( have_posts() ) :
		the_post();
		if ( post_password_required() ) {
			echo '<div class="wrap dffl-prose">' . get_the_password_form() . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			continue;
		}
		// Run normal shortcodes, plugins and embeds once.
		ob_start();
		the_content();
		$parts = preg_split( '~(?:<p>)?\s*<span id="more-\d+"></span>\s*(?:</p>)?~', ob_get_clean(), 2 );
		$open  = isset( $parts[1] ) ? $parts[0] : '';
		$rest  = $parts[1] ?? $parts[0];
		$deck  = dffl_reading_field( 'deck' ) ?: ( has_excerpt() ? get_the_excerpt() : '' );
		$stage = dffl_story_stage();
		?>
		<article id="post-<?php the_ID(); ?>" <?php post_class(); ?> data-read="<?php echo esc_attr( get_post_field( 'post_name', get_the_ID(), 'raw' ) ); ?>" data-likes="<?php echo esc_attr( implode( ' ', dffl_likes( get_the_ID() ) ) ); ?>" data-name="<?php echo esc_attr( dffl_card_text( get_post(), 'title' ) ); ?>">
			<div class="s-scene">
			<div class="s-back" aria-hidden="true"><div class="s-stage"<?php echo $stage ? ' style="--first:url(' . esc_url( dffl_story_first( $stage )[0] ) . ')"' : ''; // phpcs:ignore ?>><?php if ( $stage ) : ?><canvas data-base="<?php echo esc_url( get_theme_file_uri( 'assets/images/story/' . $stage . '/' ) ); ?>"></canvas><?php endif; ?></div></div>
			<?php if ( has_post_thumbnail() && dffl_setting( 'show_hero_image' ) ) : ?>
				<figure class="s-poster"><?php echo str_replace( 'sizes="auto, ', 'sizes="', get_the_post_thumbnail( null, 'full', array( 'loading' => 'lazy', 'sizes' => DFFL_POSTER_SIZES, 'alt' => '' ) ) ); // phpcs:ignore -- The same size as the early fetch in inc/story.php. ?></figure>
			<?php endif; ?>
			<header class="s-hero" data-st="start"><div class="s-pin">
				<div class="s-say">
					<h1 class="entry-title"><?php echo wp_kses_post( preg_replace( '~[^\s<>]+-[^\s<>]+~u', '<span class="s-nb">$0</span>', get_the_title() ) ); ?></h1>
					<?php if ( $deck ) : ?>
						<p class="s-deck"><?php echo esc_html( $deck ); ?></p>
					<?php endif; ?>
					<?php if ( 'off' !== dffl_setting( 'motion' ) ) : ?>
						<button type="button" class="s-plain js-only" id="facts" aria-pressed="false" data-on="<?php 'compare' === $kind ? esc_attr_e( 'Show the big version', 'dffl' ) : esc_attr_e( 'Show the full story', 'dffl' ); ?>"><?php echo dffl_icon( 'list' ); ?><span><?php esc_html_e( 'Just read it', 'dffl' ); ?></span></button>
					<?php endif; ?>
				</div>
				<?php echo $open; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div></header>
			<div class="entry-content dffl-prose">
				<?php echo $rest; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
			<?php
			if ( $stage ) {
				get_template_part( 'template-parts/story-' . $stage );
			}
			?>
			</div>
			<footer class="s-facts"><div class="wrap">
				<div class="dffl-byline">
					<?php if ( dffl_setting( 'show_byline' ) ) : ?>
						<span><?php esc_html_e( 'By', 'dffl' ); ?> <?php the_author_posts_link(); ?></span>
					<?php endif; ?>
					<?php if ( dffl_setting( 'show_date' ) ) : ?>
						<time datetime="<?php echo esc_attr( get_the_date( DATE_W3C ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
					<?php endif; ?>
				</div>
				<?php dffl_reading_tools( '' ); ?>
				<?php
				if ( dffl_setting( 'show_tags' ) ) {
					the_tags( '<div class="dffl-tags">' . esc_html__( 'Filed under', 'dffl' ) . ' ', ' ', '</div>' );
				}
				edit_post_link( __( 'Edit article', 'dffl' ), '<div class="dffl-edit">', '</div>' );
				?>
			</div></footer>
		</article>
		<div class="after-story">
			<?php
			dffl_the_ad( 'article' );
			if ( is_active_sidebar( 'article-after' ) ) :
				?>
				<aside class="wrap dffl-article-widgets" aria-label="<?php esc_attr_e( 'After the article', 'dffl' ); ?>">
					<?php dynamic_sidebar( 'article-after' ); ?>
				</aside>
				<?php
			endif;
			if ( dffl_setting( 'show_post_nav' ) ) {
				echo '<div class="wrap">';
				the_post_navigation(
					array(
						'prev_text' => '<span>' . dffl_icon( 'arrow-left' ) . esc_html__( 'Previous article', 'dffl' ) . '</span>%title',
						'next_text' => '<span>' . esc_html__( 'Next article', 'dffl' ) . dffl_icon( 'arrow-right' ) . '</span>%title',
						'class'     => 'dffl-adjacent',
					)
				);
				echo '</div>';
			}
			if ( dffl_setting( 'show_related' ) ) {
				dffl_reading_related();
			}
			if ( comments_open() || get_comments_number() ) {
				comments_template();
			}
			?>
		</div>
		<?php
	endwhile;
	?>
</main>
<?php get_footer(); ?>
