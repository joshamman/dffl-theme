<?php
/**
 * The dive log page builder at /log: Steve's answers, and which pages people build.
 *
 * The builder is a plain page that lives beside WordPress. This file gives it three
 * addresses: log-steve (words in, a choice of pieces out), log-made (the recipe of a page
 * that became a PDF) and log-used (how often each ready page was made).
 *
 * The model only chooses from a list, and the page checks its answer before using it.
 * Dives are never sent here. What people type to Steve is passed on and not kept.
 *
 * It uses the Cloudflare key saved under Appearance, Ask Steve, but has its own switch and
 * its own share of the free daily calls, so "Only you" there doesn't turn this off.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

const DFFL_LOG_DAILY = 200; // Model calls a day, out of DFFL_ASK_DAILY.
const DFFL_LOG_ROWS  = 5000; // Different pages to remember.
const DFFL_LOG_SIZE  = 12000; // Longest recipe to keep, in bytes. The largest ready page is well under this.
// The ready pages in layouts.js, and "paper": built from a photo of a paper page. Only these names are counted.
const DFFL_LOG_PAGES = array( 'cave', 'ccr', 'dffl', 'easy', 'empty', 'fish', 'four', 'free', 'kids', 'list', 'memory', 'notes', 'paper', 'photo', 'simple', 'student', 'teach', 'tech', 'two', 'work' );

function dffl_log_ready() {
	$key = dffl_ask_options();
	return $key['account'] && $key['token'] && 'off' !== get_option( 'dffl_log_steve', 'on' );
}

/** Requests must come from the site itself. */
function dffl_log_from_here( $request ) {
	$from = $request->get_header( 'origin' );
	return ! $from || wp_parse_url( $from, PHP_URL_HOST ) === wp_parse_url( home_url(), PHP_URL_HOST );
}

/* ---- Steve ---- */

/** One call to the model. Returns its answer as an array, or an error. */
function dffl_log_model( $words, $now ) {
	$key      = dffl_ask_options();
	$user     = 'Diver: ' . $words . ( $now ? "\nCurrent page: " . implode( ' ', $now ) : '' );
	$response = wp_remote_post(
		'https://api.cloudflare.com/client/v4/accounts/' . rawurlencode( $key['account'] ) . '/ai/run/' . DFFL_ASK_MODEL,
		array(
			'timeout'     => 10,
			'redirection' => 0, // The key goes to Cloudflare and nowhere else.
			'user-agent'  => 'DFFL theme',
			'headers'    => array( 'Authorization' => 'Bearer ' . $key['token'], 'Content-Type' => 'application/json' ),
			'body'       => wp_json_encode( array(
				'messages'              => array(
					array( 'role' => 'system', 'content' => file_get_contents( __DIR__ . '/log-prompt.txt' ) ), // phpcs:ignore WordPress.WP.AlternativeFunctions
					array( 'role' => 'user', 'content' => $user ),
				),
				'temperature'           => 0,
				'max_completion_tokens' => 250,
				'chat_template_kwargs'  => array( 'enable_thinking' => false ),
			) ),
		)
	);
	if ( is_wp_error( $response ) ) {
		return $response;
	}
	$code = wp_remote_retrieve_response_code( $response );
	$data = json_decode( wp_remote_retrieve_body( $response ), true );
	if ( 200 !== $code || empty( $data['success'] ) ) {
		return new WP_Error( 'dffl_ask_' . $code, 'log: ' . $code );
	}
	$text = $data['result']['choices'][0]['message']['content'] ?? $data['result']['response'] ?? '';
	$text = is_string( $text ) ? $text : '';
	$from = strpos( $text, '{' );
	$to   = strrpos( $text, '}' );
	$pick = false !== $from && $to > $from ? json_decode( substr( $text, $from, $to - $from + 1 ), true ) : null;
	if ( ! is_array( $pick ) ) {
		return new WP_Error( 'dffl_ask_reply', 'log: no answer that the site can read' );
	}
	// Only the keys the page knows, only plain values. The page checks each code again.
	$out = array();
	foreach ( array( 'base', 'add', 'drop', 'top', 'boxes', 'lines', 'u', 'per', 'big', 'color', 'size' ) as $name ) {
		$value = $pick[ $name ] ?? null;
		if ( is_array( $value ) ) {
			$value = array_values( array_slice( array_map( 'dffl_log_plain', array_filter( $value, 'is_scalar' ) ), 0, 40 ) );
		} elseif ( null !== $value && ! is_int( $value ) ) {
			$value = is_scalar( $value ) ? dffl_log_plain( $value ) : null;
		}
		if ( null !== $value ) {
			$out[ $name ] = $value;
		}
	}
	return $out;
}

function dffl_log_plain( $value ) {
	return mb_substr( sanitize_text_field( (string) $value ), 0, 60 );
}

/** Counts this call. The builder's own share first, then the site's. */
function dffl_log_allowed() {
	$today = gmdate( 'Y-m-d' );
	$day   = get_option( 'dffl_log_day' );
	$used  = is_array( $day ) && $today === $day[0] ? (int) $day[1] : 0;
	if ( $used >= DFFL_LOG_DAILY || ! dffl_ask_allowed() ) {
		return false;
	}
	update_option( 'dffl_log_day', array( $today, $used + 1 ), false );
	return true;
}

function dffl_log_steve( $request ) {
	if ( ! dffl_log_from_here( $request ) ) {
		return new WP_Error( 'dffl_log_origin', __( 'Ask from the site itself.', 'dffl' ), array( 'status' => 403 ) );
	}
	$words = sanitize_text_field( $request['q'] );
	if ( mb_strlen( $words ) < 3 ) {
		return new WP_Error( 'dffl_log_short', __( 'Say a little more.', 'dffl' ), array( 'status' => 400 ) );
	}
	$now   = array_slice( array_filter( (array) $request['now'], static function ( $code ) {
		return is_string( $code ) && preg_match( '~^[a-z0-9]{2,10}$~', $code );
	} ), 0, 70 );
	if ( ! dffl_log_ready() || ! dffl_log_allowed() ) {
		return new WP_Error( 'dffl_log_busy', __( 'Steve is away.', 'dffl' ), array( 'status' => 503 ) ); // The page matches words by itself.
	}
	$pick = dffl_log_model( $words, $now );
	if ( is_wp_error( $pick ) ) {
		update_option( 'dffl_ask_error', array( time(), $pick->get_error_message() ), false );
		if ( in_array( $pick->get_error_code(), array( 'dffl_ask_401', 'dffl_ask_403', 'dffl_ask_429' ), true ) ) {
			set_transient( 'dffl_ask_wait', 1, 10 * MINUTE_IN_SECONDS );
		}
		return new WP_Error( 'dffl_log_busy', __( 'Steve is away.', 'dffl' ), array( 'status' => 503 ) );
	}
	return array( 'a' => $pick );
}

/* ---- Which pages people build ---- */

function dffl_log_table() {
	global $wpdb;
	$table = $wpdb->prefix . 'dffl_log_pages';
	if ( '1' !== get_option( 'dffl_log_table' ) ) {
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		dbDelta( "CREATE TABLE $table (
  id char(32) NOT NULL,
  kind varchar(8) NOT NULL,
  layout varchar(20) NOT NULL,
  recipe mediumtext NOT NULL,
  levels varchar(200) NOT NULL DEFAULT '',
  n int(10) unsigned NOT NULL,
  first_day date NOT NULL,
  last_day date NOT NULL,
  PRIMARY KEY  (id),
  KEY kind (kind,n)
) " . $wpdb->get_charset_collate() . ';' );
		// A host that refuses new tables gets asked again later, and nothing else breaks.
		if ( $table === $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $table ) ) ) ) { // phpcs:ignore WordPress.DB
			update_option( 'dffl_log_table', '1' );
		}
	}
	return $table;
}

/** Keeps a page's design if every word in it is ours. Anything else becomes "…". */
function dffl_log_recipe( $lay ) {
	static $ours;
	$ours = $ours ?? array_flip( (array) json_decode( file_get_contents( __DIR__ . '/log-words.json' ), true ) ) + array( 'cells' => 1, 'more' => 1 ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	$word = static function ( $v ) use ( $ours ) {
		return is_string( $v ) && isset( $ours[ $v ] ) ? $v : '…';
	};
	if ( ! is_array( $lay ) || ! isset( $lay['p'] ) || ! is_array( $lay['p'] ) ) {
		return null;
	}
	$out = array( 'per' => in_array( $lay['per'] ?? 0, array( 1, 2, 3, 4, 6 ), true ) ? $lay['per'] : 1, 'color' => $word( $lay['color'] ?? 'ink' ), 'tint' => empty( $lay['tint'] ) ? 0 : 1 );
	if ( ! empty( $lay['room'] ) ) {
		$out['room'] = 1;
	}
	$out['p'] = array( array(), array() );
	foreach ( array( 0, 1 ) as $side ) {
		foreach ( array_slice( is_array( $lay['p'][ $side ] ?? null ) ? $lay['p'][ $side ] : array(), 0, 80 ) as $b ) {
			if ( ! is_array( $b ) || ! isset( $b['t'] ) || ! is_string( $b['t'] ) || ! isset( $ours[ $b['t'] ] ) ) {
				continue;
			}
			$piece = array( 't' => $b['t'] );
			foreach ( array( 'k', 'l', 's', 'f' ) as $k ) {
				if ( isset( $b[ $k ] ) && is_string( $b[ $k ] ) ) {
					$piece[ $k ] = $word( $b[ $k ] );
				}
			}
			foreach ( array( 'x', 'w', 'h', 'g', 'r', 'c', 'f', 'st' ) as $k ) {
				if ( isset( $b[ $k ] ) && is_int( $b[ $k ] ) ) {
					$piece[ $k ] = max( 0, min( 120, $b[ $k ] ) );
				}
			}
			foreach ( array( 'o', 'q', 's' ) as $k ) {
				if ( isset( $b[ $k ] ) && is_array( $b[ $k ] ) ) {
					$piece[ $k ] = array_map( static function ( $v ) use ( $word, $b, $ours, $k ) {
						if ( 'cells' === $b['t'] && 'q' === $k ) {
							return is_string( $v ) && preg_match( '~^\d{1,4}$~D', $v ) ? $v : '10'; // How wide a box is.
						}
						if ( 'cells' === $b['t'] && 'o' === $k && is_string( $v ) ) { // "what it holds~its name|unit". The unit is left out.
							$at   = strpos( $v, '~' );
							$key  = false === $at ? '' : substr( $v, 0, $at );
							$name = explode( '|', false === $at ? $v : substr( $v, $at + 1 ) )[0];
							return ( isset( $ours[ $key ] ) ? $key : '' ) . '~' . ( '' === $name ? '' : $word( $name ) );
						}
						return 'nums' === $b['t'] && '…' === $word( $v ) ? '…|' : $word( $v ); // A number needs its "|".
					}, array_values( array_slice( $b[ $k ], 0, 40 ) ) );
				}
			}
			$out['p'][ $side ][] = $piece;
		}
	}
	return $out['p'][0] || $out['p'][1] ? $out : null;
}

function dffl_log_add( $id, $kind, $layout, $recipe, $levels = '' ) {
	global $wpdb;
	$table = dffl_log_table();
	$day   = gmdate( 'Y-m-d' );
	// phpcs:disable WordPress.DB
	if ( $wpdb->query( $wpdb->prepare( "UPDATE $table SET n = n + 1, last_day = %s, levels = IF( %s = '', levels, %s ) WHERE id = %s", $day, $levels, $levels, $id ) ) ) {
		return;
	}
	if ( (int) $wpdb->get_var( "SELECT COUNT(*) FROM $table" ) < DFFL_LOG_ROWS ) {
		$wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO $table (id, kind, layout, recipe, levels, n, first_day, last_day) VALUES (%s, %s, %s, %s, %s, 1, %s, %s)", $id, $kind, $layout, $recipe, $levels, $day, $day ) );
	}
	// phpcs:enable
}

function dffl_log_made( $request ) {
	if ( ! dffl_log_from_here( $request ) || strlen( $request->get_body() ) > 30000 ) {
		return new WP_Error( 'dffl_log_origin', __( 'Not from here.', 'dffl' ), array( 'status' => 403 ) );
	}
	// A few a visitor, so nobody can run up the numbers. The mark is gone in an hour.
	$who  = 'dffl_log_by_' . substr( wp_hash( $_SERVER['REMOTE_ADDR'] ?? '' ), 0, 20 ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	$many = (int) get_transient( $who );
	$lay  = dffl_log_recipe( $request['lay'] );
	if ( ! $lay || $many >= 12 ) {
		return array( 'ok' => false );
	}
	set_transient( $who, $many + 1, HOUR_IN_SECONDS );
	$layout = in_array( $request['from'], DFFL_LOG_PAGES, true ) ? $request['from'] : '';
	$recipe = wp_json_encode( $lay, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
	if ( ! $recipe || strlen( $recipe ) > DFFL_LOG_SIZE ) {
		return array( 'ok' => false );
	}
	// Where the sliders stood, such as "who2 dive2 weight4 gas0". Anything else is dropped.
	$levels = is_string( $request['levels'] ) && preg_match( '~^[a-z]{2,8}[0-4]( [a-z]{2,8}[0-4]){0,19}$~D', $request['levels'] ) ? $request['levels'] : '';
	dffl_log_add( md5( $recipe ), 'page', $layout, $recipe, $levels );
	if ( $layout ) {
		dffl_log_add( 'used-' . $layout, 'used', $layout, '' );
	}
	return array( 'ok' => true );
}

function dffl_log_used() {
	global $wpdb;
	$table = dffl_log_table();
	$out   = array();
	foreach ( (array) $wpdb->get_results( "SELECT layout, n FROM $table WHERE kind = 'used'" ) as $row ) { // phpcs:ignore WordPress.DB
		if ( in_array( $row->layout, DFFL_LOG_PAGES, true ) ) {
			$out[ $row->layout ] = (int) $row->n;
		}
	}
	$answer = new WP_REST_Response( (object) $out );
	$answer->header( 'Cache-Control', 'public, max-age=600' );
	return $answer;
}

add_action( 'rest_api_init', static function () {
	register_rest_route( 'dffl/v1', '/log-steve', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'args'                => array(
			'q'   => array( 'type' => 'string', 'required' => true, 'minLength' => 3, 'maxLength' => 300 ),
			'now' => array( 'type' => 'array', 'default' => array(), 'maxItems' => 90 ),
		),
		'callback'            => 'dffl_log_steve',
	) );
	register_rest_route( 'dffl/v1', '/log-made', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'dffl_log_made' ) );
	register_rest_route( 'dffl/v1', '/log-used', array( 'methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => 'dffl_log_used' ) );
} );

/* ---- Appearance, Log pages ---- */

/** The address that opens a page in the builder. Same packing as the builder's own links. */
function dffl_log_link( $recipe ) {
	return home_url( '/log/#P1' ) . rtrim( strtr( base64_encode( gzdeflate( $recipe, 9 ) ), '+/', '-_' ), '=' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
}

add_action( 'admin_menu', static function () {
	add_theme_page( __( 'Log pages', 'dffl' ), __( 'Log pages', 'dffl' ), 'manage_options', 'dffl-log', 'dffl_log_screen' );
} );

function dffl_log_screen() {
	global $wpdb;
	if ( isset( $_POST['dffl_log'] ) && check_admin_referer( 'dffl_log' ) ) {
		update_option( 'dffl_log_steve', empty( $_POST['steve'] ) ? 'off' : 'on' );
		echo '<div class="notice notice-success"><p>' . esc_html__( 'Saved.', 'dffl' ) . '</p></div>';
	}
	$table = dffl_log_table();
	$rows  = $wpdb->get_results( "SELECT * FROM $table WHERE kind = 'page' ORDER BY n DESC, last_day DESC LIMIT 60" ); // phpcs:ignore WordPress.DB
	$day   = get_option( 'dffl_log_day' );
	$used  = is_array( $day ) && gmdate( 'Y-m-d' ) === $day[0] ? (int) $day[1] : 0;
	$key   = dffl_ask_options();
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Log pages', 'dffl' ); ?></h1>
		<form method="post">
			<?php wp_nonce_field( 'dffl_log' ); ?>
			<p><label><input type="checkbox" name="steve" value="1" <?php checked( 'off' !== get_option( 'dffl_log_steve', 'on' ) ); ?>> <?php esc_html_e( 'Let everyone ask Steve for a log page. This works even when Ask Steve is on “Only you”.', 'dffl' ); ?></label></p>
			<p><?php
				/* translators: 1: calls used, 2: calls allowed. */
				printf( esc_html__( 'Steve’s AI built %1$d of %2$d pages today. Past that, a simple word match takes over.', 'dffl' ), (int) $used, (int) DFFL_LOG_DAILY );
				if ( ! $key['account'] || ! $key['token'] ) {
					echo ' ' . esc_html__( 'There is no Cloudflare key yet, so the word match does all of it.', 'dffl' );
				}
			?></p>
			<p><button class="button button-primary" name="dffl_log" value="1"><?php esc_html_e( 'Save', 'dffl' ); ?></button></p>
		</form>
		<h2><?php esc_html_e( 'Visitor limits', 'dffl' ); ?></h2>
		<p><?php
			/* translators: %s: an internet address. */
			printf( esc_html__( 'This site sees your address as %s.', 'dffl' ), '<code>' . esc_html( sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ?? '' ) ) ) . '</code>' );
			echo ' ' . esc_html__( 'Open this screen on Wi-Fi, then on your phone with Wi-Fi off. The two addresses should differ. If they are the same, all visitors share one limit, and Steve may turn people away too soon.', 'dffl' );
		?></p>
		<h2><?php esc_html_e( 'Pages people made into a PDF', 'dffl' ); ?></h2>
		<p><?php esc_html_e( 'Most made first. “…” stands for words a visitor wrote. Those never reach us.', 'dffl' ); ?></p>
		<table class="widefat striped"><thead><tr><th><?php esc_html_e( 'Times', 'dffl' ); ?></th><th><?php esc_html_e( 'Started from', 'dffl' ); ?></th><th><?php esc_html_e( 'Pieces', 'dffl' ); ?></th><th><?php esc_html_e( 'Sliders', 'dffl' ); ?></th><th><?php esc_html_e( 'Last made', 'dffl' ); ?></th><th></th></tr></thead><tbody>
		<?php foreach ( $rows as $row ) :
			$lay   = json_decode( $row->recipe, true );
			$names = array();
			foreach ( array_merge( $lay['p'][0], $lay['p'][1] ) as $b ) {
				$names[] = ! empty( $b['l'] ) ? $b['l'] : ( $b['k'] ?? ( 'nums' === $b['t'] ? implode( ', ', $b['o'] ) : $b['t'] ) );
			}
			?>
			<tr><td><?php echo (int) $row->n; ?></td><td><?php echo esc_html( $row->layout ? $row->layout : '–' ); ?></td><td><?php echo esc_html( implode( ' · ', $names ) ); ?></td><td><?php echo esc_html( $row->levels ); ?></td><td><?php echo esc_html( $row->last_day ); ?></td><td><a href="<?php echo esc_url( dffl_log_link( $row->recipe ) ); ?>"><?php esc_html_e( 'Open', 'dffl' ); ?></a></td></tr>
		<?php endforeach; ?>
		</tbody></table>
	</div>
	<?php
}
