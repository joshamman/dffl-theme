<?php
$routes = apply_filters( 'dffl_trips', array(
	'roatan' => array( 'Roatán', __( 'Honduras', 'dffl' ), 'rt70F8165' ),
	'bayahibe' => array( 'Bayahibe', __( 'Dominican Republic', 'dffl' ), 'dr547_19' ),
	'dominica' => array( 'Dominica', __( 'Lesser Antilles', 'dffl' ), 'dm656_36' ),
) );
?>
<section class="tide-log" aria-labelledby="log-title">
<div class="wrap">
	<div class="tide-row">
		<h2 id="log-title" class="headline has-flag"><?php echo dffl_icon( 'dive-flag' ); ?><?php echo esc_html( dffl_setting( 'trips_title' ) ?: __( 'From the dive log', 'dffl' ) ); ?></h2>
		<a class="text-link" href="<?php echo esc_url( dffl_dives_url( '#log' ) ); ?>"><?php esc_html_e( 'Amy + Josh go diving', 'dffl' ); ?> <?php echo dffl_icon( 'external-link' ); ?></a>
	</div>
	<?php if ( dffl_setting( 'show_trips' ) ) : ?>
		<div class="tide-trips">
			<?php foreach ( $routes as $slug => $trip ) : ?>
				<a href="<?php echo esc_url( dffl_dives_url( '#story/' . $slug ) ); ?>"<?php if ( ! empty( $trip[2] ) ) : ?> data-clip="<?php echo esc_url( dffl_dives_url( 'v/' . $trip[2] . '.mp4' ) ); ?>"<?php endif; ?>>
					<img loading="lazy" width="640" height="360" src="<?php echo esc_url( dffl_dives_url( 'film/' . $slug . '.jpg' ) ); ?>" alt="">
					<span class="trip-name"><small><?php echo esc_html( $trip[1] ); ?></small><?php echo esc_html( $trip[0] ); ?></span>
					<?php echo dffl_icon( 'arrow-right' ); ?>
				</a>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>
	<?php if ( dffl_setting( 'show_dive_strip' ) ) : ?>
		<div class="dive-strip" data-base="<?php echo esc_url( dffl_dives_url() ); ?>" data-live="<?php echo dffl_setting( 'use_live_dives' ) ? 'yes' : 'no'; ?>">
			<div class="strip-label"><?php echo dffl_icon( 'dive-log' ); ?> <span><?php esc_html_e( 'Log', 'dffl' ); ?> <b data-key="id">#52</b></span></div>
			<div class="sample-dive" aria-live="polite" aria-atomic="true">
				<div class="strip-title"><strong data-key="t">Hello, turtle!</strong> <span data-key="s">L’Abym, Soufrière Bay</span></div>
				<span><?php echo dffl_icon( 'depth' ); ?><b data-key="ft">87</b> ft</span>
				<span><?php echo dffl_icon( 'duration' ); ?><b data-key="min">56</b> min</span>
				<span><?php echo dffl_icon( 'temperature' ); ?><b data-key="f">80</b> °F</span>
			</div>
			<div class="strip-controls">
				<button type="button" class="icon-button js-only" data-shuffle aria-label="<?php esc_attr_e( 'Choose a random dive', 'dffl' ); ?>" title="<?php esc_attr_e( 'Shuffle dives', 'dffl' ); ?>">
					<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 6h3C12 6 12 18 18 18h4m-4-4 4 4-4 4M2 18h3q3 0 5-4m4-5q2-3 4-3h4m-4-4 4 4-4 4"/></svg>
				</button>
				<a class="text-link" data-replay href="<?php echo esc_url( dffl_dives_url( '#dive/52' ) ); ?>"><?php esc_html_e( 'Replay dive', 'dffl' ); ?> <?php echo dffl_icon( 'arrow-right' ); ?></a>
			</div>
			<?php if ( dffl_setting( 'show_profile' ) ) : ?>
			<div class="dive-trace" hidden>
				<div class="trace-label">
					<label for="dive-sample"><?php esc_html_e( 'Trace the dive', 'dffl' ); ?></label>
					<output for="dive-sample"></output>
					<small id="trace-note"><?php esc_html_e( 'Drag or use arrow keys to explore depth samples.', 'dffl' ); ?></small>
				</div>
				<div class="trace-surface">
					<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><polygon class="trace-fill"/><polyline class="trace-line" vector-effect="non-scaling-stroke"/></svg>
					<span class="trace-marker" aria-hidden="true"></span>
					<input id="dive-sample" type="range" min="0" max="1" value="0" aria-describedby="trace-note">
				</div>
			</div>
			<?php endif; ?>
		</div>
	<?php endif; ?>
</div>
</section>
