<?php
/**
 * Title: Story post
 * Slug: dffl/story
 * Categories: text
 * Post Types: post
 * Viewport Width: 1440
 * Description: A full-width story, one big picture after the other. Pick the template "Story" for the post.
 *
 * Every part is an ordinary section with its own picture. Both versions of the post come from the same words and pictures.
 *   s-band   words on their own, big      s-bright   the same on a light ground      s-photo   a photo, words at the bottom left
 *   s-left   a wide picture, words on its dark left side (add s-plate to s-words for a dark panel)      s-over   picture above, words below in two halves
 *   s-side   words next to a cut-out      s-parts with s-three   three cut-outs side by side
 *   s-big    large running text           s-line   a line that stands out            s-huge   the biggest words, one to four of them
 *   s-sun / s-mint / s-cream   colors     s-tag    a label on a picture: up, down, left or right of the spot --x, --y (--tx, --ty on upright screens)
 *   s-play   plays once when it comes into view. Three in a post at most, and only transform and opacity.
 */
?>
<!-- wp:html -->
<section class="s-band"><p class="s-big">Start in the middle of it. Then say <span class="s-cream">the big thing.</span></p></section>
<!-- /wp:html -->

<!-- wp:html -->
<section class="s-photo"><figure class="s-fig"><img src="https://dffl.com/wp-content/uploads/your-photo.webp" alt="What is in the photo" width="1600" height="900" loading="lazy"></figure><div class="s-words"><p class="s-big">A sentence or two, and then <span class="s-huge s-cream">three big words.</span></p></div></section>
<!-- /wp:html -->

<!-- wp:html -->
<section class="s-left"><figure class="s-fig"><img src="https://dffl.com/wp-content/uploads/your-wide-photo.webp" alt="What is in the photo" width="1800" height="900" loading="lazy"><div class="s-tags" aria-hidden="true"><span class="s-tag up" style="--x:70%;--y:40%">A label</span></div></figure><div class="s-words"><p class="s-big">This picture is twice as wide as it is high, and dark on the left.</p></div></section>
<!-- /wp:html -->

<!-- wp:html -->
<p class="dffl-signoff"><strong>DFFL:</strong> Write a new meaning that fits this post.</p>
<!-- /wp:html -->
