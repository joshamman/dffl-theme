<?php
/**
 * Dashboard updates. WordPress asks the theme's own repository, named in the
 * Update URI header of style.css, whether a newer version is there.
 *
 * The repository holds update.json, such as {"version":"1.0.3"}, and one
 * dffl-<version>.zip per release. Nothing about the site is sent with the request.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

/**
 * Answers WordPress's update check for this theme.
 *
 * @param array|false $update     Update offered so far.
 * @param array       $theme_data Theme headers.
 * @param string      $stylesheet Theme directory being checked.
 * @return array|false
 */
function dffl_check_update( $update, $theme_data, $stylesheet ) {
	if ( get_template() !== $stylesheet ||
		! preg_match( '~^https://github\.com/([\w.-]+/[\w.-]+?)/?$~', $theme_data['UpdateURI'], $repo ) ) {
		return $update;
	}
	$files    = 'https://raw.githubusercontent.com/' . $repo[1] . '/main/';
	$response = wp_safe_remote_get(
		$files . 'update.json',
		array(
			'timeout'    => 8,
			'user-agent' => 'DFFL theme',
		)
	);
	if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
		return $update;
	}
	$latest = json_decode( wp_remote_retrieve_body( $response ), true );
	if ( ! is_array( $latest ) || ! isset( $latest['version'] ) || ! is_string( $latest['version'] ) ||
		! preg_match( '~^\d+(\.\d+){1,3}$~', $latest['version'] ) ) {
		return $update;
	}
	$details = array(
		'theme'   => $stylesheet,
		'version' => $latest['version'],
		'url'     => 'https://github.com/' . $repo[1],
		'package' => $files . 'dffl-' . $latest['version'] . '.zip',
	);
	foreach ( array( 'requires', 'requires_php', 'tested' ) as $key ) {
		if ( isset( $latest[ $key ] ) && is_string( $latest[ $key ] ) ) {
			$details[ $key ] = $latest[ $key ];
		}
	}
	return $details;
}
add_filter( 'update_themes_github.com', 'dffl_check_update', 10, 3 );
