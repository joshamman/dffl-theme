<?php
/**
 * The privacy page.
 *
 * The first time this version runs, it puts the page up once, if the site has no published privacy page.
 * After that the page belongs to the site: edit it in WordPress like any other. No update touches it again.
 *
 * @package DFFL
 */
defined( 'ABSPATH' ) || exit;

add_action( 'init', static function () {
	if ( wp_installing() || is_customize_preview() || get_template() !== get_option( 'template' ) ) {
		return;
	}
	// add_option() says no when the note is already there, so two visitors at once can't make two pages.
	if ( false !== get_option( 'dffl_privacy_page' ) || ! add_option( 'dffl_privacy_page', 'started' ) ) {
		return;
	}
	$old = (int) get_option( 'wp_page_for_privacy_policy' );
	if ( $old && 'publish' === get_post_status( $old ) ) {
		update_option( 'dffl_privacy_page', 'theirs' );
		return;
	}
	$words = file_get_contents( get_theme_file_path( 'inc/privacy.txt' ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	if ( ! $words ) {
		return;
	}
	// WordPress makes a draft with this address on every new site. It stays a draft, one address over.
	$draft = get_page_by_path( 'privacy-policy' );
	if ( $draft && 'publish' === $draft->post_status ) {
		update_option( 'dffl_privacy_page', 'theirs' );
		return;
	}
	if ( $draft ) {
		wp_update_post( array( 'ID' => $draft->ID, 'post_name' => 'privacy-policy-draft' ) );
	}
	$owner = get_users( array( 'role' => 'administrator', 'number' => 1, 'orderby' => 'ID', 'fields' => 'ID' ) );
	remove_action( 'transition_post_status', '_wp_auto_add_pages_to_menu', 10 ); // The footer links to it. The menu doesn't need to.
	$page = wp_insert_post( array(
		'post_type'      => 'page',
		'post_status'    => 'publish',
		'post_title'     => 'Privacy',
		'post_name'      => 'privacy-policy',
		'post_author'    => $owner ? (int) $owner[0] : 0,
		'post_content'   => wp_slash( str_replace( '[date]', wp_date( 'F j, Y' ), $words ) ),
		'comment_status' => 'closed',
		'ping_status'    => 'closed',
	), true );
	add_action( 'transition_post_status', '_wp_auto_add_pages_to_menu', 10, 3 );
	if ( is_wp_error( $page ) ) {
		update_option( 'dffl_privacy_page', 'failed' );
		return;
	}
	update_option( 'wp_page_for_privacy_policy', $page );
	update_option( 'dffl_privacy_page', $page );
}, 99 );

add_action( 'wp_enqueue_scripts', static function () {
	if ( is_privacy_policy() ) {
		wp_enqueue_style( 'dffl-privacy', get_theme_file_uri( 'assets/css/privacy.css' ), array( 'dffl-reading', 'dffl-posters' ), DFFL_VERSION );
	}
}, 20 );
