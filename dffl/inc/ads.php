<?php
/**
 * Appearance, Ads: a few places for an ad. Each takes a picture with a link, or an ad network's code.
 * An empty place prints nothing.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

/** The places, in the order a visitor meets them. */
function dffl_ad_places() {
	return array(
		'front'   => array( __( 'Front page', 'dffl' ), __( 'Between “Start here” and the latest stories.', 'dffl' ) ),
		'list'    => array( __( 'Topic pages and search', 'dffl' ), __( 'Under the list of posts.', 'dffl' ) ),
		'article' => array( __( 'Articles', 'dffl' ), __( 'After the last paragraph, before the next article.', 'dffl' ) ),
		'log'     => array( __( 'Dive log page (/log/)', 'dffl' ), __( 'Picture and link only. That page has no tracking, so ad code never goes there.', 'dffl' ) ),
	);
}

/** Room kept for ad code, so the page doesn’t jump: width, height on a computer, height on a phone. */
function dffl_ad_sizes() {
	return array(
		'wide' => array( 970, 90, 100, __( 'Wide and low (728 × 90, on phones 320 × 100)', 'dffl' ) ),
		'big'  => array( 970, 250, 280, __( 'Wide and tall (970 × 250, on phones 336 × 280)', 'dffl' ) ),
		'box'  => array( 336, 280, 280, __( 'Box (336 × 280)', 'dffl' ) ),
	);
}

/** One ad, cleaned up, or nothing when its place is off or not filled in. */
function dffl_ad( $place ) {
	$all = get_option( 'dffl_ads', array() );
	$ad  = is_array( $all ) && isset( $all[ $place ] ) && is_array( $all[ $place ] ) ? $all[ $place ] : array();
	$ad += array( 'use' => 'off', 'image' => 0, 'link' => '', 'name' => '', 'alt' => '', 'paid' => true, 'code' => '', 'size' => 'wide' );
	if ( 'code' === $ad['use'] ) {
		return '' !== trim( $ad['code'] ) && 'log' !== $place ? $ad : array();
	}
	return 'picture' === $ad['use'] && $ad['link'] && wp_attachment_is_image( $ad['image'] ) ? $ad : array();
}

/** The word above an ad. Anything paid has to say so. */
function dffl_ad_label( $ad ) {
	return 'code' === $ad['use'] || $ad['paid'] ? __( 'Ad', 'dffl' ) : __( 'Not paid. We just like them.', 'dffl' );
}

function dffl_ad_rel( $ad ) {
	return $ad['paid'] ? 'sponsored noopener' : 'noopener';
}

function dffl_the_ad( $place, $class = 'wrap' ) {
	$ad = dffl_ad( $place );
	if ( ! $ad || is_feed() ) {
		return;
	}
	$label = dffl_ad_label( $ad );
	printf( '<aside class="%s dffl-ad" data-ad="%s" data-ad-name="%s" aria-label="%s"><p class="dffl-ad-label">%s</p>', esc_attr( $class ), esc_attr( $place ), esc_attr( $ad['name'] ), esc_attr( $label ), esc_html( $label ) );
	if ( 'code' === $ad['use'] ) {
		$size = dffl_ad_sizes()[ $ad['size'] ] ?? dffl_ad_sizes()['wide'];
		// Pasted by an administrator who may post unfiltered HTML.
		printf( '<div class="dffl-ad-code" style="--w:%dpx;--h:%dpx;--phone:%dpx">%s</div>', absint( $size[0] ), absint( $size[1] ), absint( $size[2] ), $ad['code'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	} else {
		$file  = wp_get_attachment_image_src( $ad['image'], 'full' );
		// Never larger than the picture itself, and never taller than 420 pixels.
		$width = $file && $file[2] ? min( $file[1], 970, (int) round( 420 * $file[1] / $file[2] ) ) : 970;
		printf(
			'<a href="%s" target="_blank" rel="%s" style="--w:%dpx">%s<span class="screen-reader-text"> %s</span></a>',
			esc_url( $ad['link'] ),
			esc_attr( dffl_ad_rel( $ad ) ),
			absint( $width ),
			wp_get_attachment_image( $ad['image'], 'full', false, array( 'alt' => $ad['alt'] ?: $ad['name'], 'loading' => 'lazy', 'sizes' => '(max-width: ' . absint( $width ) . 'px) 92vw, ' . absint( $width ) . 'px' ) ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			esc_html__( '(opens in a new tab)', 'dffl' )
		);
	}
	echo '</aside>';
}

/** The dive log page isn’t part of WordPress. It can read its one ad here: a picture and a link, nothing else. */
add_action( 'rest_api_init', static function () {
	register_rest_route( 'dffl/v1', '/ad', array(
		'methods'             => 'GET',
		'permission_callback' => '__return_true',
		'callback'            => static function () {
			$ad     = dffl_ad( 'log' );
			$file   = $ad ? wp_get_attachment_image_src( $ad['image'], 'large' ) : false;
			$answer = new WP_REST_Response( $file ? array(
				'label'  => dffl_ad_label( $ad ),
				'link'   => esc_url_raw( $ad['link'] ),
				'rel'    => dffl_ad_rel( $ad ),
				'alt'    => $ad['alt'] ?: $ad['name'],
				'image'  => $file[0],
				'width'  => $file[1],
				'height' => $file[2],
			) : new stdClass() ); // {} while the place is empty.
			$answer->header( 'Cache-Control', 'public, max-age=600' );
			return $answer;
		},
	) );
} );

/* ---- Appearance, Ads ---- */

add_action( 'admin_menu', static function () {
	$screen = add_theme_page( __( 'Ads', 'dffl' ), __( 'Ads', 'dffl' ), 'manage_options', 'dffl-ads', 'dffl_ads_page' );
	add_action( 'admin_print_styles-' . $screen, 'wp_enqueue_media' );
} );

add_action( 'admin_post_dffl_ads', static function () {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You can’t change this.', 'dffl' ), 403 );
	}
	check_admin_referer( 'dffl_ads' );
	$sent = isset( $_POST['ad'] ) && is_array( $_POST['ad'] ) ? wp_unslash( $_POST['ad'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	$old  = get_option( 'dffl_ads', array() );
	$new  = array();
	foreach ( array_keys( dffl_ad_places() ) as $place ) {
		$in   = isset( $sent[ $place ] ) && is_array( $sent[ $place ] ) ? array_filter( $sent[ $place ], 'is_string' ) : array();
		$text = static function ( $key ) use ( $in ) {
			return trim( $in[ $key ] ?? '' );
		};
		$link = $text( 'link' );
		$new[ $place ] = array(
			'use'   => in_array( $text( 'use' ), array( 'picture', 'code' ), true ) ? $text( 'use' ) : 'off',
			'image' => absint( $text( 'image' ) ),
			'link'  => '' === $link ? '' : esc_url_raw( preg_match( '~^https?://~i', $link ) ? $link : 'https://' . $link, array( 'http', 'https' ) ),
			'name'  => sanitize_text_field( $text( 'name' ) ),
			'alt'   => sanitize_text_field( $text( 'alt' ) ),
			'paid'  => isset( $in['paid'] ),
			'size'  => isset( dffl_ad_sizes()[ $text( 'size' ) ] ) ? $text( 'size' ) : 'wide',
			'code'  => current_user_can( 'unfiltered_html' ) ? $text( 'code' ) : ( $old[ $place ]['code'] ?? '' ),
		);
	}
	update_option( 'dffl_ads', $new );
	wp_safe_redirect( admin_url( 'themes.php?page=dffl-ads&saved=1' ) );
	exit;
} );

function dffl_ads_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$all = get_option( 'dffl_ads', array() );
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Ads', 'dffl' ); ?></h1>
		<p><?php esc_html_e( 'Fill in the places you want. An empty place takes up no room on the site.', 'dffl' ); ?></p>
		<?php if ( isset( $_GET['saved'] ) ) : // phpcs:ignore WordPress.Security.NonceVerification ?>
			<div class="notice notice-success inline"><p><?php esc_html_e( 'Saved. If you use a caching plugin, clear it to see the change.', 'dffl' ); ?></p></div>
		<?php endif; ?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" id="dffl-ads">
			<input type="hidden" name="action" value="dffl_ads">
			<?php wp_nonce_field( 'dffl_ads' ); ?>
			<?php
			foreach ( dffl_ad_places() as $place => $about ) :
				$ad   = ( isset( $all[ $place ] ) && is_array( $all[ $place ] ) ? $all[ $place ] : array() ) + array( 'use' => 'off', 'image' => 0, 'link' => '', 'name' => '', 'alt' => '', 'paid' => true, 'code' => '', 'size' => 'wide' );
				$name = 'ad[' . $place . ']';
				$id   = 'ad-' . $place;
				$uses = array( 'off' => __( 'Nothing', 'dffl' ), 'picture' => __( 'Picture and link', 'dffl' ), 'code' => __( 'Code from an ad network', 'dffl' ) );
				if ( 'log' === $place ) {
					unset( $uses['code'] );
				}
				?>
				<div class="card" style="max-width:46rem" data-place>
					<h2 class="title"><?php echo esc_html( $about[0] ); ?></h2>
					<p><?php echo esc_html( $about[1] ); ?></p>
					<fieldset><legend class="screen-reader-text"><?php echo esc_html( $about[0] ); ?></legend><p>
						<?php foreach ( $uses as $use => $label ) : ?>
							<label style="margin-inline-end:1.2em"><input type="radio" name="<?php echo esc_attr( $name ); ?>[use]" value="<?php echo esc_attr( $use ); ?>" <?php checked( $ad['use'], $use ); ?>> <?php echo esc_html( $label ); ?></label>
						<?php endforeach; ?>
					</p></fieldset>
					<?php if ( 'picture' === $ad['use'] && ! dffl_ad( $place ) ) : ?>
						<div class="notice notice-warning inline"><p><?php esc_html_e( 'This ad doesn’t show yet. It needs both a picture and a link.', 'dffl' ); ?></p></div>
					<?php endif; ?>
					<div data-for="picture">
						<p><span data-shot><?php echo wp_get_attachment_image( $ad['image'], 'medium', false, array( 'style' => 'max-width:100%;height:auto;display:block;margin-bottom:8px' ) ); ?></span>
						<input type="hidden" name="<?php echo esc_attr( $name ); ?>[image]" value="<?php echo absint( $ad['image'] ); ?>">
						<button type="button" class="button" data-pick><?php esc_html_e( 'Choose a picture', 'dffl' ); ?></button>
						<span class="description"><?php esc_html_e( 'Wide ones fit best, such as 970 × 250. At twice that size they look sharp on every screen.', 'dffl' ); ?></span></p>
						<p><label for="<?php echo esc_attr( $id ); ?>-link"><strong><?php esc_html_e( 'Where it goes', 'dffl' ); ?></strong></label><br>
						<input class="large-text code" type="text" inputmode="url" id="<?php echo esc_attr( $id ); ?>-link" name="<?php echo esc_attr( $name ); ?>[link]" value="<?php echo esc_attr( $ad['link'] ); ?>" placeholder="https://"></p>
						<p><label for="<?php echo esc_attr( $id ); ?>-name"><strong><?php esc_html_e( 'Who it’s for', 'dffl' ); ?></strong></label><br>
						<input class="regular-text" type="text" id="<?php echo esc_attr( $id ); ?>-name" name="<?php echo esc_attr( $name ); ?>[name]" value="<?php echo esc_attr( $ad['name'] ); ?>"></p>
						<p><label for="<?php echo esc_attr( $id ); ?>-alt"><strong><?php esc_html_e( 'What the picture says, for people who can’t see it', 'dffl' ); ?></strong></label><br>
						<input class="large-text" type="text" id="<?php echo esc_attr( $id ); ?>-alt" name="<?php echo esc_attr( $name ); ?>[alt]" value="<?php echo esc_attr( $ad['alt'] ); ?>"></p>
						<p><label><input type="checkbox" name="<?php echo esc_attr( $name ); ?>[paid]" value="1" <?php checked( $ad['paid'] ); ?>> <?php esc_html_e( 'Somebody pays for this', 'dffl' ); ?></label><br>
						<span class="description"><?php esc_html_e( 'Keep it ticked for money, free gear or a commission. Visitors see the word “Ad”, and search engines are told the link is paid.', 'dffl' ); ?></span></p>
					</div>
					<?php if ( isset( $uses['code'] ) ) : ?>
					<div data-for="code">
						<p><label for="<?php echo esc_attr( $id ); ?>-code"><strong><?php esc_html_e( 'Ad code', 'dffl' ); ?></strong></label><br>
						<textarea class="large-text code" rows="5" id="<?php echo esc_attr( $id ); ?>-code" name="<?php echo esc_attr( $name ); ?>[code]" <?php disabled( ! current_user_can( 'unfiltered_html' ) ); ?>><?php echo esc_textarea( $ad['code'] ); ?></textarea>
						<span class="description"><?php esc_html_e( 'Paste it as the network gives it to you, and only from a network you trust: it runs on your pages. Most networks use cookies, and the site’s cookie notice covers only Google Analytics, so the network’s own notice has to be on too.', 'dffl' ); ?></span></p>
						<p><label for="<?php echo esc_attr( $id ); ?>-size"><strong><?php esc_html_e( 'Size', 'dffl' ); ?></strong></label><br>
						<select id="<?php echo esc_attr( $id ); ?>-size" name="<?php echo esc_attr( $name ); ?>[size]">
							<?php foreach ( dffl_ad_sizes() as $size => $room ) : ?>
								<option value="<?php echo esc_attr( $size ); ?>" <?php selected( $ad['size'], $size ); ?>><?php echo esc_html( $room[3] ); ?></option>
							<?php endforeach; ?>
						</select></p>
					</div>
					<?php endif; ?>
				</div>
			<?php endforeach; ?>
			<?php submit_button( __( 'Save ads', 'dffl' ) ); ?>
		</form>
	</div>
	<script>
	addEventListener('DOMContentLoaded',()=>document.querySelectorAll('#dffl-ads [data-place]').forEach(card=>{
		const show=()=>{const use=card.querySelector('[type=radio]:checked')?.value;card.querySelectorAll('[data-for]').forEach(e=>{e.hidden=e.dataset.for!==use});};
		card.addEventListener('change',show);show();
		card.querySelector('[data-pick]').addEventListener('click',()=>{
			const box=wp.media({library:{type:'image'},multiple:false});
			box.on('select',()=>{const a=box.state().get('selection').first().toJSON(),img=new Image();img.src=(a.sizes&&a.sizes.medium||a).url;img.alt='';img.style.cssText='max-width:100%;height:auto;display:block;margin-bottom:8px';card.querySelector('[data-shot]').replaceChildren(img);card.querySelector('[name$="[image]"]').value=a.id;const alt=card.querySelector('[name$="[alt]"]');if(!alt.value)alt.value=a.alt||'';});
			box.open();
		});
	}));
	</script>
	<?php
}
