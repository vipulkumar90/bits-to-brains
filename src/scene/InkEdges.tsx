import { BlendFunction, Effect, EffectAttribute } from 'postprocessing'
import { Color, Uniform } from 'three'
import { wrapEffect } from '@react-three/postprocessing'

// Anime "line art": ink where the depth buffer bends sharply (silhouettes and creases).
// We take the second difference of 1/viewZ, which is exactly 0 on any flat surface, so floors and walls stay clean.
const frag = /* glsl */ `
uniform vec3 inkColor;
uniform float strength;
uniform float width;
uniform float threshold;
float inv(vec2 uv) { return 1.0 / getViewZ(readDepth(uv)); }
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  vec2 o = texelSize * width;
  float c = inv(uv);
  float lap = inv(uv + vec2(o.x, 0.0)) + inv(uv - vec2(o.x, 0.0)) + inv(uv + vec2(0.0, o.y)) + inv(uv - vec2(0.0, o.y)) - 4.0 * c;
  float e = smoothstep(threshold, threshold * 2.2, abs(lap) / abs(c));
  if (!(e >= 0.0)) e = 0.0; // a NaN here would smear white through the bloom pass
  e = min(e, 1.0);
  outputColor = vec4(mix(inputColor.rgb, inkColor, e * strength), inputColor.a);
}`

class InkEdgesImpl extends Effect {
  constructor({ ink = '#241338', strength = 0.92, width = 1.5, threshold = 0.012 } = {}) {
    super('InkEdges', frag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, Uniform>([
        ['inkColor', new Uniform(new Color(ink))],
        ['strength', new Uniform(strength)],
        ['width', new Uniform(width)],
        ['threshold', new Uniform(threshold)],
      ]),
    })
  }
}

export const InkEdges = wrapEffect(InkEdgesImpl)
