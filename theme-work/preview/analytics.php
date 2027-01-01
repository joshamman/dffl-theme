<?php
// A stand-in for MonsterInsights 11.3.1, for count-check.mjs: same filter, same tag, same queue. Nothing is sent from the preview.
require '/wordpress/wp-load.php';
wp_mkdir_p( WPMU_PLUGIN_DIR );
file_put_contents( WPMU_PLUGIN_DIR . '/stand-in.php', <<<'PHP'
<?php
add_action( 'wp_head', static function () {
	$src = apply_filters( 'monsterinsights_frontend_output_gtag_src', '//www.googletagmanager.com/gtag/js?id=G-PX7CLK0E00' );
	?>
<script src="<?php echo esc_url( $src ); ?>" data-cfasync="false" data-wpfc-render="false" async></script>
<script>var mi_track_user = <?php echo current_user_can( 'manage_options' ) ? 'false' : 'true'; ?>; window.dataLayer = window.dataLayer || []; if (mi_track_user) { function __gtagTracker() { dataLayer.push(arguments); } __gtagTracker('js', new Date()); __gtagTracker('config', 'G-PX7CLK0E00', {forceSSL: 'true'}); window.gtag = __gtagTracker; }</script>
	<?php
}, 6 );
PHP
);
update_option( 'dffl_ask', array( 'account' => str_repeat( '0', 32 ), 'token' => 'preview-only', 'show' => 'me' ) );
