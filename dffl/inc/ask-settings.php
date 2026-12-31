<?php
/**
 * Appearance, Ask Steve: the Cloudflare key, who sees the box, and what visitors asked in vain.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

add_action( 'admin_menu', static function () {
	add_theme_page( __( 'Ask Steve', 'dffl' ), __( 'Ask Steve', 'dffl' ), 'manage_options', 'dffl-ask', 'dffl_ask_page' );
} );

add_action( 'admin_post_dffl_ask', static function () {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You can’t change this.', 'dffl' ), 403 );
	}
	check_admin_referer( 'dffl_ask' );
	$sent = wp_unslash( $_POST ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	$back = admin_url( 'themes.php?page=dffl-ask' );
	if ( isset( $sent['clear'] ) ) {
		delete_option( 'dffl_ask_missed' );
		wp_safe_redirect( $back );
		exit;
	}
	$old   = dffl_ask_options();
	$text  = static function ( $key ) use ( $sent ) {
		return isset( $sent[ $key ] ) && is_string( $sent[ $key ] ) ? trim( $sent[ $key ] ) : '';
	};
	$token = $text( 'token' );
	$show  = $text( 'show' );
	$new   = array(
		// A pasted dashboard address works as well: the ID is in it.
		'account' => preg_match( '~(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])~i', $text( 'account' ), $id ) ? strtolower( $id[0] ) : '',
		'token'   => isset( $sent['forget'] ) ? '' : ( preg_match( '~^[\w-]{20,200}$~', $token ) ? $token : $old['token'] ),
		'show'    => in_array( $show, array( 'off', 'me', 'all' ), true ) ? $show : 'off',
	);
	update_option( 'dffl_ask', $new, false );
	delete_transient( 'dffl_ask_wait' );
	delete_option( 'dffl_ask_dives' ); // Read the dive log again now.
	delete_option( 'dffl_ask_error' );
	$result = array( 'ok' => false, 'say' => '' );
	if ( '' !== $token && $token !== $new['token'] && ! isset( $sent['forget'] ) ) {
		$result['say'] = __( 'That doesn’t look like a Cloudflare key, so it was not saved. Copy it again and paste only the key.', 'dffl' );
	} elseif ( ! $new['account'] || ! $new['token'] ) {
		$result['say'] = __( 'Saved. Ask Steve stays off until both the account ID and the key are here.', 'dffl' );
	} else {
		$question = __( 'What light should I get for murky lake water?', 'dffl' );
		$list     = dffl_ask_passages()['list'];
		$ranked   = dffl_ask_rank( $question, $list )[0];
		$pick     = dffl_ask_model( $question, $list, array_slice( array_keys( $ranked ), 0, 16 ) );
		if ( is_wp_error( $pick ) ) {
			/* translators: %s: error message. */
			$result['say'] = sprintf( __( 'Saved, but the test failed. Cloudflare said: %s', 'dffl' ), $pick->get_error_message() );
		} else {
			$result = array(
				'ok'  => true,
				/* translators: 1: question, 2: paragraph from a post. */
				'say' => sprintf( __( 'Saved, and the key works. Test question: “%1$s” The model picked: “%2$s”', 'dffl' ), $question, $pick['ids'] ? $list[ $pick['ids'][0] ]['text'] : __( 'nothing', 'dffl' ) ),
			);
		}
	}
	set_transient( 'dffl_ask_result_' . get_current_user_id(), $result, 5 * MINUTE_IN_SECONDS );
	wp_safe_redirect( $back );
	exit;
} );

function dffl_ask_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$o      = dffl_ask_options();
	$result = get_transient( 'dffl_ask_result_' . get_current_user_id() );
	delete_transient( 'dffl_ask_result_' . get_current_user_id() );
	$day    = get_option( 'dffl_ask_day' );
	$error  = get_option( 'dffl_ask_error' );
	$missed = get_option( 'dffl_ask_missed', array() );
	$who    = array(
		'off' => __( 'Nobody', 'dffl' ),
		'me'  => __( 'Only me, while I’m signed in', 'dffl' ),
		'all' => __( 'Everyone', 'dffl' ),
	);
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Ask Steve', 'dffl' ); ?></h1>
		<p><?php esc_html_e( 'Visitors ask a question in the search box, and Steve shows them the paragraph, the dive or the animal that answers it.', 'dffl' ); ?></p>
		<?php if ( is_array( $result ) && $result['say'] ) : ?>
			<div class="notice inline <?php echo $result['ok'] ? 'notice-success' : 'notice-warning'; ?>"><p><?php echo esc_html( $result['say'] ); ?></p></div>
		<?php endif; ?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" autocomplete="off">
			<input type="hidden" name="action" value="dffl_ask">
			<?php wp_nonce_field( 'dffl_ask' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="ask-account"><?php esc_html_e( 'Cloudflare account ID', 'dffl' ); ?></label></th>
					<td><input class="regular-text code" id="ask-account" name="account" value="<?php echo esc_attr( $o['account'] ); ?>" aria-describedby="ask-account-help">
					<p class="description" id="ask-account-help"><?php esc_html_e( 'Or paste the web address of your Cloudflare dashboard. The ID is in it.', 'dffl' ); ?></p></td>
				</tr>
				<tr>
					<th scope="row"><label for="ask-token"><?php esc_html_e( 'Cloudflare key', 'dffl' ); ?></label></th>
					<td><input class="regular-text code" type="password" id="ask-token" name="token" value="" autocomplete="new-password" placeholder="<?php echo $o['token'] ? esc_attr__( 'Saved. Paste a new one to replace it.', 'dffl' ) : ''; ?>" aria-describedby="ask-token-help">
					<p class="description" id="ask-token-help"><?php esc_html_e( 'Cloudflare calls it a Workers AI API token. It stays on your server, and this page never shows it again.', 'dffl' ); ?></p>
					<?php if ( $o['token'] ) : ?><p><label><input type="checkbox" name="forget" value="1"> <?php esc_html_e( 'Delete the saved key', 'dffl' ); ?></label></p><?php endif; ?></td>
				</tr>
				<tr>
					<th scope="row"><?php esc_html_e( 'Who sees it', 'dffl' ); ?></th>
					<td><fieldset><legend class="screen-reader-text"><?php esc_html_e( 'Who sees it', 'dffl' ); ?></legend>
					<?php $now = $o['token'] ? $o['show'] : 'me'; foreach ( $who as $value => $label ) : ?>
						<label><input type="radio" name="show" value="<?php echo esc_attr( $value ); ?>" <?php checked( $now, $value ); ?>> <?php echo esc_html( $label ); ?></label><br>
					<?php endforeach; ?></fieldset></td>
				</tr>
			</table>
			<?php submit_button( __( 'Save and test the key', 'dffl' ) ); ?>
		</form>
		<h2><?php esc_html_e( 'Today', 'dffl' ); ?></h2>
		<p><?php
			/* translators: 1: questions sent today, 2: daily limit. */
			echo esc_html( sprintf( __( '%1$d of %2$d questions sent to Cloudflare. The count starts again at midnight UTC. After the last one, a plain word match answers until then.', 'dffl' ), is_array( $day ) && gmdate( 'Y-m-d' ) === $day[0] ? $day[1] : 0, DFFL_ASK_DAILY ) );
		?></p>
		<p><?php
			$dives = dffl_ask_dives();
			$maps  = count( array_filter( array_column( $dives, 'map' ) ) );
			/* translators: 1: paragraphs, 2: dives, 3: animals. */
			echo esc_html( sprintf( __( 'Steve can search %1$d paragraphs from your posts, %2$d dives and %3$d animals. New dives on the dive site join within a day.', 'dffl' ), count( dffl_ask_passages()['list'] ), $maps, count( preg_grep( '~^#wild/~', array_column( $dives, 'go' ) ) ) ) );
		?></p>
		<?php if ( is_array( $error ) ) : ?>
			<p><?php
				/* translators: 1: time since, 2: error message. */
				echo esc_html( sprintf( __( 'Last problem, %1$s ago: %2$s', 'dffl' ), human_time_diff( $error[0] ), $error[1] ) );
			?></p>
		<?php endif; ?>
		<h2><?php esc_html_e( 'What to write next', 'dffl' ); ?></h2>
		<?php if ( $missed && is_array( $missed ) ) : ?>
			<p><?php esc_html_e( 'Visitors asked these, and nothing on the site had an answer. Newest first.', 'dffl' ); ?></p>
			<ul class="ul-disc">
				<?php foreach ( $missed as $question => $times ) : ?>
					<li><?php echo esc_html( $question . ( $times > 1 ? ' (' . $times . ')' : '' ) ); ?></li>
				<?php endforeach; ?>
			</ul>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="dffl_ask"><input type="hidden" name="clear" value="1">
				<?php wp_nonce_field( 'dffl_ask' ); submit_button( __( 'Clear the list', 'dffl' ), 'secondary', 'submit', false ); ?>
			</form>
		<?php else : ?>
			<p><?php esc_html_e( 'Questions the site doesn’t answer will show up here.', 'dffl' ); ?></p>
		<?php endif; ?>
	</div>
	<?php
}
