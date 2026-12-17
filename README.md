# Linen & Oak — House Cleaning · Phase 3 review
This is a refinement of the approved V4 portfolio website for a fictional Dallas cleaning business. Phase 1 (approved): a matched kitchen comparison, expanded quote form, conditional recurring-care frequency, required five-digit ZIP, and a mobile sticky quotation CTA.

Open `index.html` in your browser or serve the repository root using any static web server. No package manager or build step is required.

The quote form is a safe demo: it validates the fields and displays loading and success feedback without sending or storing information. A Formspree integration is prepared, but the owner deliberately requested to leave it unconnected until later. If the owner wants real delivery, set the form's `data-endpoint` to the verified Formspree endpoint and test with nonpersonal sample details. Connected mode changes the notice and handles network errors. Do not publish the form as a live submission endpoint without confirming the recipient.

Kitchen before image: generated from the original kitchen-after.webp using built-in image editing. The new image is normalized to the original dimensions and a CSS mask minimizes scene shift outside the countertop. The pair is illustrative, not an actual service result. Pricing, reviews, photographs, coverage, cleaning scope, hours and contact details are illustrative demo content.

Phase 2 revised: the owner preferred the original alternating Services layout, four-room checklist, and separate final CTA, so these are restored from Phase 1. The redundant Why Linen & Oak block remains removed, and Phase 2 content order and navigation remain. The separate CTA follows the quote section and links back to the form. The tablet navigation uses the same disclosure menu as mobile to accommodate the longer link list. Pricing, form fields, and Phase 1 interactions are unchanged.

Live portfolio: https://teoyeejay-oss.github.io/house-cleaning-website/ Phase 3 adds fictional scenario-style testimonials and clearly marked sample FAQ policies, replaces the vague Move-In / Out bullet, keeps quote/FAQ/footer visible without scroll animation, plays remaining reveals only once, and darkens muted text. The revised Phase 2 Services, Checklist, and independent final CTA are retained.

Validation: source/anchor checks, mock interaction and one-time animation tests, simulated CSS breakpoint selection at 1440, 768, 390, and 320 px, and contrast calculations (tested text/background pairs >= 4.5:1). Browser visual, touch and screen-reader tests and live email delivery are not verified.

FAQ refinement: the answer height animates smoothly on opening and closing (320 ms), including reversal during rapid clicks. Native details/summary controls and reduced-motion support remain intact.
