<?php
/**
 * Pages keep their block layout without the article navigation.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<main id="main" class="dffl-reading" tabindex="-1">
	<?php
	while ( have_posts() ) :
		the_post();
		?>
		<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
			<?php dffl_reading_header( false ); ?>
			<div class="entry-content dffl-prose">
				<?php
				the_content();
				if ( ! post_password_required() ) {
					wp_link_pages();
				}
				?>
			</div>
			<?php edit_post_link( __( 'Edit page', 'dffl' ), '<div class="wrap dffl-edit">', '</div>' ); ?>
		</article>
		<?php
		if ( comments_open() || get_comments_number() ) {
			comments_template();
		}
	endwhile;
	?>
</main>
<?php get_footer(); ?>
