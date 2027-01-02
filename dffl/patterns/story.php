<?php
/**
 * Title: Story post
 * Slug: dffl/story
 * Categories: text
 * Post Types: post
 * Viewport Width: 1440
 * Description: A full-width story with a big photo behind each part. Pick the template "Story" for the post.
 *
 * Each section is one moment. data-photo is what fills the screen behind it. Both versions of the post come from the same words and pictures.
 *   s-block s-left / s-right / s-mid   where the words stand       s-low   words at the bottom, picture in full view
 *   s-big    large running text        s-line   a line that stands out     s-huge   the biggest words, one to four of them
 *   s-sun / s-mint / s-cream   colors        s-plate   dark panel behind words on a busy picture      s-in   comes up as you scroll
 *   s-shot   cut-out pictures          s-still   a picture for the plain version only
 */
?>
<!-- wp:html -->
<section data-photo="https://dffl.com/wp-content/uploads/your-photo.webp"><div class="s-block s-left"><p class="s-in s-big">Start in the middle of it. Then say <span class="s-huge s-cream">the big thing.</span></p><img class="s-still" src="https://dffl.com/wp-content/uploads/your-photo.webp" alt="What is in the photo" width="1600" height="900" loading="lazy"></div></section>
<!-- /wp:html -->

<!-- wp:html -->
<section data-photo="https://dffl.com/wp-content/uploads/your-next-photo.webp"><div class="s-block s-mid s-low"><p class="s-in"><span class="s-line">One line, and the whole photo.</span></p><img class="s-still" src="https://dffl.com/wp-content/uploads/your-next-photo.webp" alt="What is in the photo" width="1600" height="900" loading="lazy"></div></section>
<!-- /wp:html -->

<!-- wp:html -->
<p class="dffl-signoff"><strong>DFFL:</strong> Write a new meaning that fits this post.</p>
<!-- /wp:html -->
