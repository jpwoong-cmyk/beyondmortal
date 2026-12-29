# Beyond Mortal

[Character preview](https://jpwoong-cmyk.github.io/beyondmortal/)

Two adult fantasy character studies in white linen. Select a character, drag to rotate, and use the framing controls to compare faces and full figures. The viewer uses WebGL 2 and loads eight pre-rendered angles per framing when WebGL is unavailable.

## Character assets

[Portrait detail](https://jpwoong-cmyk.github.io/beyondmortal/?quality=studio) opens the close-up viewer. [Game detail](https://jpwoong-cmyk.github.io/beyondmortal/?quality=game) starts at full body with smaller meshes and textures, a lower pixel ratio cap and baked shading only. Browsers reporting Save-Data use game detail by default. Each visit downloads only the selected pair of models.

| Detail | GLB | Triangles | Bytes |
| --- | --- | ---: | ---: |
| Portrait | [Male](assets/male.glb) | 97,594 | 966,328 |
| Portrait | [Female](assets/female.glb) | 88,976 | 875,816 |
| Game | [Male](assets/male-game.glb) | 34,143 | 305,824 |
| Game | [Female](assets/female-game.glb) | 31,627 | 269,812 |

The models use metres, Y up and +Z forward. Root nodes are named `Male` and `Female`. Each GLB has embedded textures, baked vertex shading and separate hair and clothing. Use a glTF 2.0 loader with support for `EXT_meshopt_compression` and `KHR_mesh_quantization`. See `studio.js` for the Three.js setup.

These are static meshes. Skeletal rigging, movement and combat animations are still pending.

## Local preview

Serve the repository root with a static HTTP server, e.g. `python -m http.server 8080`, then open http://localhost:8080/.

## Credits

Adapted from Dan Ulrich’s Body Male – Realistic and Body Female – Realistic (Blender Studio Human Base Meshes v1.2.0, CC0), with custom facial shaping, hair, eyes, AI-assisted complexion textures, materials and linen wraps. [Source bundle](https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.2.0.zip). Three.js and Cinzel license notices are included.
