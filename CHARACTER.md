# Storm Island • adult scout pilot
The fitting room and local player use two indexed meshes (36,530 / 6,712 triangles). Remote silhouettes retain the lightweight renderer. Browsers without gzip stream support keep the built-in avatar.

## Asset provenance
- MPFB 2.0.18 core hm08 and young-adult male shape targets from https://extensions.blender.org/add-ons/mpfb/ (archive SHA-256 c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad).
- MakeHuman system CC0 pack at https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html — male_casualsuit01, shoes04, short04, low-poly eyes, young_lightskinned_male_diffuse and bluegreen_eye. Adult proportions blended, outfit recolored and marked, hair adjusted and face shaded for this pilot.
- Core data and outputs under CC0 1.0. See https://static.makehumancommunity.org/about/license.html and https://static.makehumancommunity.org/mpfb/faq/can_i_sell_models.html. No add-on software included.

Blender poses were checked separately. The web asset stores positions, baked vertex color and triangle indices in gzip form. The browser poses the limbs procedurally. No runtime GLB loader, PBR texture maps or imported animation clips are required.

The five permanent paid suits now use the same indexed base and original geometry for their accessories. The high detail fitting room samples a masked face region of the CC0 young_lightskinned_male_diffuse map and a grayscale fabric map from male_casualsuit01. The low-detail gameplay mesh retains baked vertex shading. The home screen counts Israel calendar months from January 2027, with a read-only preview of season 1 beforehand.
