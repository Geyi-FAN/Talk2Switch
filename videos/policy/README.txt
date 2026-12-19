SHINE in Action — main-camera references
Each file is named CASE-INDEX.jpg. INDEX refers to the third field in
task.points, which may differ from the order on screen. sources.json
lists the source frame and approximate time on the published clip clock.

Switch and Answer: unmodified 224 x 224 JPEGs from pnp/raw/policy_inputs.
Talk-to-Act: crops from the left (scene) half of CASE-views.mp4, using
crop=270:270:148:0,scale=224:224:flags=lanczos. These six cases do not
include saved inference images. Reference frames may precede the action
to show an unobstructed target.

mainTargets (act.js) contains manual (x, y) annotations in the 224 x 224
image. The top left pixel is (0, 0). The animation in the presentation
uses separate Sony coordinates from targets.js. Lines illustrate motion
towards a target. They are not measured end-effector trajectories.
