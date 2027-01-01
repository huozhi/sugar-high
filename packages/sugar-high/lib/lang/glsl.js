// @ts-check
import { onCommentStart, onCommentEnd } from '../presets/clike-base.js'
import { words } from '../presets/words.js'

// GLSL and GLSL ES share these control words and qualifiers. Version-specific
// words can be highlighted without treating this preset as a validator.
export const keywords = /* @__PURE__ */ words('else for if return break false true while do continue in case const switch default struct volatile readonly out inout restrict attribute buffer centroid coherent discard flat highp invariant layout lowp mediump noperspective patch precise precision sample shared smooth subroutine uniform varying writeonly')

export const typeKeywords = /* @__PURE__ */ words('int float void bool double uint atomic_uint bvec2 bvec3 bvec4 dmat2 dmat2x2 dmat2x3 dmat2x4 dmat3 dmat3x2 dmat3x3 dmat3x4 dmat4 dmat4x2 dmat4x3 dmat4x4 dvec2 dvec3 dvec4 iimage2D iimage2DArray iimage3D iimageCube image2D image2DArray image3D imageCube isampler2D isampler2DArray isampler3D isamplerCube ivec2 ivec3 ivec4 mat2 mat2x2 mat2x3 mat2x4 mat3 mat3x2 mat3x3 mat3x4 mat4 mat4x2 mat4x3 mat4x4 sampler1D sampler2D sampler2DArray sampler2DArrayShadow sampler2DMS sampler2DMSArray sampler2DShadow sampler3D samplerBuffer samplerCube samplerCubeArray samplerCubeArrayShadow samplerCubeShadow uimage2D uimage2DArray uimage3D uimageCube usampler2D usampler2DArray usampler3D usamplerCube uvec2 uvec3 uvec4 vec2 vec3 vec4')

export { onCommentStart, onCommentEnd }
