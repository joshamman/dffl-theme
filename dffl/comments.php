<?php
/**
 * Native threaded comments and reply form, including paginated discussions.
 *
 * @package DFFL
 */

defined( 'ABSPATH' ) || exit;

if ( post_password_required() ) {
	return;
}
?>
<section id="comments" class="comments-area dffl-comments wrap" aria-label="<?php esc_attr_e( 'Discussion', 'dffl' ); ?>">
	<?php if ( have_comments() ) : ?>
		<h2>
			<?php
			$count = get_comments_number();
			/* translators: %s is the number of published comments. */
			printf( esc_html( _n( '%s comment', '%s comments', $count, 'dffl' ) ), esc_html( number_format_i18n( $count ) ) );
			?>
		</h2>
		<ol class="comment-list">
			<?php wp_list_comments( array( 'style' => 'ol', 'avatar_size' => 40, 'short_ping' => true ) ); ?>
		</ol>
		<?php the_comments_pagination(); ?>
		<?php if ( ! comments_open() ) : ?>
			<p><?php esc_html_e( 'This discussion is closed.', 'dffl' ); ?></p>
		<?php endif; ?>
	<?php endif; ?>
	<?php
	comment_form(
		array(
			'title_reply_before' => '<h2 id="reply-title" class="comment-reply-title">',
			'title_reply_after'  => '</h2>',
			'class_submit'       => 'submit button',
		)
	);
	?>
</section>
