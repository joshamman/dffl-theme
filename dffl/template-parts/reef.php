<?php
/** The reef at the bottom of every page. Pure decoration. The controls are in footer.php. */
if ( ! dffl_setting( 'show_reef' ) ) {
	return;
}
$motion = 'off' !== dffl_setting( 'motion' );
?>
<div class="reef-buoy" aria-hidden="true"><div><?php echo dffl_flag(); // phpcs:ignore ?><b></b></div></div>
<div class="reef" data-found="<?php echo esc_url( get_theme_file_uri( 'assets/images/reef/' ) ); ?>">
	<img class="reef-still" loading="lazy" width="2400" height="540" src="<?php echo esc_url( get_theme_file_uri( 'assets/images/reef.webp' ) ); ?>" alt="">
	<?php if ( $motion ) : ?><canvas aria-hidden="true"></canvas><?php endif; ?>
	<svg class="reef-edge" viewBox="0 0 2400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H2400V18Q2325 2 2250 18Q2175 34 2100 18Q2025 2 1950 18Q1875 34 1800 18Q1725 2 1650 18Q1575 34 1500 18Q1425 2 1350 18Q1275 34 1200 18Q1125 2 1050 18Q975 34 900 18Q825 2 750 18Q675 34 600 18Q525 2 450 18Q375 34 300 18Q225 2 150 18Q75 34 0 18Z"/></svg>
</div>
