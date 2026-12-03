# Transparent country maps

Built-in image_gen extracted black ink masks from supplied maps; native SVG filters render white strokes and a soft white glow. Interiors and exterior are transparent.

## switzerland

Asset: `switzerland-outline-glow.svg`

Final prompt:

Edit the attached Switzerland map. Extract ONLY its exact BLACK cartographic ink strokes onto a fully transparent background. All white/gray areas, outside the country AND inside every enclosed canton, must have alpha=0. Keep strokes BLACK, no glow, no colors, no white pixels or filled regions. Preserve the Swiss outline, enclaves and all canton boundaries faithfully with same orientation and aspect ratio and a modest transparent margin. Omit the SWITZERLAND title and flag above the map: only the actual map linework remains. No new words or frame. Website SVG filters will render strokes white with a subtle glow later. Output pure black lines on transparent RGBA, every enclosed region empty.
