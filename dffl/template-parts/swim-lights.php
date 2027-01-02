<?php /** The top of the lights guide: point a real beam at a real reef. The numbers are in assets/js/swim/swim.js. */ ?>
<div class="window lab" <?php echo dffl_swim_photo( 7869 ); // phpcs:ignore ?>>
	<div class="say">
		<h1 class="entry-title"><?php echo esc_html( dffl_card_text( get_post(), 'title' ) ); ?></h1>
		<?php if ( ! empty( $args['deck'] ) ) : ?><p class="s-deck"><?php echo esc_html( $args['deck'] ); ?></p><?php endif; ?>
		<div class="js-only">
			<p id="lab-say" data-two="<?php esc_attr_e( 'Same reef, two lights. Move them together.', 'dffl' ); ?>"><?php esc_html_e( 'Pick one, then point it at the reef.', 'dffl' ); ?></p>
			<div class="lamps" id="lamps" role="group" aria-label="<?php esc_attr_e( 'Lights', 'dffl' ); ?>"></div>
			<div class="versus" id="versus" hidden><label><?php esc_html_e( 'Left', 'dffl' ); ?><select id="sel-a"></select></label><label><?php esc_html_e( 'Right', 'dffl' ); ?><select id="sel-b"></select></label></div>
			<div class="tune"><button type="button" id="two" aria-pressed="false" data-on="<?php esc_attr_e( 'Back to one', 'dffl' ); ?>"><?php esc_html_e( 'Compare two', 'dffl' ); ?></button><div role="group" aria-label="<?php esc_attr_e( 'How clear the water is', 'dffl' ); ?>" id="water"></div></div>
		</div>
		<?php dffl_story_choice(); ?>
	</div>
	<div class="halves" id="halves" aria-hidden="true" hidden><b></b><b></b></div>
	<div class="read-out js-only" id="readout" aria-live="polite"></div>
	<?php if ( is_page_template( 'compare.php' ) ) : ?>
	<span class="p-by by-lab"><?php esc_html_e( 'Photo:', 'dffl' ); ?> <a href="https://www.instagram.com/deep.uw.photos/" target="_blank" rel="noopener">Gustavo Markiewicz, Deep Photos</a>. <?php esc_html_e( 'We drew the light.', 'dffl' ); ?></span>
	<?php endif; ?>
</div>
