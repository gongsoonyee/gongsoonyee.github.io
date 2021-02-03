/*
 * pixel-planets.js — animated pixel-art planets rendered with WebGL2.
 *
 * This is a port (Godot 4 canvas_item shaders -> GLSL ES 3.00) of PixelPlanets
 * by Deep-Fold: https://github.com/Deep-Fold/PixelPlanets
 * Original app: Pixel Planet Generator, https://deep-fold.itch.io/pixel-planet-generator
 * Palettes, seeds and a few parameters were adjusted to resemble solar-system bodies.
 *
 * MIT License
 *
 * Copyright (c) 2020 Deep-Fold
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * API:
 *   const r = PixelPlanets.create();          // null if WebGL2/shaders unavailable
 *   r.render(timeSeconds);                     // once per frame, renders all 11 planets
 *   r.draw(ctx2d, level, x, y, radius);        // body radius = radius; ring/flares extend beyond
 */
(function () {
  'use strict';

  var VERT = '#version 300 es\n' +
    'out vec2 vUV;\n' +
    'void main(){ vec2 p = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));\n' +
    '  vUV = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }\n';

  // Shared prelude: uniforms + helpers that are identical across the original shaders.
  // UV/COLOR macros keep the ported bodies close to the Godot source (UV is y-down there too).
  var HEAD = '#version 300 es\nprecision highp float;\n' +
    'in vec2 vUV; out vec4 fragColor;\n#define UV vUV\n#define COLOR fragColor\n' +
    'const bool should_dither = true;\n' +
    'uniform float pixels, rotation, time_speed, size, seed, time;\n' +
    'uniform vec2 light_origin;\nuniform int OCTAVES;\n';

  function rand(modv, mul) {
    return 'float rand(vec2 coord){' +
      (modv ? 'coord = mod(coord, vec2(' + modv + ')*round(size));' : '') +
      'return fract(sin(dot(coord.xy, vec2(12.9898,78.233))) * ' + mul + ' * seed);}\n';
  }

  var COMMON = [
    'float noise(vec2 coord){ vec2 i = floor(coord); vec2 f = fract(coord);',
    '  float a = rand(i); float b = rand(i + vec2(1.0, 0.0)); float c = rand(i + vec2(0.0, 1.0)); float d = rand(i + vec2(1.0, 1.0));',
    '  vec2 cubic = f * f * (3.0 - 2.0 * f);',
    '  return mix(a, b, cubic.x) + (c - a) * cubic.y * (1.0 - cubic.x) + (d - b) * cubic.x * cubic.y; }',
    'float fbm(vec2 coord){ float value = 0.0; float scale = 0.5;',
    '  for (int i = 0; i < OCTAVES; i++){ value += noise(coord) * scale; coord *= 2.0; scale *= 0.5; } return value; }',
    'bool dither(vec2 uv1, vec2 uv2){ return mod(uv1.x + uv2.y, 2.0 / pixels) <= 1.0 / pixels; }',
    'vec2 rotate(vec2 coord, float angle){ coord -= 0.5;',
    '  coord *= mat2(vec2(cos(angle), -sin(angle)), vec2(sin(angle), cos(angle))); return coord + 0.5; }',
    'vec2 spherify(vec2 uv){ vec2 centered = uv * 2.0 - 1.0; float z = sqrt(1.0 - dot(centered.xy, centered.xy));',
    '  vec2 sphere = centered / (z + 1.0); return sphere * 0.5 + 0.5; }',
    // by Leukbaars from https://www.shadertoy.com/view/4tK3zR (crater variant)
    'float circleNoiseC(vec2 uv){ float uv_y = floor(uv.y); uv.x += uv_y * .31; vec2 f = fract(uv);',
    '  float h = rand(vec2(floor(uv.x), floor(uv_y))); float m = length(f - 0.25 - (h * 0.5)); float r = h * 0.25;',
    '  return smoothstep(r - .10 * r, r, m); }',
    // cloud / turbulence variant
    'float circleNoise(vec2 uv){ float uv_y = floor(uv.y); uv.x += uv_y * .31; vec2 f = fract(uv);',
    '  float h = rand(vec2(floor(uv.x), floor(uv_y))); float m = length(f - 0.25 - (h * 0.5)); float r = h * 0.25;',
    '  return smoothstep(0.0, r, m * 0.75); }',
    'float crater(vec2 uv){ float c = 1.0;',
    '  for (int i = 0; i < 2; i++) c *= circleNoiseC((uv * size) + (float(i + 1) + 10.) + vec2(time * time_speed, 0.0));',
    '  return 1.0 - c; }',
    ''
  ].join('\n');

  var CLOUD_ALPHA = 'uniform float cloud_cover, stretch, cloud_curve, light_border_1, light_border_2;\n' +
    'uniform vec4 colors[4];\n' +
    'float cloud_alpha(vec2 uv){ float c_noise = 0.0;\n' +
    '  for (int i = 0; i < 9; i++) c_noise += circleNoise((uv * size * 0.3) + (float(i + 1) + 10.) + vec2(time * time_speed, 0.0));\n' +
    '  return fbm(uv * size + c_noise + vec2(time * time_speed, 0.0)); }\n';

  var STAR_CIRCLE = 'uniform float circle_amount, circle_scale;\n' +
    'float circle(vec2 uv){ float invert = 1.0 / circle_amount;\n' +
    '  if (mod(uv.y, invert * 2.0) < invert) uv.x += invert * 0.5;\n' +
    '  vec2 rand_co = floor(uv * circle_amount) / circle_amount; uv = mod(uv, invert) * circle_amount;\n' +
    '  float r = rand(rand_co); r = clamp(r, invert, 1.0 - invert); float circle = distance(uv, vec2(r));\n' +
    '  return smoothstep(circle, circle + 0.5, invert * circle_scale * rand(rand_co * 1.5)); }\n';

  var SRC = {
    // Asteroids/Asteroids.gdshader
    asteroid: [null, '15.5453', 'uniform vec4 colors[3];\n' +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels; bool dith = dither(uv, UV);\n' +
      '  float d = distance(uv, vec2(0.5)); uv = rotate(uv, rotation);\n' +
      '  float n = fbm(uv * size); float n2 = fbm(uv * size + (rotate(light_origin, rotation)-0.5) * 0.5);\n' +
      '  float n_step = step(0.2, n - d); float n2_step = step(0.2, n2 - d);\n' +
      '  float noise_rel = (n2_step + n2) - (n_step + n);\n' +
      '  float c1 = crater(uv); float c2 = crater(uv + (light_origin-0.5)*0.03);\n' +
      '  vec4 col = colors[1];\n' +
      '  if (noise_rel < -0.06 || (noise_rel < -0.04 && (dith || !should_dither))) col = colors[0];\n' +
      '  if (noise_rel > 0.05 || (noise_rel > 0.03 && (dith || !should_dither))) col = colors[2];\n' +
      '  if (c1 > 0.4) col = colors[1];\n' +
      '  if (c2 < c1) col = colors[2];\n' +
      '  COLOR = vec4(col.rgb, n_step * col.a); }\n'],
    // NoAtmosphere/NoAtmosphere.gdshader
    ground: ['1.0,1.0', '15.5453', 'uniform float dither_size, light_border_1, light_border_2;\nuniform vec4 colors[3];\n' +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels;\n' +
      '  float d_circle = distance(uv, vec2(0.5)); float d_light = distance(uv, light_origin);\n' +
      '  float a = step(d_circle, 0.49999); bool dith = dither(uv, UV); uv = rotate(uv, rotation);\n' +
      '  float fbm1 = fbm(uv); d_light += fbm(uv*size+fbm1+vec2(time*time_speed, 0.0))*0.3;\n' +
      '  float dither_border = (1.0/pixels)*dither_size; vec4 col = colors[0];\n' +
      '  if (d_light > light_border_1) { col = colors[1]; if (d_light < light_border_1 + dither_border && (dith || !should_dither)) col = colors[0]; }\n' +
      '  if (d_light > light_border_2) { col = colors[2]; if (d_light < light_border_2 + dither_border && (dith || !should_dither)) col = colors[1]; }\n' +
      '  COLOR = vec4(col.rgb, a * col.a); }\n'],
    // NoAtmosphere/Craters.gdshader
    craters: ['1.0,1.0', '15.5453', 'uniform float light_border;\nuniform vec4 colors[2];\n' +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels;\n' +
      '  float d_circle = distance(uv, vec2(0.5)); float d_light = distance(uv, light_origin);\n' +
      '  float a = step(d_circle, 0.49999); uv = rotate(uv, rotation); uv = spherify(uv);\n' +
      '  float c1 = crater(uv); float c2 = crater(uv + (light_origin-0.5)*0.03); vec4 col = colors[0];\n' +
      '  a *= step(0.5, c1);\n' +
      '  if (c2 < c1-(0.5-d_light)*2.0) col = colors[1];\n' +
      '  if (d_light > light_border) col = colors[1];\n' +
      '  a *= step(d_circle, 0.5); COLOR = vec4(col.rgb, a * col.a); }\n'],
    // DryTerran (shader embedded in DryTerran.tscn)
    dry: ['2.0,1.0', '43758.5453', 'uniform float light_distance1, light_distance2;\nuniform vec4 colors[5];\nuniform int n_colors;\n' +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels; bool dith = dither(uv, UV);\n' +
      '  float d_circle = distance(uv, vec2(0.5)); float a = step(d_circle, 0.49999);\n' +
      '  uv = spherify(uv); float d_light = distance(uv, light_origin); uv = rotate(uv, rotation);\n' +
      '  float f = fbm(uv*size+vec2(time*time_speed, 0.0));\n' +
      '  d_light = smoothstep(-0.3, 1.2, d_light);\n' +
      '  if (d_light < light_distance1) d_light *= 0.9;\n' +
      '  if (d_light < light_distance2) d_light *= 0.9;\n' +
      '  float c = d_light*pow(f,0.8)*3.5;\n' +
      '  if (dith || !should_dither) { c += 0.02; c *= 1.05; }\n' +
      '  float posterize = min(floor(c*4.0)/4.0, 1.0);\n' +
      '  vec4 col = colors[clamp(int(posterize * float(n_colors-1)), 0, 4)];\n' +
      '  COLOR = vec4(col.rgb, a * col.a); }\n'],
    // GasPlanet/GasPlanet.gdshader
    gas: ['1.0,1.0', '15.5453', CLOUD_ALPHA +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels; float d_light = distance(uv, light_origin);\n' +
      '  float d_circle = distance(uv, vec2(0.5)); float a = step(d_circle, 0.49999);\n' +
      '  uv = rotate(uv, rotation); uv = spherify(uv); uv.y += smoothstep(0.0, cloud_curve, abs(uv.x-0.4));\n' +
      '  float c = cloud_alpha(uv*vec2(1.0, stretch)); vec4 col = colors[0];\n' +
      '  if (c < cloud_cover + 0.03) col = colors[1];\n' +
      '  if (d_light + c*0.2 > light_border_1) col = colors[2];\n' +
      '  if (d_light + c*0.2 > light_border_2) col = colors[3];\n' +
      '  COLOR = vec4(col.rgb, step(cloud_cover, c) * a * col.a); }\n'],
    // LandMasses/PlanetUnder.gdshader (same body as NoAtmosphere ground, minus the fbm1 warp)
    under: ['2.0,1.0', '15.5453', 'uniform float dither_size, light_border_1, light_border_2;\nuniform vec4 colors[3];\n' +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels; bool dith = dither(uv, UV);\n' +
      '  float d_light = distance(uv, light_origin); float d_circle = distance(uv, vec2(0.5)); float a = step(d_circle, 0.49999);\n' +
      '  uv = spherify(uv); uv = rotate(uv, rotation);\n' +
      '  d_light += fbm(uv*size+vec2(time*time_speed, 0.0))*0.3;\n' +
      '  float dither_border = (1.0/pixels)*dither_size; vec4 col = colors[0];\n' +
      '  if (d_light > light_border_1) { col = colors[1]; if (d_light < light_border_1 + dither_border && (dith || !should_dither)) col = colors[0]; }\n' +
      '  if (d_light > light_border_2) { col = colors[2]; if (d_light < light_border_2 + dither_border && (dith || !should_dither)) col = colors[1]; }\n' +
      '  COLOR = vec4(col.rgb, a * col.a); }\n'],
    // LandMasses/PlanetLandmass.gdshader
    land: ['2.0,1.0', '15.5453', 'uniform float light_border_1, light_border_2, land_cutoff;\nuniform vec4 colors[4];\n' +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels; float d_light = distance(uv, light_origin);\n' +
      '  float d_circle = distance(uv, vec2(0.5)); float a = step(d_circle, 0.49999);\n' +
      '  uv = rotate(uv, rotation); uv = spherify(uv);\n' +
      '  vec2 base_fbm_uv = uv*size+vec2(time*time_speed,0.0);\n' +
      '  float fbm1 = fbm(base_fbm_uv); float fbm2 = fbm(base_fbm_uv - light_origin*fbm1);\n' +
      '  float fbm3 = fbm(base_fbm_uv - light_origin*1.5*fbm1); float fbm4 = fbm(base_fbm_uv - light_origin*2.0*fbm1);\n' +
      '  if (d_light < light_border_1) fbm4 *= 0.9;\n' +
      '  if (d_light > light_border_1) { fbm2 *= 1.05; fbm3 *= 1.05; fbm4 *= 1.05; }\n' +
      '  if (d_light > light_border_2) { fbm2 *= 1.3; fbm3 *= 1.4; fbm4 *= 1.8; }\n' +
      '  d_light = pow(d_light, 2.0)*0.1; vec4 col = colors[3];\n' +
      '  if (fbm4 + d_light < fbm1) col = colors[2];\n' +
      '  if (fbm3 + d_light < fbm1) col = colors[1];\n' +
      '  if (fbm2 + d_light < fbm1) col = colors[0];\n' +
      '  COLOR = vec4(col.rgb, step(land_cutoff, fbm1) * a * col.a); }\n'],
    // LandMasses/Clouds.gdshader
    clouds: ['1.0,1.0', '15.5453', CLOUD_ALPHA +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels; float d_light = distance(uv, light_origin);\n' +
      '  float a = step(length(uv-vec2(0.5)), 0.49999); float d_to_center = distance(uv, vec2(0.5));\n' +
      '  uv = rotate(uv, rotation); uv = spherify(uv); uv.y += smoothstep(0.0, cloud_curve, abs(uv.x-0.4));\n' +
      '  float c = cloud_alpha(uv*vec2(1.0, stretch)); vec4 col = colors[0];\n' +
      '  if (c < cloud_cover + 0.03) col = colors[1];\n' +
      '  if (d_light + c*0.2 > light_border_1) col = colors[2];\n' +
      '  if (d_light + c*0.2 > light_border_2) col = colors[3];\n' +
      '  c *= step(d_to_center, 0.5); COLOR = vec4(col.rgb, step(cloud_cover, c) * a * col.a); }\n'],
    // GasPlanetLayers/GasLayers.gdshader
    layers: ['2.0,1.0', '15.5453', 'uniform float bands;\nuniform int n_colors;\nuniform vec4 colors[3];\nuniform vec4 dark_colors[3];\n' +
      'float turbulence(vec2 uv){ float c_noise = 0.0;\n' +
      '  for (int i = 0; i < 10; i++) c_noise += circleNoise((uv * size * 0.3) + (float(i+1)+10.) + vec2(time * time_speed, 0.0));\n' +
      '  return c_noise; }\n' +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels; float light_d = distance(uv, light_origin);\n' +
      '  bool dith = dither(uv, UV); float a = step(length(uv-vec2(0.5)), 0.49999);\n' +
      '  uv = rotate(uv, rotation); uv = spherify(uv);\n' +
      '  float band = fbm(vec2(0.0, uv.y*size*bands)); float turb = turbulence(uv);\n' +
      '  float fbm1 = fbm(uv*size); float fbm2 = fbm(uv*vec2(1.0, 2.0)*size+fbm1+vec2(-time*time_speed,0.0)+turb);\n' +
      '  fbm2 *= pow(band,2.0)*7.0; float light = fbm2 + light_d*1.8;\n' +
      '  fbm2 += pow(light_d, 1.0)-0.3; fbm2 = smoothstep(-0.2, 4.0-fbm2, light);\n' +
      '  if (dith && should_dither) fbm2 *= 1.1;\n' +
      '  float posterized = floor(fbm2*4.0)/2.0; vec4 col;\n' +
      '  if (fbm2 < 0.625) col = colors[clamp(int(posterized * float(n_colors - 1)), 0, 2)];\n' +
      '  else col = dark_colors[clamp(int((posterized-1.0) * float(n_colors - 1)), 0, 2)];\n' +
      '  COLOR = vec4(col.rgb, a * col.a); }\n'],
    // GasPlanetLayers/Ring.gdshader
    ring: ['2.0,1.0', '15.5453', 'uniform float ring_width, ring_perspective, scale_rel_to_planet;\nuniform int n_colors;\nuniform vec4 colors[3];\nuniform vec4 dark_colors[3];\n' +
      'void main(){ vec2 uv = floor(UV*pixels)/pixels; float light_d = distance(uv, light_origin);\n' +
      '  uv = rotate(uv, rotation); vec2 uv_center = uv - vec2(0.0, 0.5);\n' +
      '  uv_center *= vec2(1.0, ring_perspective); float center_d = distance(uv_center, vec2(0.5, 0.0));\n' +
      '  float ring = smoothstep(0.5-ring_width*2.0, 0.5-ring_width, center_d);\n' +
      '  ring *= smoothstep(center_d-ring_width, center_d, 0.4);\n' +
      '  if (uv.y < 0.5) ring *= step(1.0/scale_rel_to_planet, distance(uv, vec2(0.5)));\n' +
      '  uv_center = rotate(uv_center+vec2(0, 0.5), time*time_speed); ring *= fbm(uv_center*size);\n' +
      '  float posterized = min(floor((ring+pow(light_d, 2.0)*2.0)*4.0)/4.0, 2.0); vec4 col;\n' +
      '  if (posterized <= 1.0) col = colors[clamp(int(posterized * float(n_colors - 1)), 0, 2)];\n' +
      '  else col = dark_colors[clamp(int((posterized-1.0) * float(n_colors - 1)), 0, 2)];\n' +
      '  COLOR = vec4(col.rgb, step(0.28, ring) * col.a); }\n'],
    // Star/Star.gdshader
    star: ['1.0,1.0', '15.5453', 'uniform vec4 colors[4];\nuniform int n_colors;\nuniform float TILES;\n' +
      'vec2 Hash2(vec2 p){ float r = 523.0*sin(dot(p, vec2(53.3158, 43.6143))); return vec2(fract(15.32354 * r), fract(17.25865 * r)); }\n' +
      // Tileable cell noise by Dave_Hoskins from shadertoy: https://www.shadertoy.com/view/4djGRh
      'float Cells(vec2 p, float numCells){ p *= numCells; float d = 1.0e10;\n' +
      '  for (int xo = -1; xo <= 1; xo++) for (int yo = -1; yo <= 1; yo++) {\n' +
      '    vec2 tp = floor(p) + vec2(float(xo), float(yo)); tp = p - tp - Hash2(mod(tp, numCells / TILES)); d = min(d, dot(tp, tp)); }\n' +
      '  return sqrt(d); }\n' +
      'void main(){ vec2 pixelized = floor(UV*pixels)/pixels; float a = step(distance(pixelized, vec2(0.5)), .49999);\n' +
      '  bool dith = dither(UV, pixelized); pixelized = rotate(pixelized, rotation); pixelized = spherify(pixelized);\n' +
      '  float n = Cells(pixelized - vec2(time * time_speed * 2.0, 0), 10.0);\n' +
      '  n *= Cells(pixelized - vec2(time * time_speed * 1.0, 0), 20.0);\n' +
      '  n *= 2.; n = clamp(n, 0.0, 1.0); if (dith || !should_dither) n *= 1.3;\n' +
      '  float interpolate = floor(n * float(n_colors - 1)) / float(n_colors - 1);\n' +
      '  vec4 col = colors[clamp(int(interpolate * float(n_colors-1)), 0, 3)];\n' +
      '  COLOR = vec4(col.rgb, a * col.a); }\n'],
    // Star/StarBlobs.gdshader (circle_size renamed circle_scale to share circle())
    blobs: ['1.0,1.0', '15.5453', STAR_CIRCLE + 'uniform vec4 colors[1];\n' +
      'void main(){ vec2 pixelized = floor(UV*pixels)/pixels; vec2 uv = rotate(pixelized, rotation);\n' +
      '  float angle = atan(uv.x - 0.5, uv.y - 0.5); float d = distance(pixelized, vec2(0.5)); float c = 0.0;\n' +
      '  for (int i = 0; i < 15; i++) { float r = rand(vec2(float(i))); vec2 circleUV = vec2(d, angle);\n' +
      '    c += circle(circleUV*size - time * time_speed - (1.0/d) * 0.1 + r); }\n' +
      '  c *= 0.37 - d; c = step(0.07, c - d);\n' +
      '  COLOR = vec4(colors[0].rgb, c * colors[0].a); }\n'],
    // Star/StarFlares.gdshader
    flares: ['1.0,1.0', '15.5453', STAR_CIRCLE + 'uniform vec4 colors[2];\nuniform float storm_width, storm_dither_width, scale;\n' +
      'void main(){ vec2 pixelized = floor(UV*pixels)/pixels; bool dith = dither(UV, pixelized);\n' +
      '  pixelized = rotate(pixelized, rotation); vec2 uv = pixelized;\n' +
      '  float angle = atan(uv.x - 0.5, uv.y - 0.5) * 0.4; float d = distance(pixelized, vec2(0.5));\n' +
      '  vec2 circleUV = vec2(d, angle);\n' +
      '  float n = fbm(circleUV*size - time * time_speed);\n' +
      '  float nc = circle(circleUV*scale - time * time_speed + n);\n' +
      '  nc *= 1.5; float n2 = fbm(circleUV*size - time + vec2(100, 100)); nc -= n2 * 0.1;\n' +
      '  float a = 0.0;\n' +
      '  if (1.0 - d > nc) {\n' +
      '    if (nc > storm_width - storm_dither_width + d && (dith || !should_dither)) a = 1.0;\n' +
      '    else if (nc > storm_width + d) a = 1.0; }\n' +
      '  vec4 col = colors[clamp(int(floor(n2 + nc)), 0, 1)];\n' +
      '  a *= step(n2 * 0.25, d); COLOR = vec4(col.rgb, a * col.a); }\n']
  };

  function hex(h) {
    var n = parseInt(h.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, 1];
  }
  function pal(list) { return list.map(hex); }

  // Layer = { p: program, s: size relative to the body (node scale in the .tscn), tf: time factor from the
  // scene's .gd update_time(), u: uniforms from the .tscn }. time = t * round(size)*2/time_speed * tf (Planet.gd get_multiplier).
  function noAtmo(groundCols, craterCols, gSeed, cSeed) {
    return [
      { p: 'ground', s: 1, tf: 0.02, u: { rotation: 0, light_origin: [0.25, 0.25], time_speed: 0.4, dither_size: 2, light_border_1: 0.615, light_border_2: 0.729, colors: pal(groundCols), size: 8, OCTAVES: 4, seed: gSeed } },
      { p: 'craters', s: 1, tf: 0.02, u: { rotation: 0, light_origin: [0.25, 0.25], time_speed: 0.001, light_border: 0.465, colors: pal(craterCols), size: 5, seed: cSeed } }
    ];
  }
  function gasLayers(cols, dark, seed, bands, ring) {
    var l = [{ p: 'layers', s: 1, tf: 0.004, u: { rotation: 0, light_origin: [-0.1, 0.3], time_speed: 0.05, bands: bands, n_colors: 3, colors: pal(cols), dark_colors: pal(dark), size: 10.107, OCTAVES: 3, seed: seed } }];
    if (ring) l.push({ p: 'ring', s: 3, time: function (t) { return t * 314.15 * 0.004; }, u: { rotation: 0.3, light_origin: [0.3, 0.43], time_speed: 0.2, ring_width: 0.127, ring_perspective: 6, scale_rel_to_planet: 6, n_colors: 3, colors: pal(ring[0]), dark_colors: pal(ring[1]), size: 15, OCTAVES: 4, seed: 8.461 } });
    return l;
  }

  var PLANETS = [
    // 0 asteroid (update_time is a no-op in Asteroid.gd; we spin it slowly instead).
    // body: 0.45 because the rock only fills ~45% of its quad, so draw() zooms it to the requested radius.
    [{ p: 'asteroid', s: 1, body: 0.45, spin: 0.12, u: { light_origin: [0, 0], time_speed: 0.4, colors: pal(['#b8ab98', '#7d6f62', '#463c3a']), size: 5.294, OCTAVES: 2, seed: 1.567 } }],
    // 1 moon
    noAtmo(['#c9c8c2', '#8d8c8a', '#55555c'], ['#8d8c8a', '#55555c'], 1.012, 4.517),
    // 2 mercury
    noAtmo(['#bfae98', '#8a7867', '#56473f'], ['#8a7867', '#56473f'], 3.37, 7.13),
    // 3 mars
    [{ p: 'dry', s: 1, tf: 0.02, u: { rotation: 0, light_origin: [0.4, 0.3], light_distance1: 0.362, light_distance2: 0.525, time_speed: 0.1, colors: pal(['#ff8933', '#e64539', '#ad2f45', '#52333f', '#3d2936']), n_colors: 5, size: 8, OCTAVES: 3, seed: 1.175 } }],
    // 4 venus (base layer: colors[2] is unused because light_border_2 < light_border_1 in the scene)
    [{ p: 'gas', s: 1, tf: 0.005, u: { cloud_cover: 0, light_origin: [0.25, 0.25], time_speed: 0.7, stretch: 1, cloud_curve: 1.3, light_border_1: 0.692, light_border_2: 0.666, rotation: 0, colors: pal(['#c9a46b', '#c9a46b', '#000000', '#6e5338']), size: 9, OCTAVES: 5, seed: 5.939 } },
     { p: 'gas', s: 1, tf: 0.005, u: { cloud_cover: 0.538, light_origin: [0.25, 0.25], time_speed: 0.47, stretch: 1, cloud_curve: 1.3, light_border_1: 0.439, light_border_2: 0.746, rotation: 0, colors: pal(['#fdf2c6', '#efd796', '#d1b071', '#9c7c4f']), size: 9, OCTAVES: 5, seed: 5.939 } }],
    // 5 earth
    [{ p: 'under', s: 1, tf: 0.02, u: { rotation: 0, light_origin: [0.39, 0.39], time_speed: 0.1, dither_size: 2, light_border_1: 0.4, light_border_2: 0.6, colors: pal(['#4f9ee8', '#2f63c0', '#1a2a5c']), size: 5.228, OCTAVES: 3, seed: 10 } },
     { p: 'land', s: 1, tf: 0.02, u: { rotation: 0.2, light_origin: [0.39, 0.39], time_speed: 0.2, light_border_1: 0.32, light_border_2: 0.534, land_cutoff: 0.56, colors: pal(['#c8d45d', '#63ab3f', '#2f5753', '#283540']), size: 4.292, OCTAVES: 6, seed: 7.947 } },
     { p: 'clouds', s: 1, tf: 0.01, u: { rotation: 0, cloud_cover: 0.47, light_origin: [0.39, 0.39], time_speed: 0.47, stretch: 2, cloud_curve: 1.3, light_border_1: 0.52, light_border_2: 0.62, colors: pal(['#f5f6fa', '#c9ccdc', '#868ba8', '#4c5378']), size: 7.745, OCTAVES: 2, seed: 5.939 } }],
    // 6 neptune
    gasLayers(['#6f9cf2', '#4a6fdb', '#3150b0'], ['#223a87', '#18285e', '#10163a'], 2.71, 0.6),
    // 7 uranus
    gasLayers(['#cff4f2', '#a3e2e6', '#7fc8d3'], ['#5aa0b0', '#3e7487', '#284a5c'], 4.4, 0.35),
    // 8 saturn
    gasLayers(['#f4dc9e', '#e0bc78', '#b88f57'], ['#85613f', '#5c4033', '#33262a'], 6.314, 0.892,
      [['#f4dc9e', '#c9a46e', '#9a7650'], ['#5e4436', '#3f2f33', '#261f2a']]),
    // 9 jupiter (scene palette)
    gasLayers(['#eec39a', '#d9a066', '#8f563b'], ['#663931', '#45283c', '#222034'], 6.314, 0.892),
    // 10 sun: Blobs (2x) behind, Star body, StarFlares (2x) on top; colours from Star.gd starcolor1/starflarecolor1
    [{ p: 'blobs', s: 2, tf: 0.01, u: { colors: pal(['#ffffe4']), time_speed: 0.05, rotation: 0, seed: 3.078, circle_amount: 2, circle_scale: 1, size: 4.93, OCTAVES: 4 } },
     { p: 'star', s: 1, tf: 0.005, u: { time_speed: 0.05, rotation: 0, colors: pal(['#f5ffe8', '#ffd832', '#ff823b', '#7c191a']), n_colors: 4, seed: 4.837, size: 4.463, OCTAVES: 4, TILES: 1 } },
     { p: 'flares', s: 2, tf: 0.015, u: { colors: pal(['#ffd832', '#f5ffe8']), time_speed: 0.05, rotation: 0, storm_width: 0.3, storm_dither_width: 0, scale: 1, seed: 3.078, circle_amount: 2, circle_scale: 1, size: 1.6, OCTAVES: 4 } }]
  ];
  var RADII = [12, 16, 21, 27, 33, 40, 48, 56, 65, 76, 90];

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function create() {
    var canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false, alpha: true, depth: false, stencil: false });
    if (!gl) return null;
    try {
      var vs = compile(gl, gl.VERTEX_SHADER, VERT);
      var progs = {};
      Object.keys(SRC).forEach(function (k) {
        var src = SRC[k];
        var p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, HEAD + rand(src[0], src[1]) + COMMON + src[2]));
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        var uni = {};
        for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
          var info = gl.getActiveUniform(p, i);
          uni[info.name.replace('[0]', '')] = { loc: gl.getUniformLocation(p, info.name), type: info.type };
        }
        progs[k] = { p: p, uni: uni };
      });
    } catch (e) {
      if (window.console) console.warn('PixelPlanets: shader setup failed', e);
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return null;
    }

    // Sprite sheet: one row of square cells; 1 texel = 1 art pixel.
    var cells = [], x = 0, h = 0;
    PLANETS.forEach(function (layers, level) {
      var px = Math.max(24, Math.min(100, Math.round(RADII[level] * 1.2)));
      var ext = Math.max.apply(null, layers.map(function (l) { return l.s; }));
      var size = px * ext;
      cells.push({ x: x, px: px, body: px * (layers[0].body || 1), size: size });
      x += size + 1;
      h = Math.max(h, size);
    });
    canvas.width = x;
    canvas.height = h;

    function setUniform(u, v) {
      if (!u) return;
      if (u.type === gl.FLOAT) gl.uniform1f(u.loc, v);
      else if (u.type === gl.INT || u.type === gl.BOOL) gl.uniform1i(u.loc, v);
      else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.loc, v);
      else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.loc, [].concat.apply([], v));
    }

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    return {
      canvas: canvas,
      render: function (t) {
        t = +t || 0;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        PLANETS.forEach(function (layers, level) {
          var c = cells[level];
          layers.forEach(function (l) {
            var pr = progs[l.p], k;
            gl.useProgram(pr.p);
            for (k in l.u) setUniform(pr.uni[k], l.u[k]);
            setUniform(pr.uni.pixels, c.px * l.s);
            if (l.spin) setUniform(pr.uni.rotation, t * l.spin);
            else setUniform(pr.uni.time, l.time ? l.time(t) : t * Math.round(l.u.size) * 2 / l.u.time_speed * l.tf);
            var sz = c.px * l.s, off = (c.size - sz) / 2;
            // GL viewport origin is bottom-left; cells are laid out from the top of the canvas.
            gl.viewport(c.x + off, canvas.height - off - sz, sz, sz);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          });
        });
      },
      draw: function (ctx, level, cx, cy, radius) {
        var c = cells[level];
        if (!c) return;
        var k = radius * 2 / c.body, d = c.size * k;
        var smooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(canvas, c.x, 0, c.size, c.size, cx - d / 2, cy - d / 2, d, d);
        ctx.imageSmoothingEnabled = smooth;
      }
    };
  }

  window.PixelPlanets = { create: create };
})();
