# Hollow Keep Blender source

`hollow_keep_town.blend` is the editable Blender 5 scene for the complete static town and keep set. Its GLB export is `../models/hollow_keep_town.glb` and its review render is `../../outputs/hollow_keep_town_preview.png`.

## Regenerate

Open the project with Blender and run `tools/blender_build_town.py` through the connected Blender MCP. The script rebuilds named meshes, materials, the preview render, the editable `.blend`, and the runtime GLB. `tools/run_blender_build.py` sends that script to the running Blender MCP service using the locally installed `uv` environment.

## Coordinate and gameplay notes

- The scene origin is the center of Hollow Keep (`CASTLE.x`, `CASTLE.z`); Blender's Z-up authoring coordinates are converted to Three.js Y-up on export.
- Architecture is a static visual bundle. `castle.js` keeps the animated outer gate and throne portcullis in the game scene, and retains the existing gameplay colliders, boss encounter, and progression interactions.
- Town props, homes, market stalls, well, lamps, smithy, chapel forecourt, outer walls, gatehouse, keep, and boss arena are included. Characters, enemies, weapons, and armor are excluded.
- Materials are embedded in the GLB; the file contains no camera, lighting rig, terrain plane, or character assets.
