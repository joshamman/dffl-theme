<?php
/**
 * Title: Gear comparison post
 * Slug: dffl/compare
 * Categories: text
 * Post Types: post
 * Viewport Width: 1440
 * Description: Big cut-out pictures, three picks and a table that reads at a glance. Pick the template "Gear comparison" for the post.
 *
 * The full example is Masters of the Deep. In the table, --v is a share of the biggest value (1 is the full width):
 *   c-bar    a bar               c-disc   a circle (use the square root of the share, so the area is right)
 *   c-fan    a beam: --v is its real angle, such as 120deg      c-burst   striped, for a number that does not last
 * Pictures: cut-outs without a background. Every product links to its maker with our tags.
 */
?>
<!-- wp:html -->
<div class="c-star"><img src="https://dffl.com/wp-content/uploads/your-cut-out.webp" alt="Maker and model" width="1000" height="700"></div>
<!-- /wp:html -->

<!-- wp:more -->
<!--more-->
<!-- /wp:more -->

<!-- wp:html -->
<section class="c-picks" aria-labelledby="c-short"><h2 id="c-short">Too long; didn’t read</h2><ul>
<li><span class="c-pic"><img src="https://dffl.com/wp-content/uploads/your-cut-out.webp" alt="" width="1000" height="700" loading="lazy"></span><p><strong>Best for most:</strong> Say which one, why, and what it costs.</p></li>
<li class="c-wide"><p><strong>Before you buy:</strong> One thing to check first.</p></li></ul></section>
<!-- /wp:html -->

<!-- wp:html -->
<section class="c-side"><div class="c-head"><h2>Side by side</h2><p>Explain the numbers in two sentences.</p></div>
<table class="c-board" role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Model</th><th role="columnheader" scope="col">Time</th><th role="columnheader" scope="col">Price</th></tr></thead><tbody role="rowgroup">
<tr role="row"><th role="rowheader" scope="row"><img src="https://dffl.com/wp-content/uploads/your-cut-out.webp" alt="" width="1000" height="700" loading="lazy">Maker and model</th><td role="cell" data-l="Time"><span class="c-bar" aria-hidden="true"><i style="--v:.6"></i></span><span>3 hours</span></td><td role="cell" data-l="Price"><span><b>$100</b></span></td></tr>
</tbody></table></section>
<!-- /wp:html -->
