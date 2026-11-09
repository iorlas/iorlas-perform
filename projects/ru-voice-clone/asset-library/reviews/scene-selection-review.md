# Selected baseline review

The user authorized visual selection from the full NAS collection and saving the chosen designs for reuse. Fifteen versioned design records are frozen under `asset-library/baselines/`; the actual reviewer is the session, and no owner artistic approval is claimed. Thirteen distinct NAS source models contribute to these records (the same wall source produces two architectural variants), plus an original radiator design.

The complete visual catalog covers 3,199 source FBX files in 160 rendered sheets. `catalog-verification.json` checks all cells, sheet dimensions, nonuniform model content and source IDs: no missing/blank model previews or render errors. A preview does not mean a model was semantically classified; only the selected annotations have that review.

Selected set: timber floor, north/west plaster walls, cross-mullioned window, sectional radiator, rectangular wooden table, smartphone, handled mug, closed hardback, ladder-back chair, pantry, lidded jar, capped dairy carton, upholstered sofa and round side table. The floor uses source-scale tiles; the wall has a real window aperture. The pantry's original door/handle are articulated, its closed-model front is hollowed into a frame, and two usable shelves are added. The radiator is a purpose-built original model because no matching old sectional design was identified in the reviewed categories; it is not misattributed to the NAS.

Metric relationships were resolved and inspected: phone/mug/book rest on the table, the chair faces it with a clear walking path, the window sits in its aperture, and jar/carton sit on the lower shelf. The character's numeric grip target matches the imported handle, and the door opens about its actual right hinge. Earlier rest-transform and blocked-interior failures were corrected before freezing.

Actual review evidence: the single-camera `cinematic-review.png`, the four-pane `workspace-review.png`, and the live `Review.command` workspace in `worlds/do-vesny/godot-poc`. The latter is the preferred inspection layout: one scene/clock, simultaneous views and scrubbing. The earlier sequential diagnostic stills are retained as optional technical evidence.

Limits retained: the actor is an animated planar SVG cutout; top/side views intentionally reveal that. The animation is authored, not general navigation or 3D character IK. Baseline hashes and source provenance are checked, while final aesthetic judgment remains open to viewer feedback.
# Architectural revision — 2026-11-09

The user found the freestanding pantry unconvincing as a room reveal. Current staging replaces it with the original `film.room-doorway.v1`: full-height panelled door, brass lever, architraves, threshold, skirting and an L partition meeting the existing north wall. The room behind contains the existing sofa and table; the table is staged beside the sofa in the doorway sightline, with jar and carton supported on its top. The original pantry baseline and cabinet cut remain available unchanged.

The new design was inspected in closed/open release frames and the simultaneous four-view workspace. It is session-curated, not owner-approved. The window aperture remains unobstructed; separate transparent panes transmit light while the frame retains shadows. Winter sky/sun and per-surface shaders are scene look settings in `look.json`, not edits to the frozen NAS source models. The library now contains sixteen frozen designs; fifteen are instantiated in this set.

Evidence: `worlds/do-vesny/godot-poc/renders/preview.png`, `workspace-review.png`, current twelve-second cut, updated source/metric preflight and runtime sky/shadow/contact checks. Earlier selection notes below describe the cabinet revision historically.
