<?php get_template_part( 'template-parts/reef' ); ?>
<footer class="tide-footer">
	<div class="wrap">
		<section class="tide-shop" aria-labelledby="shop-title">
			<?php echo dffl_flag( 'is-big' ); // phpcs:ignore ?>
			<div>
				<h2 id="shop-title"><?php esc_html_e( 'Support your local dive shop.', 'dffl' ); ?></h2>
				<p><?php esc_html_e( 'This is ours. We love them. American Dive Zone is in Grand Rapids, Michigan. Say hi to Michael, Rachael and Brooklyn, the shop dog.', 'dffl' ); ?></p>
			</div>
			<a class="dive-link" href="https://americandivezone.com/?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign=local-dive-shop" target="_blank" rel="noopener"><?php esc_html_e( 'Visit American Dive Zone', 'dffl' ); echo dffl_icon( 'external-link' ); ?><span class="screen-reader-text"> <?php esc_html_e( '(opens in a new tab)', 'dffl' ); ?></span></a>
		</section>
		<div class="tide-map">
			<nav aria-labelledby="foot-read">
				<h2 id="foot-read"><?php esc_html_e( 'Read', 'dffl' ); ?></h2>
				<?php
				ob_start();
				wp_nav_menu( array( 'theme_location' => 'footer', 'container' => false, 'menu_class' => 'tide-menu', 'depth' => 1, 'fallback_cb' => 'dffl_default_menu' ) );
				$menu = ob_get_clean();
				echo $menu; // phpcs:ignore
				?>
				<?php
				$about = get_page_by_path( 'about' );
				if ( $about && 'publish' === $about->post_status && false === strpos( $menu, esc_url( get_permalink( $about ) ) ) ) :
					?>
					<ul><li><a href="<?php echo esc_url( get_permalink( $about ) ); ?>"><?php esc_html_e( 'About us', 'dffl' ); ?></a></li></ul>
				<?php endif; ?>
			</nav>
			<nav aria-labelledby="foot-dive">
				<h2 id="foot-dive"><?php esc_html_e( 'Dive with us', 'dffl' ); ?></h2>
				<ul>
					<?php
					foreach ( array( '#story/roatan' => 'Roatán', '#story/bayahibe' => 'Bayahibe', '#story/dominica' => 'Dominica', '#log' => __( 'The whole logbook', 'dffl' ) ) as $route => $label ) :
						?>
						<li><a href="<?php echo esc_url( dffl_dives_url( $route ) ); ?>"><?php echo esc_html( $label ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</nav>
			<?php $latest = get_posts( array( 'numberposts' => 3, 'post_status' => 'publish', 'has_password' => false ) ); ?>
			<?php if ( $latest ) : ?>
				<nav class="is-wide" aria-labelledby="foot-new">
					<h2 id="foot-new"><?php esc_html_e( 'Fresh out of the water', 'dffl' ); ?></h2>
					<ul>
						<?php foreach ( $latest as $item ) : ?>
							<li><a href="<?php echo esc_url( get_permalink( $item ) ); ?>"><?php echo esc_html( get_the_title( $item ) ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</nav>
			<?php endif; ?>
		</div>
		<?php if ( dffl_has_footer_widgets() ) : ?>
			<div class="tide-widgets"><?php dynamic_sidebar( 'footer' ); ?></div>
		<?php endif; ?>
		<div class="tide-bottom">
			<a class="colophon" href="<?php echo esc_url( home_url( '/' ) ); ?>"><img width="96" height="96" alt="DFFL" src="<?php echo esc_url( get_theme_file_uri( 'assets/logos/primary.svg' ) ); ?>"><?php echo esc_html( dffl_setting( 'footer_line' ) ); ?></a>
		<?php if ( 'off' !== dffl_setting( 'motion' ) ) : ?>
		<div class="reef-controls js-only">
			<?php if ( dffl_has_steve() ) : ?>
				<button type="button" data-steve-call aria-pressed="true" data-send="<?php esc_attr_e( 'Send Steve away', 'dffl' ); ?>" data-call="<?php esc_attr_e( 'Call Steve back', 'dffl' ); ?>"><?php echo dffl_icon( 'fish' ); ?><span><?php esc_html_e( 'Send Steve away', 'dffl' ); ?></span></button>
			<?php endif; ?>
			<button type="button" data-pause aria-pressed="false" data-pause-label="<?php esc_attr_e( 'Pause motion', 'dffl' ); ?>" data-resume="<?php esc_attr_e( 'Resume motion', 'dffl' ); ?>">
				<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path class="is-pause" fill="currentColor" d="M6 4h4v16H6zm8 0h4v16h-4z"/><path class="is-play" fill="currentColor" d="M6 3l15 9-15 9z"/></svg><span><?php esc_html_e( 'Pause motion', 'dffl' ); ?></span>
			</button>
		</div>
		<?php endif; ?>
		</div>
		<div class="tide-row tide-credit">
			<span>© <?php echo esc_html( wp_date( 'Y' ) . ' ' . ( dffl_setting( 'footer_credit' ) ?: get_bloginfo( 'name' ) ) ); ?></span>
			<?php the_privacy_policy_link(); ?>
			<a href="<?php echo esc_url( get_feed_link() ); ?>"><?php esc_html_e( 'RSS', 'dffl' ); ?></a>
			<?php if ( dffl_setting( 'show_back_top' ) ) : ?>
				<a href="#main"><?php esc_html_e( 'Back to top', 'dffl' ); ?> ↑</a>
			<?php endif; ?>
		</div>
	</div>
</footer>
<?php get_template_part( 'template-parts/steve' ); ?>
<?php wp_footer(); ?>
</body>
</html>
