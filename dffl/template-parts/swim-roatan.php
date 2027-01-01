<?php
/** After the Roatán story: the puppy pile, a school of tangs, and one whole dive on a line. */
$pups = array(
	'puppies'  => array( __( 'Two puppies have lunch with Luna', 'dffl' ), __( 'Lunch', 'dffl' ) ),
	'puppile'  => array( __( 'A puppy goes after a pair of sandals', 'dffl' ), __( 'After the sandals', 'dffl' ) ),
	'amypup'   => array( __( 'Amy holds a brown puppy', 'dffl' ), __( 'Amy, not letting go', 'dffl' ) ),
	'nap'      => array( __( 'Luna naps on the porch with a puppy on top', 'dffl' ), __( 'Nap time', 'dffl' ) ),
	'thenerd3' => array( __( 'The Nerd asleep next to Luna', 'dffl' ), __( 'More nap time', 'dffl' ) ),
);
?>
<section class="pile-part" aria-labelledby="pile-title">
	<h2 class="wrap" id="pile-title"><?php esc_html_e( 'The rest of the family', 'dffl' ); ?></h2>
	<div class="pile" id="pile">
		<?php foreach ( $pups as $name => $pup ) : ?>
			<button type="button"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/pups/' . $name . '.webp' ) ); ?>" alt="<?php echo esc_attr( $pup[0] ); ?>" loading="lazy" width="760" height="760"><span><?php echo esc_html( $pup[1] ); ?></span></button>
		<?php endforeach; ?>
	</div>
</section>
<section class="window" data-school="12" <?php echo dffl_swim_photo( 7891 ); // phpcs:ignore ?>><div class="say"><h2><?php esc_html_e( 'We did get to the fish', 'dffl' ); ?></h2><p class="js-only"><?php esc_html_e( 'Move through them. They notice.', 'dffl' ); ?></p></div></section>
<section class="profile" id="the-canyon" <?php echo dffl_swim_photo( 7862 ); // phpcs:ignore ?>>
	<div class="wrap">
		<p class="kick"><?php esc_html_e( 'Near Pillar Coral, February 2, 2024', 'dffl' ); ?></p>
		<h2><?php esc_html_e( 'Swim the canyon', 'dffl' ); ?></h2>
		<p><?php esc_html_e( 'Two coral walls, a sandy floor, and a photographer along for the dive.', 'dffl' ); ?> <span class="js-only"><?php esc_html_e( 'Drag along the line. The photos are from that minute.', 'dffl' ); ?></span></p>
	</div>
	<div class="chart js-only" id="chart"></div>
	<div class="wrap">
		<p class="small"><?php esc_html_e( 'The dive computer kept no depth trace for this dive, so the line is a sketch through the depths we have. The place is a guess from GPS.', 'dffl' ); ?></p>
		<a class="go" href="<?php echo esc_url( dffl_dives_url( '#dive/8' ) ); ?>"><?php esc_html_e( 'Open this dive in the log', 'dffl' ); ?></a>
	</div>
</section>
