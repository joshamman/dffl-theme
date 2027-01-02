<?php
// Runs only inside the private preview: puts the copied public articles into it.
require_once '/wordpress/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
update_option( 'blogname', 'DFFL' );
update_option( 'blogdescription', 'Dive Far. Find Life.' );
$GLOBALS['wp_rewrite']->set_permalink_structure( '/%postname%/' );
wp_delete_post( 1, true );
foreach ( json_decode( file_get_contents( '/preview/.cache/posts.json' ), true ) as $p ) {
	$id = wp_insert_post( wp_slash( array(
		'import_id'    => $p['id'],
		'post_title'   => html_entity_decode( $p['title'], ENT_QUOTES ),
		'post_name'    => $p['slug'],
		'post_status'  => 'publish',
		'post_author'  => 1,
		'post_date'    => str_replace( 'T', ' ', $p['date'] ),
		'post_content' => "<!-- wp:html -->\n" . $p['content'] . "\n<!-- /wp:html -->",
		'post_excerpt' => wp_strip_all_tags( $p['excerpt'] ),
	) ) );
	foreach ( array( 'category', 'post_tag' ) as $tax ) {
		$ids = array();
		foreach ( $p['terms'] as $t ) {
			if ( $t['tax'] === $tax ) {
				$term  = get_term_by( 'slug', $t['slug'], $tax );
				$ids[] = $term ? $term->term_id : wp_insert_term( $t['name'], $tax, array( 'slug' => $t['slug'] ) )['term_id'];
			}
		}
		if ( $ids ) {
			wp_set_object_terms( $id, $ids, $tax );
		}
	}
	if ( ! empty( $p['art'] ) ) {
		$up = wp_upload_bits( $p['art'], null, file_get_contents( '/preview/.cache/art/' . $p['art'] ) );
		$at = wp_insert_attachment( array( 'post_mime_type' => wp_check_filetype( $p['art'] )['type'], 'post_title' => $p['slug'], 'post_status' => 'inherit' ), $up['file'], $id );
		wp_update_attachment_metadata( $at, wp_generate_attachment_metadata( $at, $up['file'] ) );
		set_post_thumbnail( $id, $at );
	}
}
// Saved as the site's owner would: without that, WordPress strips <picture>.
wp_set_current_user( 1 );
kses_init();
// Posts waiting to go live in a post template of their own: story/<name>.html, or compare/<name>.html.
foreach ( array( 599 => array( 'story/gopro.html', 'story.php' ), 544 => array( 'compare/masters.html', 'compare.php' ), 529 => array( 'compare/suits.html', 'compare.php' ), 534 => array( 'compare/lights.html', 'compare.php' ), 527 => array( 'compare/layers.html', 'compare.php' ) ) as $id => $new ) {
	if ( get_post( $id ) && is_file( '/work/' . $new[0] ) ) {
		wp_update_post( wp_slash( array( 'ID' => $id, 'post_content' => file_get_contents( '/work/' . $new[0] ) ) ) );
		update_post_meta( $id, '_wp_page_template', $new[1] );
	}
}
wp_insert_post( array( 'post_type' => 'page', 'post_title' => 'About', 'post_name' => 'about', 'post_status' => 'publish', 'post_author' => 1, 'post_content' => '' ) );
flush_rewrite_rules();
