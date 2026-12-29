<?php get_template_part( 'template-parts/reef' ); ?>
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
