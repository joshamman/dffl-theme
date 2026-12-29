<?php
/**
 * The About page. WordPress uses this file for the page with the address /about/.
 * The words live here because each one belongs to a picture or a movement.
 * Everything can be read without scripts. assets/js/about.js adds the depth and the play.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

$img   = static function ( $name ) {
	return esc_url( get_theme_file_uri( 'assets/images/about/' . $name . '.webp' ) );
};
$photo = static function ( $name, $alt, $first = false ) use ( $img ) {
	printf(
		'<img class="deep-photo" src="%1$s" srcset="%2$s 1000w, %1$s 2000w" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" width="2000" height="1333" alt="%3$s" %4$s>',
		$img( $name ), // phpcs:ignore WordPress.Security.EscapeOutput
		$img( $name . '-s' ), // phpcs:ignore WordPress.Security.EscapeOutput
		esc_attr( $alt ),
		$first ? 'fetchpriority="high"' : 'loading="lazy"'
	);
};
$link  = static function ( $url, $text, $class = 'about-link' ) {
	printf( '<a class="%s" href="%s" target="_blank" rel="noopener">%s%s<span class="screen-reader-text"> %s</span></a>', esc_attr( $class ), esc_url( $url ), esc_html( $text ), dffl_icon( 'arrow-right' ), esc_html__( '(opens in a new tab)', 'dffl' ) ); // phpcs:ignore WordPress.Security.EscapeOutput
};
$wave  = '<svg class="about-wave" viewBox="0 0 2400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H2400V18Q2325 2 2250 18Q2175 34 2100 18Q2025 2 1950 18Q1875 34 1800 18Q1725 2 1650 18Q1575 34 1500 18Q1425 2 1350 18Q1275 34 1200 18Q1125 2 1050 18Q975 34 900 18Q825 2 750 18Q675 34 600 18Q525 2 450 18Q375 34 300 18Q225 2 150 18Q75 34 0 18Z"/></svg>';
$dives = 'https://dffl.com/dives/';
get_header();
?>
<main id="main" class="about" tabindex="-1" data-maps="<?php echo esc_url( get_theme_file_uri( 'assets/images/about/' ) ); ?>" data-around="<?php esc_attr_e( 'Use the arrow keys to look around.', 'dffl' ); ?>" data-ver="<?php echo esc_attr( DFFL_VERSION ); ?>">

	<section class="about-hello deep" data-photo="8066" style="--focus:43% 46%" data-sun=".55,-.15" data-breath=".437,.40;.594,.355" data-faces=".36,.24,.48,.44;.55,.21,.63,.38">
		<div class="deep-view"><?php $photo( '8066', __( 'Amy and Josh holding hands underwater off Roatán, with sunlight on the surface above them.', 'dffl' ), true ); ?></div>
		<div class="about-words">
			<h1><?php esc_html_e( 'Hi. We’re Amy and Josh.', 'dffl' ); ?></h1>
			<p><?php esc_html_e( 'One of us is wearing tiny pink snorkel fins. We’ll get to that.', 'dffl' ); ?></p>
		</div>
	</section>

	<section class="about-name" aria-labelledby="about-name">
		<div class="about-hold">
			<h2 id="about-name" class="screen-reader-text"><?php esc_html_e( 'DFFL: Dive Far. Find Life.', 'dffl' ); ?></h2>
			<p class="about-letters" aria-hidden="true"><span><b>D</b><i>ive</i></span> <span><b>F</b><i>ar.</i></span> <span><b>F</b><i>ind</i></span> <span><b>L</b><i>ife.</i></span></p>
			<p class="about-far"><?php esc_html_e( 'Sometimes far is the Caribbean. Sometimes it’s a lake in Michigan, in October.', 'dffl' ); ?></p>
		</div>
	</section>

	<section class="about-start">
		<?php echo $wave; // phpcs:ignore WordPress.Security.EscapeOutput ?>
		<div class="wrap about-pair">
			<div class="about-words">
				<h2><?php esc_html_e( 'It started with snorkels.', 'dffl' ); ?></h2>
				<p><?php esc_html_e( 'In January 2023 we floated around Cat Island, in the Bahamas, looking down. A year later we were down there.', 'dffl' ); ?></p>
			</div>
			<div class="about-shift">
				<figure><img loading="lazy" width="900" height="873" src="<?php echo $img( 'diving' ); // phpcs:ignore ?>" alt="<?php esc_attr_e( 'Amy diving over a reef off Roatán, with a school of small fish behind her.', 'dffl' ); ?>"><figcaption><?php esc_html_e( 'February 2024', 'dffl' ); ?></figcaption></figure>
				<figure class="is-before"><img loading="lazy" width="900" height="873" src="<?php echo $img( 'snorkel' ); // phpcs:ignore ?>" alt="<?php esc_attr_e( 'Snorkeling face down over clear, sunlit shallows at Cat Island.', 'dffl' ); ?>"><figcaption><?php esc_html_e( 'January 2023', 'dffl' ); ?></figcaption></figure>
				<input class="js-only" type="range" min="0" max="100" value="50" aria-label="<?php esc_attr_e( 'Slide between January 2023 and February 2024', 'dffl' ); ?>">
				<span class="about-grip" aria-hidden="true"><?php echo dffl_icon( 'arrow-right' ); // phpcs:ignore ?></span>
			</div>
		</div>
	</section>

	<section class="about-one is-josh deep" data-photo="7852" style="--focus:52% 45%" data-sun=".7,-.2" data-breath=".41,.41" data-faces=".36,.27,.47,.47">
		<div class="deep-view">
			<?php $photo( '7852', __( 'Josh in a rocky canyon on the reef, giving a thumbs up.', 'dffl' ) ); ?>
			<p class="about-big" aria-hidden="true">Josh</p>
			<img class="deep-photo is-cut" loading="lazy" width="1600" height="1067" src="<?php echo $img( '7852-cut' ); // phpcs:ignore ?>" alt="">
		</div>
		<div class="about-words">
			<h2><?php esc_html_e( 'This is Josh.', 'dffl' ); ?></h2>
			<p><?php esc_html_e( 'Underwater, a thumbs up means “let’s go up.” We think he just meant “hi.”', 'dffl' ); ?></p>
			<p data-fish><?php esc_html_e( 'Favorite fish: the squirrelfish. Red stripes, giant eyes, permanently surprised.', 'dffl' ); ?></p>
		</div>
	</section>

	<section class="about-one is-amy deep" data-photo="7862" style="--focus:50% 50%" data-sun=".6,-.1" data-breath=".52,.44" data-faces=".45,.26,.57,.47">
		<div class="deep-view">
			<?php $photo( '7862', __( 'Amy swimming toward the camera between two coral walls.', 'dffl' ) ); ?>
			<p class="about-big" aria-hidden="true">Amy</p>
			<img class="deep-photo is-cut" loading="lazy" width="1600" height="1067" src="<?php echo $img( '7862-cut' ); // phpcs:ignore ?>" alt="">
		</div>
		<div class="about-words">
			<h2><?php esc_html_e( 'This is Amy.', 'dffl' ); ?></h2>
			<p><?php esc_html_e( 'Amy takes the better photos. Josh says so too. Amy also stays down longer.', 'dffl' ); ?></p>
		</div>
	</section>

	<section class="about-score" aria-labelledby="about-score">
		<div class="wrap">
			<h3 id="about-score"><?php esc_html_e( 'Same dive, two divers', 'dffl' ); ?></h3>
			<?php
			foreach ( array( array( 37, __( 'Bayahibe, last dip', 'dffl' ), 6, 53 ), array( 71, __( 'Old Mission, Michigan', 'dffl' ), 4, 56 ) ) as $row ) :
				?>
				<div class="about-match">
					<h4><?php $link( $dives . '#dive/' . $row[0], $row[1] ); ?></h4>
					<dl>
						<?php foreach ( array( 'Josh' => $row[2], 'Amy' => $row[3] ) as $who => $min ) : ?>
							<div style="--min:<?php echo (int) $min; ?>"><dt><?php echo esc_html( $who ); ?></dt><dd><i aria-hidden="true"></i><b data-count="<?php echo (int) $min; ?>"><?php echo (int) $min; ?></b> min</dd></div>
						<?php endforeach; ?>
					</dl>
				</div>
			<?php endforeach; ?>
			<p><?php esc_html_e( 'In Josh’s defense, a weight landed on his foot in Bayahibe. The dry suit won in Michigan.', 'dffl' ); ?></p>
		</div>
	</section>

	<section class="about-fins">
		<div class="about-hold">
			<div class="about-zoom">
				<img loading="lazy" width="2000" height="1333" src="<?php echo $img( '8066' ); // phpcs:ignore ?>" alt="<?php esc_attr_e( 'Amy’s small pink fin, a detail from the photo of Amy and Josh holding hands.', 'dffl' ); ?>">
				<img class="is-close" loading="lazy" width="1354" height="1003" src="<?php echo $img( 'fin' ); // phpcs:ignore ?>" alt="">
				<svg viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M52 5C24 3 5 24 6 51S27 96 53 95S97 72 95 47S72 6 44 8"/></svg>
			</div>
			<div class="about-words">
				<h2><?php esc_html_e( 'About those fins.', 'dffl' ); ?></h2>
				<p><?php esc_html_e( 'On our last day on Roatán, the dive shop’s fins didn’t fit Amy. So she wore her tiny pink snorkel fins. The blue tangs came anyway.', 'dffl' ); ?></p>
				<?php $link( $dives . '#dive/13', __( 'See that dive', 'dffl' ) ); ?>
			</div>
		</div>
	</section>

	<section class="about-luna">
		<?php echo $wave; // phpcs:ignore WordPress.Security.EscapeOutput ?>
		<div class="wrap about-pair">
			<div class="about-words">
				<h2><?php esc_html_e( 'We went for the fish.', 'dffl' ); ?></h2>
				<p><?php esc_html_e( 'Then a dog named Luna walked onto our porch and came back with her puppies. The fish had some competition.', 'dffl' ); ?></p>
				<?php $link( 'https://dffl.com/roatan-fish-and-luna/', __( 'Meet Luna', 'dffl' ) ); ?>
			</div>
			<div class="about-prints">
				<?php
				foreach ( array(
					'sandals'   => array( 1000, 750, __( 'Puppies chasing a pair of sandals.', 'dffl' ) ),
					'nerd'      => array( 750, 1000, __( 'A gray and tan puppy looking up from a wooden porch.', 'dffl' ) ),
					'amy-puppy' => array( 1000, 750, __( 'Amy holding a sleepy puppy.', 'dffl' ) ),
					'luna'      => array( 1200, 1109, __( 'Luna, a tan dog with big ears, lying on our porch with a puppy asleep against her leg.', 'dffl' ) ),
					'puppies'   => array( 750, 1000, __( 'Puppies in a pile next to Luna.', 'dffl' ) ),
				) as $name => $p ) {
					printf( '<img class="is-%1$s" loading="lazy" draggable="false" width="%2$d" height="%3$d" src="%4$s" alt="%5$s">', esc_attr( $name ), (int) $p[0], (int) $p[1], $img( $name ), esc_attr( $p[2] ) ); // phpcs:ignore WordPress.Security.EscapeOutput
				}
				?>
			</div>
		</div>
	</section>

	<section class="about-fake deep" data-photo="7881" style="--focus:47% 15%" data-room="1" data-sun=".33,-.12" data-breath=".592,.36" data-faces=".36,.27,.61,.50">
		<div class="about-hold">
			<div class="deep-view"><?php $photo( '7881', __( 'A diver glides over a coral garden off Roatán, with sunbeams coming down through blue water.', 'dffl' ) ); ?></div>
			<div class="about-words">
				<h2><?php esc_html_e( 'This photo looks fake.', 'dffl' ); ?></h2>
				<p class="about-real"><?php esc_html_e( 'It isn’t. Roatán, February 2, 2024. The reef just does that.', 'dffl' ); ?></p>
			</div>
		</div>
	</section>

	<section class="about-made" aria-labelledby="about-made">
		<div class="about-hold">
			<div class="wrap about-pair">
				<div class="about-words">
					<h2 id="about-made"><?php esc_html_e( 'Okay, the moving water is fake.', 'dffl' ); ?></h2>
					<p><?php esc_html_e( 'The photos, the dives and the dog are real. The light, the bubbles and the depth are code. Josh brings the stories and the opinions, and builds the rest with AI.', 'dffl' ); ?></p>
					<ol class="about-parts">
						<?php
						foreach ( array(
							array( __( 'The photo', 'dffl' ), __( 'The real one, by Gustavo Markiewicz.', 'dffl' ) ),
							array( __( 'The distance', 'dffl' ), __( 'Orange is close, blue is far. This is how you can look around.', 'dffl' ) ),
							array( __( 'The diver', 'dffl' ), __( 'Cut out, so the light bends around people.', 'dffl' ) ),
							array( __( 'The light', 'dffl' ), __( 'Drawn fresh, many times a second.', 'dffl' ) ),
						) as $n => $part ) :
							?>
							<li data-part="<?php echo (int) $n; ?>"><b><?php echo esc_html( $part[0] ); ?></b> <span><?php echo esc_html( $part[1] ); ?></span></li>
						<?php endforeach; ?>
					</ol>
				</div>
				<div class="about-stack" aria-hidden="true"><div><img loading="lazy" width="1000" height="667" src="<?php echo $img( '7881-s' ); // phpcs:ignore ?>" alt=""></div></div>
			</div>
		</div>
	</section>

	<section class="about-cold">
		<div class="wrap about-pair">
			<div class="about-words">
				<h2><?php esc_html_e( 'Then we go home and get cold.', 'dffl' ); ?></h2>
				<p class="about-temp" aria-hidden="true"><b data-count="43" data-from="80">43</b>°F</p>
				<p><?php esc_html_e( 'Our nearest reef is a long flight away, so we dive in Michigan lakes and an old Ohio quarry. The quarry was 43 degrees once. We went in on purpose.', 'dffl' ); ?></p>
				<p><?php printf( wp_kses( /* translators: %s: link */ __( 'Our dive club, %s, carves pumpkins underwater for Halloween. In costume. Inmate 283, who had a pumpkin for a head, won the costume contest.', 'dffl' ), array() ), '<a href="https://americandivezone.com/?utm_source=dffl.com&amp;utm_medium=referral&amp;utm_campaign=local-dive-shop" target="_blank" rel="noopener">American Dive Zone</a>' ); ?></p>
			</div>
			<div class="about-dark">
				<img loading="lazy" width="1500" height="1125" src="<?php echo $img( 'pumpkins' ); // phpcs:ignore ?>" alt="<?php esc_attr_e( 'Seventeen carved pumpkins on a picnic table behind an American Dive Zone banner.', 'dffl' ); ?>">
				<img class="is-inmate" loading="lazy" width="720" height="960" src="<?php echo $img( 'costumes' ); // phpcs:ignore ?>" alt="<?php esc_attr_e( 'A diver in a striped prison costume with a carved pumpkin for a head, next to Josh in a dry suit.', 'dffl' ); ?>">
			</div>
		</div>
	</section>

	<section class="about-log" aria-labelledby="about-log" data-shots="<?php echo $img( 'log' ); // phpcs:ignore ?>" data-dive="<?php echo esc_url( $dives ); ?>#dive/">
		<div class="about-hold">
			<canvas class="js-only" aria-hidden="true"></canvas>
			<div class="about-log-top">
				<h2 id="about-log"><?php esc_html_e( 'Every dive has a story.', 'dffl' ); ?></h2>
				<p><?php esc_html_e( 'These lines are our real dives, drawn from our dive computers. Swim through them.', 'dffl' ); ?></p>
			</div>
			<div class="about-log-say js-only">
				<p class="about-log-when"></p>
				<h3></h3>
				<p class="about-log-line"></p>
				<p class="about-log-stats"></p>
				<a class="about-link" href="<?php echo esc_url( $dives ); ?>" target="_blank" rel="noopener"><span><?php esc_html_e( 'See that dive', 'dffl' ); ?></span><?php echo dffl_icon( 'arrow-right' ); // phpcs:ignore ?><span class="screen-reader-text"><?php esc_html_e( '(opens in a new tab)', 'dffl' ); ?></span></a>
			</div>
			<div class="about-log-time js-only"><input type="range" min="0" max="1" step="1" value="0" aria-label="<?php esc_attr_e( 'Pick a dive', 'dffl' ); ?>"><div aria-hidden="true"></div></div>
			<noscript><p class="wrap"><?php $link( $dives, __( 'See every dive', 'dffl' ) ); ?></p></noscript>
		</div>
		<script type="application/json"><?php echo wp_json_encode( json_decode( file_get_contents( get_theme_file_path( 'assets/images/about/log.json' ) ) ), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ); // phpcs:ignore ?></script>
	</section>

	<section class="about-out deep" data-photo="7887" style="--focus:42% 45%" data-sun=".7,-.1" data-breath=".545,.47;.69,.55" data-faces=".48,.32,.58,.50;.66,.44,.74,.56">
		<div class="deep-view"><?php $photo( '7887', __( 'Josh and Amy swimming side by side over a reef off Roatán.', 'dffl' ) ); ?></div>
		<div class="wrap">
			<h2><?php esc_html_e( 'Come on down.', 'dffl' ); ?></h2>
			<div class="about-ways">
				<?php
				foreach ( array(
					array( $dives, __( 'Our dives', 'dffl' ), __( 'Our whole logbook, on a map. Pick one and follow us under.', 'dffl' ) ),
					array( 'https://dffl.com/category/trip-stories/', __( 'Trip stories', 'dffl' ), __( 'Fish, wrecks, waterfalls and one very good dog.', 'dffl' ) ),
					array( 'https://dffl.com/category/gear/', __( 'Gear', 'dffl' ), __( 'Guides to lights and dry suits. When we own something, we tell you what we’d change.', 'dffl' ) ),
				) as $way ) :
					?>
					<div><h3><?php $link( $way[0], $way[1], 'about-way' ); ?></h3><p><?php echo esc_html( $way[2] ); ?></p></div>
				<?php endforeach; ?>
			</div>
			<a class="dive-link about-in" href="<?php echo esc_url( $dives ); ?>" target="_blank" rel="noopener"><?php echo dffl_icon( 'mask' ); // phpcs:ignore ?><?php esc_html_e( 'Dive in', 'dffl' ); ?></a>
			<p class="about-credit"><?php esc_html_e( 'Roatán underwater photos: Gustavo Markiewicz,', 'dffl' ); ?> <a href="https://www.instagram.com/deep.uw.photos/" target="_blank" rel="noopener">Deep Photos</a>.</p>
		</div>
	</section>
</main>
<?php
get_footer();
