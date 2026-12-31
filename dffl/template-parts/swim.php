<?php
/** The front page: seven real photos to swim through, down to the articles. */
$roatan = dffl_swim_link( DFFL_SWIM_ROATAN );
$gopro  = dffl_swim_link( DFFL_SWIM_GOPRO );
$lights = dffl_swim_link( DFFL_SWIM_LIGHTS );
$new    = array_slice( array_filter( $GLOBALS['wp_query']->posts, static function ( $item ) { return ! post_password_required( $item ); } ), 0, 3 );
dffl_swim_canvas();
?>
<div class="flight">
	<section class="stop first right" <?php echo dffl_swim_photo( 8066 ); // phpcs:ignore ?>><div class="hold">
		<div class="say" id="hello">
			<h1 class="swim-title"><?php echo esc_html( trim( dffl_setting( 'hero_line_1' ) . ' ' . dffl_setting( 'hero_line_2' ) ) ?: get_bloginfo( 'name' ) ); ?></h1>
			<p class="big"><?php esc_html_e( 'We’re Amy + Josh. We dive, take pictures and write down what’s worth knowing.', 'dffl' ); ?></p>
			<p class="go-row"><button type="button" class="go js-only" id="under"><?php esc_html_e( 'Come diving', 'dffl' ); ?></button><a class="go quiet" href="#articles"><?php esc_html_e( 'See all posts', 'dffl' ); ?></a><button type="button" class="go bare js-only" id="facts" aria-pressed="false" data-on="<?php esc_attr_e( 'Show the reef', 'dffl' ); ?>"><?php esc_html_e( 'Just the facts', 'dffl' ); ?></button></p>
		</div>
		<?php if ( $new ) : ?>
		<div class="fresh"><p class="kick"><?php esc_html_e( 'New', 'dffl' ); ?></p><div>
			<?php foreach ( $new as $item ) : ?>
				<a href="<?php echo esc_url( get_permalink( $item ) ); ?>"><?php
				if ( has_post_thumbnail( $item ) ) {
					echo get_the_post_thumbnail( $item, 'medium', array( 'alt' => '', 'sizes' => '96px' ) );
				} elseif ( dffl_art_url( $item->ID ) ) {
					echo '<img src="' . esc_url( dffl_art_url( $item->ID ) ) . '" alt="">';
				}
				?><b><?php echo esc_html( dffl_card_text( $item, 'title' ) ); ?></b></a>
			<?php endforeach; ?>
		</div></div>
		<?php endif; ?>
	</div></section>

	<section class="stop" <?php echo dffl_swim_photo( 7847 ); // phpcs:ignore ?>><div class="hold"><div class="say"><h2><?php esc_html_e( 'Backwards is the right way in', 'dffl' ); ?></h2></div></div></section>

	<?php if ( $roatan ) : ?>
	<section class="stop" <?php echo dffl_swim_photo( 7881 ); // phpcs:ignore ?>><div class="hold"><div class="say">
		<p class="kick"><?php esc_html_e( 'Trip story', 'dffl' ); ?></p>
		<h2><?php esc_html_e( 'We went to Roatán for the fish. Then Luna showed up.', 'dffl' ); ?></h2>
		<ul class="bits"><li><?php esc_html_e( '8 dives', 'dffl' ); ?></li><li><?php esc_html_e( '77 feet, our deepest there', 'dffl' ); ?></li><li><?php esc_html_e( '1 dolphin', 'dffl' ); ?></li><li><?php esc_html_e( 'Too many puppies', 'dffl' ); ?></li></ul>
		<a class="go" href="<?php echo esc_url( $roatan ); ?>"><?php esc_html_e( 'Read the story', 'dffl' ); ?></a>
	</div></div></section>

	<section class="stop right" <?php echo dffl_swim_photo( 7862 ); // phpcs:ignore ?>><div class="hold"><div class="say">
		<p class="kick"><?php esc_html_e( 'Dive site', 'dffl' ); ?></p>
		<h2><?php esc_html_e( 'A canyon on Roatán’s north side', 'dffl' ); ?></h2>
		<ul class="bits"><li><?php esc_html_e( '64 feet deep', 'dffl' ); ?></li><li><?php esc_html_e( '65 minutes', 'dffl' ); ?></li><li><?php esc_html_e( 'February 2024', 'dffl' ); ?></li></ul>
		<p><?php esc_html_e( 'A photographer came along, so for once we both look good.', 'dffl' ); ?></p>
		<a class="go" href="<?php echo esc_url( dffl_setting( 'story_swim' ) ? $roatan . '#the-canyon' : dffl_dives_url( '#dive/8' ) ); ?>"><?php esc_html_e( 'Swim the whole dive', 'dffl' ); ?></a>
	</div></div></section>
	<?php endif; ?>

	<?php if ( $gopro ) : ?>
	<section class="stop lamp" <?php echo dffl_swim_photo( 7869 ); // phpcs:ignore ?>><div class="hold"><div class="say">
		<p class="kick"><?php esc_html_e( 'Gear', 'dffl' ); ?></p>
		<h2><a href="<?php echo esc_url( $gopro ); ?>"><?php esc_html_e( 'My GoPro now has headlights', 'dffl' ); ?></a></h2>
		<p><?php esc_html_e( 'Josh bought two 10,000-lumen video lights for our next trip. Here is a reef without them.', 'dffl' ); ?></p>
		<p class="go-row"><button type="button" class="go js-only" id="remote" aria-pressed="false" data-on="<?php esc_attr_e( 'Turn them off', 'dffl' ); ?>"><?php esc_html_e( 'Press the remote', 'dffl' ); ?></button><?php if ( $lights ) : ?><a class="go quiet" href="<?php echo esc_url( $lights ); ?>"><?php esc_html_e( 'Compare eight lights', 'dffl' ); ?></a><?php endif; ?></p>
	</div></div></section>
	<?php endif; ?>

	<section class="stop right" id="reef-stop" <?php echo dffl_swim_photo( 7891 ); // phpcs:ignore ?>><div class="hold"><div class="say">
		<p class="kick"><?php esc_html_e( 'Why we do this', 'dffl' ); ?></p>
		<h2><?php esc_html_e( 'Most of the world’s reefs got too hot', 'dffl' ); ?></h2>
		<p><?php
		/* translators: %s: link to NOAA. */
		printf( esc_html__( 'From early 2023 to mid-2025, heat strong enough to bleach coral reached %s.', 'dffl' ), '<a href="https://www.nesdis.noaa.gov/news/worlds-fourth-mass-coral-bleaching-event-likely-ended-2025" target="_blank" rel="noopener">' . esc_html__( '84% of the world’s reef area', 'dffl' ) . '</a>' );
		?></p>
		<p class="go-row js-only"><button type="button" class="go" id="hold" data-on="<?php esc_attr_e( 'It’s back', 'dffl' ); ?>"><?php esc_html_e( 'Hold to bring it back', 'dffl' ); ?></button></p>
		<div class="after" role="status"><p hidden><?php
		/* translators: %s: link to Chakik. */
		printf( esc_html__( 'The real thing takes more than a finger. It’s why Josh writes %s, a story about looking after the planet and its animals.', 'dffl' ), '<a href="https://chakik.org/" target="_blank" rel="noopener">Chakik</a>' );
		?></p></div>
	</div></div></section>

	<section class="stop last" <?php echo dffl_swim_photo( 7876 ); // phpcs:ignore ?>><div class="hold"><div class="say">
		<p class="kick"><?php esc_html_e( 'Dive log', 'dffl' ); ?></p>
		<h2><?php esc_html_e( 'All of them, on one map', 'dffl' ); ?></h2>
		<ul class="bits"><li><?php /* translators: %s: a number that updates itself. */ printf( esc_html__( '%s feet, our deepest', 'dffl' ), '<span data-log="ft">89</span>' ); ?></li><li><?php printf( esc_html__( '%s°F, our coldest', 'dffl' ), '<span data-log="f">43</span>' ); ?></li><li><?php printf( esc_html__( '%s hours under', 'dffl' ), '<span data-log="hours">43</span>' ); ?></li></ul>
		<p><?php esc_html_e( 'Dives, snorkels and pool days, each with its photos and clips.', 'dffl' ); ?></p>
		<a class="go" href="<?php echo esc_url( dffl_dives_url() ); ?>"><?php esc_html_e( 'Open the dive log', 'dffl' ); ?></a>
	</div></div></section>
</div>
