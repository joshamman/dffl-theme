<?php
// Runs only inside the private preview: made-up ads, to see how the places look when they are filled.
require_once '/wordpress/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
$ads = array();
foreach ( array(
	'front'   => array( 'wide.png', 'Bubble & Daughters', 'Bubble & Daughters. Regulators that breathe easy. Made-up ad.', true ),
	'article' => array( 'card.png', 'Two Tank Tuesday', 'Two Tank Tuesday dive trips. Made-up ad.', true ),
	'list'    => array( 'low.png', 'Dry Goods Dive Co.', 'Dry Goods Dive Co. Everything but the water. Made-up ad.', false ),
	'log'     => array( 'low.png', 'Dry Goods Dive Co.', 'Dry Goods Dive Co. Everything but the water. Made-up ad.', true ),
) as $place => $ad ) {
	$up = wp_upload_bits( $ad[0], null, file_get_contents( '/preview/ads/' . $ad[0] ) );
	$at = wp_insert_attachment( array( 'post_mime_type' => 'image/png', 'post_title' => $ad[1], 'post_status' => 'inherit' ), $up['file'] );
	wp_update_attachment_metadata( $at, wp_generate_attachment_metadata( $at, $up['file'] ) );
	$ads[ $place ] = array( 'use' => 'picture', 'image' => $at, 'link' => 'https://example.com/' . $place, 'name' => $ad[1], 'alt' => $ad[2], 'paid' => $ad[3] );
}
update_option( 'dffl_ads', $ads );
