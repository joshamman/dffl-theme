<?php
$feature = dffl_setting( 'show_feature' ) ? dffl_feature() : null;
$custom = 'image' === dffl_setting( 'hero_style' ) && wp_attachment_is_image( dffl_setting( 'hero_image' ) );
$motion = 'off' !== dffl_setting( 'motion' );
$first = dffl_setting( 'hero_line_1' );
$second = dffl_setting( 'hero_line_2' );
?>
<section class="tide-cover<?php echo $custom ? ' custom-art' : ''; ?>" aria-labelledby="cover-title">
	<div class="water" aria-hidden="true" data-assets="<?php echo esc_url( get_theme_file_uri( 'assets/' ) ); ?>" data-ver="<?php echo esc_attr( DFFL_VERSION ); ?>">
		<?php if ( $custom ) : ?>
			<?php echo wp_get_attachment_image( dffl_setting( 'hero_image' ), 'full', false, array( 'class' => 'cover-art', 'fetchpriority' => 'high', 'alt' => '' ) ); ?>
		<?php else : ?>
			<img class="cover-art" width="2042" height="770" src="<?php echo esc_url( get_theme_file_uri( 'assets/images/cover.webp' ) ); ?>" alt="" fetchpriority="high">
		<?php endif; ?>
		<?php if ( $motion ) : ?><canvas class="plankton" aria-hidden="true"></canvas><?php endif; ?>
	</div>
	<div class="wrap cover-inner">
		<div class="cover-copy">
			<?php if ( dffl_setting( 'hero_eyebrow' ) ) : ?><p class="eyebrow"><?php echo esc_html( dffl_setting( 'hero_eyebrow' ) ); ?></p><?php endif; ?>
			<h1 id="cover-title"><span><?php echo esc_html( $first ?: ( $second ? '' : get_bloginfo( 'name' ) ) ); ?></span> <span><?php echo esc_html( $second ); ?></span></h1>
			<div class="cover-actions">
				<a class="button" href="#articles"><?php echo esc_html( dffl_setting( 'hero_button' ) ?: __( 'Latest articles', 'dffl' ) ); ?><?php echo dffl_icon( 'arrow-right' ); ?></a>
				<?php if ( dffl_setting( 'show_hero_dives' ) ) : ?>
					<a class="text-link" href="<?php echo esc_url( dffl_dives_url() ); ?>"><?php esc_html_e( 'Our dives', 'dffl' ); echo dffl_icon( 'external-link' ); ?></a>
				<?php endif; ?>
			</div>
		</div>
		<?php if ( $feature ) : ?>
		<a class="tide-feature" href="<?php echo esc_url( get_permalink( $feature ) ); ?>">
			<?php if ( has_post_thumbnail( $feature ) ) : ?>
				<?php echo get_the_post_thumbnail( $feature, 'thumbnail', array( 'alt' => '' ) ); ?>
			<?php elseif ( dffl_art_url( $feature->ID ) ) : ?>
				<img src="<?php echo esc_url( dffl_art_url( $feature->ID ) ); ?>" alt="">
			<?php endif; ?>
			<span><small><?php esc_html_e( 'Featured story', 'dffl' ); ?></small><?php echo esc_html( dffl_card_text( $feature, 'title' ) ); ?></span>
			<?php echo dffl_icon( 'arrow-right' ); ?>
		</a>
		<?php endif; ?>
	</div>
	<?php if ( $motion ) : ?>
	<div class="water-controls js-only">
		<button type="button" class="icon-button pause-sea" data-pause aria-pressed="false" aria-label="<?php esc_attr_e( 'Pause motion', 'dffl' ); ?>" data-pause-label="<?php esc_attr_e( 'Pause motion', 'dffl' ); ?>" data-resume="<?php esc_attr_e( 'Resume motion', 'dffl' ); ?>">
			<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
			<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3l15 9-15 9z"/></svg>
		</button>
	</div>
	<?php endif; ?>
</section>
