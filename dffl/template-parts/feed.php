<?php
$journal = is_home() && ! dffl_is_gear_listing();
$cover   = $journal && ! is_paged();
$has_cover = $cover && 'off' !== dffl_setting( 'hero_style' );
$level = $has_cover ? 'h2' : 'h1';
?>
<main id="main" tabindex="-1">
<?php
if ( $has_cover ) {
	get_template_part( 'template-parts/cover' );
}
if ( $cover && is_active_sidebar( 'home-before' ) ) {
	echo '<div class="wrap tide-widgets">';
	dynamic_sidebar( 'home-before' );
	echo '</div>';
}
?>
<section class="wrap tide-feed" id="articles" aria-labelledby="feed-title" tabindex="-1">
	<div class="tide-row tide-feed-heading">
		<div>
			<?php if ( ! $journal ) : ?><a href="<?php echo esc_url( dffl_journal_url() . '#articles' ); ?>" class="text-link"><?php echo dffl_icon( 'arrow-left' ); ?><?php esc_html_e( 'All articles', 'dffl' ); ?></a><?php endif; ?>
			<<?php echo $level; ?> id="feed-title" class="headline"><?php
			if ( is_search() ) {
				printf( esc_html__( 'Results for “%s”', 'dffl' ), esc_html( get_search_query() ) );
			} elseif ( dffl_is_gear_listing() || is_category( 'gear' ) ) {
				esc_html_e( 'Gear', 'dffl' );
			} elseif ( is_archive() ) {
				echo wp_kses_post( get_the_archive_title() );
			} else {
				echo esc_html( dffl_setting( 'journal_title' ) ?: __( 'Latest stories', 'dffl' ) );
			}
			?></<?php echo $level; ?>>
			<?php if ( is_archive() ) { the_archive_description( '<div class="tide-description">', '</div>' ); } ?>
		</div>
		<?php
		if ( $journal && dffl_setting( 'show_filters' ) && have_posts() ) :
			$subjects = array();
			global $wp_query;
			foreach ( $wp_query->posts as $item ) {
				$subjects += dffl_topics( $item->ID );
			}
			if ( count( $subjects ) > 1 ) :
				?>
				<div class="tide-filters js-only" role="group" aria-label="<?php esc_attr_e( 'Filter articles on this page', 'dffl' ); ?>">
					<button type="button" data-topic="" aria-pressed="true"><?php esc_html_e( 'All', 'dffl' ); ?></button>
					<?php foreach ( $subjects as $slug => $label ) : ?>
						<button type="button" data-topic="<?php echo esc_attr( $slug ); ?>" aria-pressed="false"><?php echo esc_html( $label ); ?></button>
					<?php endforeach; ?>
				</div>
				<span class="screen-reader-text" aria-live="polite" data-count="<?php esc_attr_e( 'Articles shown', 'dffl' ); ?>"></span>
				<?php
			endif;
		endif;
		?>
	</div>
	<?php if ( have_posts() ) : ?>
		<div class="dffl-grid layout-<?php echo esc_attr( dffl_setting( 'archive_layout' ) ); ?> cols-<?php echo absint( dffl_setting( 'card_columns' ) ); ?>">
			<?php
			while ( have_posts() ) {
				the_post();
				get_template_part( 'template-parts/card', null, array( 'heading' => $has_cover ? 'h3' : 'h2' ) );
			}
			?>
		</div>
		<?php the_posts_pagination( array( 'prev_text' => __( '← Newer', 'dffl' ), 'next_text' => __( 'Older →', 'dffl' ) ) ); ?>
	<?php else : ?>
		<p><?php esc_html_e( 'No articles found. Try another search.', 'dffl' ); ?></p>
		<?php get_search_form(); ?>
	<?php endif; ?>
</section>
<?php
if ( $cover && is_active_sidebar( 'home-after' ) ) {
	echo '<div class="wrap tide-widgets">';
	dynamic_sidebar( 'home-after' );
	echo '</div>';
}
if ( $cover && ( dffl_setting( 'show_trips' ) || dffl_setting( 'show_dive_strip' ) ) ) {
	get_template_part( 'template-parts/trips' );
}
?>
</main>
