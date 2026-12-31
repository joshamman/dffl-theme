<?php
/**
 * Articles, attachments and singular custom post types.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<?php $swim = dffl_swim(); if ( $swim ) { dffl_swim_canvas(); } ?>
<main id="main" class="dffl-reading<?php echo $swim ? ' has-swim' : ''; ?>" tabindex="-1">
	<?php
	while ( have_posts() ) :
		the_post();
		$editorial  = is_singular( 'post' ) && ! post_password_required();
		$outline    = array();
		$summary    = '';
		$comparison = '';
		$deck       = '';
		?>
		<article id="post-<?php the_ID(); ?>" <?php post_class(); ?><?php if ( $editorial ) : ?> data-read="<?php echo esc_attr( get_post_field( 'post_name', get_the_ID(), 'raw' ) ); ?>" data-likes="<?php echo esc_attr( implode( ' ', dffl_likes( get_the_ID() ) ) ); ?>" data-name="<?php echo esc_attr( dffl_card_text( get_post(), 'title' ) ); ?>"<?php endif; ?>>
			<?php
			if ( $editorial ) {
				// Run normal shortcodes, plugins and embeds once before collecting headings.
				ob_start();
				the_content();
				$rendered = dffl_reading_legacy( ob_get_clean() );
				$summary  = dffl_reading_field( 'summary' );
				$deck     = dffl_reading_field( 'deck' );
				// Masters originally stored the deck as its first paragraph.
				if ( 'masters-of-the-deep' === get_post_field( 'post_name', get_the_ID(), 'raw' ) &&
					preg_match( '~^\s*<p(?: class="wp-block-paragraph")?>(An In-Depth Guide to the Brightest Dive Lights)</p>~', $rendered, $intro ) &&
					( '' === $deck || $intro[1] === $deck ) ) {
					$deck     = $intro[1];
					$rendered = substr( $rendered, strlen( $intro[0] ) );
				}
				if ( dffl_setting( 'show_toc' ) ) {
					$outline = dffl_reading_outline( $rendered );
				}
				$table = new WP_HTML_Tag_Processor( $rendered );
				if ( $table->next_tag( array( 'class_name' => 'dffl-comparison' ) ) ) {
					$comparison = $table->get_attribute( 'id' );
				}
			}

			dffl_reading_header( $editorial, $comparison, $deck );
			if ( $editorial && dffl_setting( 'show_progress' ) ) :
				?>
				<div class="dffl-progress" role="progressbar" aria-label="<?php esc_attr_e( 'Reading progress', 'dffl' ); ?>" aria-valuenow="0" hidden>
					<span><?php echo dffl_icon( 'fish' ); ?></span>
				</div>
			<?php endif; ?>

			<div class="dffl-reading-body<?php echo $outline ? ' wrap has-rail' : ''; ?>">
				<?php
				if ( $outline ) {
					dffl_reading_rail( $outline );
				}
				?>
				<div class="dffl-reading-column">
					<?php if ( $summary ) : ?>
						<aside class="dffl-answer" aria-labelledby="dffl-answer-title">
							<h2 class="eyebrow" id="dffl-answer-title"><?php esc_html_e( 'Quick answer', 'dffl' ); ?></h2>
							<p><?php echo esc_html( $summary ); ?></p>
						</aside>
					<?php endif; ?>
					<div class="entry-content dffl-prose">
						<?php
						if ( $editorial ) {
							// Same trusted output as the_content(), with anchors and semantic table markup.
							echo $rendered; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						} else {
							the_content();
						}
						if ( ! post_password_required() ) {
							wp_link_pages();
						}
						?>
					</div>
					<?php
					if ( $editorial && dffl_setting( 'show_tags' ) ) {
						the_tags( '<div class="dffl-tags">' . esc_html__( 'Filed under', 'dffl' ) . ' ', ' ', '</div>' );
					}
					if ( $editorial && dffl_setting( 'show_author_bio' ) && get_the_author_meta( 'description' ) ) :
						?>
						<footer class="dffl-author">
							<?php echo get_avatar( get_the_author_meta( 'ID' ), 64 ); ?>
							<div>
								<strong><?php the_author_posts_link(); ?></strong>
								<p><?php echo wp_kses_post( get_the_author_meta( 'description' ) ); ?></p>
							</div>
						</footer>
					<?php endif; ?>
				</div>
			</div>
			<?php edit_post_link( __( 'Edit article', 'dffl' ), '<div class="wrap dffl-edit">', '</div>' ); ?>
		</article>
		<?php
		if ( 'roatan' === $swim ) {
			get_template_part( 'template-parts/swim-roatan' );
		}
		if ( $swim ) {
			echo '<div class="after-swim">';
		}
		?>

		<?php if ( $editorial ) { dffl_the_ad( 'article' ); } ?>
		<?php if ( $editorial && is_active_sidebar( 'article-after' ) ) : ?>
			<aside class="wrap dffl-article-widgets" aria-label="<?php esc_attr_e( 'After the article', 'dffl' ); ?>">
				<?php dynamic_sidebar( 'article-after' ); ?>
			</aside>
		<?php endif; ?>

		<?php
		if ( $editorial && dffl_setting( 'show_post_nav' ) ) {
			// WordPress keeps only one class name here, so the width comes from the wrapper.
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
		if ( $editorial && dffl_setting( 'show_related' ) ) {
			dffl_reading_related();
		}
		if ( comments_open() || get_comments_number() ) {
			comments_template();
		}
		if ( $swim ) {
			echo '</div>';
		}
	endwhile;
	?>
</main>
<?php get_footer(); ?>
