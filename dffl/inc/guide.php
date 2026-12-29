<?php
/**
 * Read-only orientation and launch checks. All edits happen in WordPress.
 */
defined( 'ABSPATH' ) || exit;

add_action( 'admin_menu', static function () {
	$screen = add_theme_page( __( 'DFFL Tides', 'dffl' ), __( 'DFFL Tides', 'dffl' ), 'edit_theme_options', 'dffl-tides', 'dffl_guide' );
	if ( $screen ) {
		add_action( 'load-' . $screen, static function () {
			wp_enqueue_style( 'dffl-guide', get_theme_file_uri( 'assets/css/guide.css' ), array(), DFFL_VERSION );
		} );
	}
} );

function dffl_customizer_url( $id = '', $type = 'section' ) {
	$url = admin_url( 'customize.php' );
	$url = add_query_arg( 'url', dffl_journal_url(), $url );
	return add_query_arg( 'autofocus[' . $type . ']', $id, $url );
}

function dffl_guide() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		return;
	}
	$sections = array(
		'dffl_header' => __( 'Header & navigation', 'dffl' ),
		'dffl_cover' => __( 'Magazine cover', 'dffl' ),
		'dffl_journal' => __( 'Stories & archives', 'dffl' ),
		'dffl_dives' => __( 'Dive log & trips', 'dffl' ),
		'dffl_articles' => __( 'Article pages', 'dffl' ),
		'dffl_colors' => __( 'Color palette', 'dffl' ),
		'dffl_layout' => __( 'Typography & spacing', 'dffl' ),
		'dffl_motion' => __( 'Motion & play', 'dffl' ),
		'dffl_footer' => __( 'Footer', 'dffl' ),
	);
	?>
	<div class="wrap dffl-guide">
		<div class="guide-front">
			<img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/cover.webp' ) ); ?>" alt="">
			<div>
				<h1>DFFL Tides</h1>
				<p><?php echo esc_html( get_bloginfo( 'name' ) . ' · ' . get_bloginfo( 'description' ) ); ?></p>
				<a class="button button-primary button-hero" href="<?php echo esc_url( dffl_customizer_url( 'dffl_tides', 'panel' ) ); ?>"><?php esc_html_e( 'Customize the journal', 'dffl' ); ?></a>
			</div>
		</div>
		<div class="guide-columns">
			<section>
				<h2><?php esc_html_e( 'Open a section', 'dffl' ); ?></h2>
				<p><?php esc_html_e( 'Try a change in the preview. Use the gear beside Publish to save your work as a draft.', 'dffl' ); ?></p>
				<?php foreach ( $sections as $section => $name ) : ?>
				<a class="guide-section" href="<?php echo esc_url( dffl_customizer_url( $section ) ); ?>"><?php echo esc_html( $name ); ?><span aria-hidden="true">→</span></a>
				<?php endforeach; ?>
				<?php if ( current_user_can( 'edit_css' ) ) : ?>
				<a class="guide-section" href="<?php echo esc_url( dffl_customizer_url( 'custom_css' ) ); ?>"><?php esc_html_e( 'Additional CSS', 'dffl' ); ?><span aria-hidden="true">→</span></a>
				<?php endif; ?>
			</section>
			<section>
				<h2><?php esc_html_e( 'Before you publish', 'dffl' ); ?></h2>
				<h3><a href="<?php echo esc_url( dffl_customizer_url( 'title_tagline' ) ); ?>"><?php esc_html_e( 'Check your site identity', 'dffl' ); ?></a></h3>
				<p><?php esc_html_e( 'Review the site title, tagline, uploaded logo and browser icon. Check the organization logo and social previews separately in your SEO plugin.', 'dffl' ); ?></p>
				<h3><a href="<?php echo esc_url( dffl_journal_url() ); ?>"><?php esc_html_e( 'Preview the posts page', 'dffl' ); ?></a></h3>
				<p><?php echo 'page' === get_option( 'show_on_front' ) ? esc_html__( 'You have a static homepage. Pick a posts page under Settings → Reading to display the magazine there.', 'dffl' ) : esc_html__( 'Your homepage shows the latest posts. The interactive cover appears on the first page. Choose a story in Magazine cover to feature an older post.', 'dffl' ); ?></p>
				<h3><a href="<?php echo esc_url( admin_url( 'nav-menus.php' ) ); ?>"><?php esc_html_e( 'Review both menus', 'dffl' ); ?></a></h3>
				<p><?php esc_html_e( 'Check for links left over from the news site. The default menu links to Journal, Gear and Trip stories. File equipment posts under Gear and use tags for product types.', 'dffl' ); ?></p>
				<h3><a href="<?php echo esc_url( admin_url( 'widgets.php' ) ); ?>"><?php esc_html_e( 'Place widgets and forms', 'dffl' ); ?></a></h3>
				<p><?php esc_html_e( 'Choose before or after the journal feed, after an article or in the footer. Check Inactive Widgets for blocks from a previous theme. Test a form in both modes.', 'dffl' ); ?></p>
				<h3><a href="<?php echo esc_url( dffl_dives_url( '#dive/52' ) ); ?>"><?php esc_html_e( 'Check the dive log connection', 'dffl' ); ?></a></h3>
				<p><?php esc_html_e( 'Open dive 52 above and check the trip images. The dive app lives separately. Update its folder under Dive log & trips if it moves.', 'dffl' ); ?></p>
			</section>
		</div>
		<section class="guide-posts">
			<h2><?php esc_html_e( 'Writing the next story', 'dffl' ); ?></h2>
			<p><?php esc_html_e( 'In the post editor, add a short card headline, a deck, a quick answer and how you evaluated the gear. Use H2 headings for sections and H3 for subsections. Two or more H2 headings create a contents list. Use a Table block with a header row for comparisons.', 'dffl' ); ?></p>
			<?php if ( current_user_can( 'edit_posts' ) ) : ?><a class="button" href="<?php echo esc_url( admin_url( 'post-new.php' ) ); ?>"><?php esc_html_e( 'New article', 'dffl' ); ?></a><?php endif; ?>
		</section>
	</div>
	<?php
}
