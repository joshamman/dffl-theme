<footer class="tide-footer">
	<div class="wrap">
		<?php if ( is_active_sidebar( 'footer' ) ) : ?>
			<div class="tide-widgets"><?php dynamic_sidebar( 'footer' ); ?></div>
		<?php endif; ?>
		<div class="tide-bottom">
			<a class="colophon" href="<?php echo esc_url( home_url( '/' ) ); ?>"><img width="96" height="96" alt="DFFL" src="<?php echo esc_url( get_theme_file_uri( 'assets/logos/primary.svg' ) ); ?>"><?php echo esc_html( dffl_setting( 'footer_line' ) ); ?></a>
			<nav aria-label="<?php esc_attr_e( 'Footer', 'dffl' ); ?>">
				<?php wp_nav_menu( array( 'theme_location' => 'footer', 'container' => false, 'menu_class' => 'tide-menu', 'depth' => 1, 'fallback_cb' => 'dffl_default_menu' ) ); ?>
			</nav>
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
<?php wp_footer(); ?>
</body>
</html>
