<?php
$entry = get_post();
$topics = dffl_topics( $entry->ID );
$heading = ( isset( $args['heading'] ) && 'h2' === $args['heading'] ) ? 'h2' : 'h3';
$protected = post_password_required( $entry );
$art = dffl_art_url( $entry->ID );
?>
<article <?php post_class( 'tide-card' ); ?> data-topics="<?php echo esc_attr( implode( ' ', array_keys( $topics ) ) ); ?>" data-slug="<?php echo esc_attr( $entry->post_name ); ?>" data-likes="<?php echo esc_attr( $protected ? '' : implode( ' ', dffl_likes( $entry->ID ) ) ); ?>">
	<div class="tide-thumb">
		<?php if ( ! $protected && has_post_thumbnail() ) : ?>
			<?php the_post_thumbnail( 'large', ( 'home' === dffl_swim() ? array( 'loading' => 'lazy' ) : array() ) + array( 'sizes' => dffl_sizes( '(max-width: 640px) 90vw, (max-width: 940px) 44vw, 37vw', '58vw' ) ) ); ?>
		<?php elseif ( ! $protected && $art ) : ?>
			<img loading="lazy" width="1536" height="1024" src="<?php echo esc_url( $art ); ?>" alt="">
		<?php else : ?>
			<?php echo dffl_icon( $protected ? 'bookmark' : 'mask' ); ?>
		<?php endif; ?>
	</div>
	<div class="tide-card-copy">
		<div class="tide-meta">
			<span><?php echo esc_html( $topics ? reset( $topics ) : get_post_type_object( $entry->post_type )->labels->singular_name ); ?></span>
			<?php if ( dffl_setting( 'show_reading_time' ) && ! $protected ) : ?>
				<span><?php echo esc_html( dffl_reading_time( $entry->ID ) ); ?></span>
			<?php endif; ?>
		</div>
		<<?php echo $heading; ?>><a href="<?php the_permalink(); ?>"><?php echo esc_html( dffl_card_text( $entry, 'title' ) ?: __( 'Untitled', 'dffl' ) ); ?></a></<?php echo $heading; ?>>
		<?php if ( dffl_setting( 'show_card_excerpt' ) && ! $protected ) : ?>
			<p><?php echo esc_html( wp_trim_words( dffl_card_text( $entry, 'excerpt' ), absint( dffl_setting( 'excerpt_length' ) ) ) ); ?></p>
		<?php endif; ?>
		<div class="tide-row tide-tail">
			<?php if ( dffl_setting( 'show_date' ) ) : ?><time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time><?php endif; ?>
			<?php echo dffl_icon( 'arrow-right' ); ?>
		</div>
	</div>
</article>
