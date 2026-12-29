<?php
/** Steve. assets/js/steve.js moves him. Without scripts, or with reduced motion, he stays hidden. */
if ( ! dffl_has_steve() ) {
	return;
}
?>
<div class="steve" hidden data-assets="<?php echo esc_url( get_theme_file_uri( 'assets/' ) ); ?>" data-ver="<?php echo esc_attr( DFFL_VERSION ); ?>" data-gone="<?php esc_attr_e( 'Steve swam off. The fish button at the top of the page calls him back.', 'dffl' ); ?>">
	<canvas aria-hidden="true"></canvas>
	<button type="button" class="steve-play" aria-label="<?php esc_attr_e( 'Play with Steve the squirrelfish', 'dffl' ); ?>"></button>
	<button type="button" class="steve-bye" aria-label="<?php esc_attr_e( 'Send Steve away', 'dffl' ); ?>" title="<?php esc_attr_e( 'Send Steve away', 'dffl' ); ?>"><?php echo dffl_icon( 'close' ); ?></button>
</div>
<p class="steve-note" role="status"></p>
