# Isaac release notes

This branch builds on 68ba7718. It keeps existing levels, XP and exercise IDs. The rank names change for most established users. Level 100+ now displays Legend. The automatic outfit follows the highest tier seen on this browser. The rank chip shows the equipped outfit, and Profile and share cards report the current earned rank. A manual selection persists on this device. Cosmetics are not part of backup or cloud sync. Clearing website storage resets them.

Profile has front and back portraits for nine ranks. The header uses cropped helmets. Today tints a neutral helmet and maps the workout's primary and supporting groups to the approved Isaac illustration. The 21 group names match this app's catalogue. Left and right are combined because the log has no consistent per-side data. The old 3D demo videos are unchanged.

Training shows completed working sets in the seven calendar dates ending today. For an exercise engaging a group directly and indirectly, direct wins. Sets affect multiple muscles, so do not sum the counts as total workout volume. Untagged custom movements do not contribute. The optional load estimate halves by local calendar day. The effort multiplier is 1 without RIR or clamp(1.1 − 0.08 × RIR, 0.7, 1.15) when recorded. Supporting load counts half. Thresholds of 3, 1.5 and 0.6 are display heuristics. Neither the artwork nor the estimate should be used to establish readiness or injury risk.

## Maintenance

Keep anatomy.js and the two media/isaac-*.webp images together. They use 380 × 744 coordinates. The older tools/mannequin/trace.py is for the legacy design and would overwrite anatomy.js. The six rank sheets are original EasySport references used as SVG viewports. The EasySport wordmark is outlined Poppins ExtraBold Italic. Run node tools/release.cjs after changing assets, then node tools/release.cjs --check.

Run node --test tests/*.test.cjs and the browser suites in docs/HANDOFF.md with Playwright and Chromium. Also run node tests/isaac.cjs. Before merging, review on physical iOS with a test profile, including offline updates and long names. No hosted account, new server or data migration is required.
