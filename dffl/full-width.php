<?php
/**
 * Template Name: Full width • page builder
 * Template Post Type: page
 */
defined( 'ABSPATH' ) || exit;
get_header();
?>
<main id="main" tabindex="-1">
<?php
while ( have_posts() ) {
	the_post();
	the_content();
	wp_link_pages();
}
?>
</main>
<?php get_footer(); ?>
