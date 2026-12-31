<?php
$journal = is_home() && ! dffl_is_gear_listing();
$cover   = $journal && ! is_paged();
$has_cover = $cover && 'off' !== dffl_setting( 'hero_style' );
$swim = $cover && 'home' === dffl_swim();
$level = $has_cover ? 'h2' : 'h1';
?>
<main id="main" tabindex="-1">
<?php
if ( $has_cover ) {
	get_template_part( $swim ? 'template-parts/swim' : 'template-parts/cover' );
}
if ( $swim ) {
	echo '<div class="tide-home-rest">';
}
if ( $cover && is_active_sidebar( 'home-before' ) ) {
	echo '<div class="wrap tide-widgets">';
	dynamic_sidebar( 'home-before' );
	echo '</div>';
}
?>
<?php if ( ! $journal ) : ?>
<header class="banner">
	<div class="rays" aria-hidden="true"></div><i class="sun" aria-hidden="true"></i>
	<div class="wrap">
		<h1 id="feed-title"><span><?php
			if ( is_search() ) {
				printf( esc_html__( 'Results for “%s”', 'dffl' ), esc_html( get_search_query() ) );
			} elseif ( dffl_is_gear_listing() || is_category( 'gear' ) ) {
				esc_html_e( 'Gear', 'dffl' );
			} elseif ( is_archive() ) {
				echo wp_kses_post( get_the_archive_title() );
			} else {
				echo esc_html( dffl_setting( 'journal_title' ) ?: __( 'Latest stories', 'dffl' ) );
			}
			?></span></h1>
		<?php
		$about = is_archive() ? get_the_archive_description() : '';
		if ( 0 === strcasecmp( trim( wp_strip_all_tags( $about ) ), single_term_title( '', false ) ?: '' ) ) {
			$about = ''; // A description that only repeats the name.
		}
		if ( ! $about && ( is_category( 'gear' ) || dffl_is_gear_listing() ) ) {
			$about = __( 'What we bought, what we looked at, and what it costs.', 'dffl' );
		} elseif ( ! $about && is_category( 'trip-stories' ) ) {
			$about = __( 'Where we went and what we found there.', 'dffl' );
		}
		if ( $about ) {
			echo '<div class="banner-say">' . wp_kses_post( wpautop( $about ) ) . '</div>';
		}
		?>
	</div>
</header>
<?php endif; ?>
<?php
$picks = $cover && dffl_setting( 'show_picks' ) && count( $GLOBALS['wp_query']->posts ) > 4;
if ( $picks ) :
	$first = dffl_feature();
	$three = array_filter( $GLOBALS['wp_query']->posts, static function ( $item ) use ( $first ) { return ! post_password_required( $item ) && ( ! $first || $item->ID !== $first->ID ); } );
	$three = array_slice( array_merge( $first ? array( $first ) : array(), array_values( $three ) ), 0, 3 );
	?>
<section class="wrap picks" id="start" aria-labelledby="picks-title">
	<h2 id="picks-title" class="headline"><?php esc_html_e( 'Start here', 'dffl' ); ?></h2>
	<p class="lead js-only" id="picks-why"><?php esc_html_e( 'Three good ones. This changes as you look around.', 'dffl' ); ?></p>
	<div class="dffl-grid" id="picks">
		<?php
		foreach ( $three as $item ) {
			$GLOBALS['post'] = $item; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
			setup_postdata( $item );
			get_template_part( 'template-parts/card', null, array( 'heading' => 'h3' ) );
		}
		wp_reset_postdata();
		?>
	</div>
</section>
<?php endif; ?>
<?php if ( $cover ) { dffl_the_ad( 'front', 'wrap is-front' ); } ?>
<section class="wrap tide-feed<?php echo $journal ? '' : ' cut'; ?>" id="articles" aria-labelledby="feed-title" tabindex="-1">
	<div class="tide-row tide-feed-heading">
		<?php if ( $journal ) : ?>
			<<?php echo $level; ?> id="feed-title" class="headline"><?php echo esc_html( dffl_setting( 'journal_title' ) ?: __( 'Latest stories', 'dffl' ) ); ?></<?php echo $level; ?>>
		<?php else : ?>
			<nav class="tide-tabs" aria-label="<?php esc_attr_e( 'Topics', 'dffl' ); ?>">
				<a href="<?php echo esc_url( dffl_journal_url() . '#articles' ); ?>"><?php esc_html_e( 'All posts', 'dffl' ); ?></a>
				<?php foreach ( dffl_tabs() as $tab ) : ?>
					<a href="<?php echo esc_url( $tab['url'] ); ?>"<?php echo $tab['here'] ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $tab['name'] ); ?> <i><?php echo absint( $tab['count'] ); ?></i></a>
				<?php endforeach; ?>
			</nav>
		<?php endif; ?>
		<?php
		if ( $journal && dffl_setting( 'show_filters' ) && have_posts() ) :
			$subjects = array();
			$counts   = array();
			global $wp_query;
			foreach ( $wp_query->posts as $item ) {
				foreach ( dffl_topics( $item->ID ) as $slug => $label ) {
					$subjects[ $slug ] = $label;
					$counts[ $slug ]   = ( $counts[ $slug ] ?? 0 ) + 1;
				}
			}
			if ( count( $subjects ) > 1 ) :
				?>
				<div class="tide-filters js-only" role="group" aria-label="<?php esc_attr_e( 'Filter articles on this page', 'dffl' ); ?>">
					<button type="button" data-topic="" aria-pressed="true"><?php esc_html_e( 'All', 'dffl' ); ?> <i><?php echo count( $wp_query->posts ); ?></i></button>
					<?php foreach ( $subjects as $slug => $label ) : ?>
						<button type="button" data-topic="<?php echo esc_attr( $slug ); ?>" aria-pressed="false"><?php echo esc_html( $label ); ?> <i><?php echo absint( $counts[ $slug ] ); ?></i></button>
					<?php endforeach; ?>
				</div>
				<span class="screen-reader-text" aria-live="polite" data-count="<?php esc_attr_e( 'Articles shown', 'dffl' ); ?>"></span>
				<?php
			endif;
		endif;
		?>
	</div>
	<?php if ( $journal && dffl_setting( 'show_search' ) && have_posts() ) : ?>
		<form class="find js-only" role="search" action="<?php echo esc_url( home_url( '/' ) ); ?>" data-dives="<?php echo dffl_setting( 'use_live_dives' ) ? esc_url( dffl_dives_url() ) : ''; ?>">
			<label for="find-post"><?php esc_html_e( 'Search', 'dffl' ); ?></label>
			<input type="search" name="s" id="find-post" autocomplete="off" placeholder="<?php esc_attr_e( 'Try turtle, wreck or warm', 'dffl' ); ?>">
		</form>
		<p class="find-count" role="status" data-none="<?php esc_attr_e( 'Nothing here yet. Press Enter to search every article.', 'dffl' ); ?>"></p>
	<?php endif; ?>
	<?php if ( have_posts() ) : ?>
		<div class="dffl-grid layout-<?php echo esc_attr( dffl_setting( 'archive_layout' ) ); ?> cols-<?php echo absint( dffl_setting( 'card_columns' ) ); ?>">
			<?php
			while ( have_posts() ) {
				the_post();
				get_template_part( 'template-parts/card', null, array( 'heading' => $has_cover ? 'h3' : 'h2' ) );
			}
			?>
		</div>
		<ul class="dive-rows" data-from="<?php esc_attr_e( 'From the dive log', 'dffl' ); ?>"></ul>
		<?php the_posts_pagination( array( 'prev_text' => __( '← Newer', 'dffl' ), 'next_text' => __( 'Older →', 'dffl' ) ) ); ?>
		<?php if ( ! $journal ) { dffl_the_ad( 'list', 'is-list' ); } ?>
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
if ( $swim ) {
	echo '</div>';
}
?>
</main>
