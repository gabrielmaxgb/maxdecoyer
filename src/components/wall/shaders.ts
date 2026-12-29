export const vertexShader = /* glsl */ `
  attribute vec3 aPlace;
  attribute vec3 aTurn;
  attribute vec3 aSize;
  attribute vec4 aCrop;
  attribute vec3 aLook; // photograph, light, seed

  varying vec3 vUv;
  varying vec3 vFacing;
  varying float vSide;
  varying float vLight;
  varying vec2 vGrit;

  mat3 rotation(vec3 a) {
    vec3 s = sin(a);
    vec3 c = cos(a);
    mat3 ry = mat3(c.y, 0.0, -s.y, 0.0, 1.0, 0.0, s.y, 0.0, c.y);
    mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, c.x, s.x, 0.0, -s.x, c.x);
    mat3 rz = mat3(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0);
    return ry * rx * rz;
  }

  void main() {
    mat3 turn = rotation(aTurn);
    vSide = step(abs(normal.z), 0.5);
    vFacing = turn * normal;
    vLight = aLook.y;

    // Both faces carry the photograph, each one reading the right way round.
    float across = normal.z < -0.5 ? 0.5 - position.x : position.x + 0.5;
    vUv = vec3(
      aCrop.x + across * aCrop.z,
      aCrop.y + (0.5 - position.y) * aCrop.w,
      aLook.x
    );
    vec3 size = position * aSize;
    vGrit = (abs(normal.x) > 0.5 ? size.zy : size.xz) * 0.7 + aLook.z * 90.0;

    // Turns around its middle; the front face rests exactly on the given place.
    vec3 p = turn * (position * aSize);
    p.z -= aSize.z * 0.5;
    gl_Position = projectionMatrix * viewMatrix * vec4(p + aPlace, 1.0);
  }
`;

// Every value is a single grey, so nothing on the wall can ever carry colour.
export const fragmentShader = /* glsl */ `
  uniform sampler2DArray uPhotos;
  uniform float uBlur;

  varying vec3 vUv;
  varying vec3 vFacing;
  varying float vSide;
  varying float vLight;
  varying vec2 vGrit;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  void main() {
    if (vLight < 0.004) discard;
    float photo = texture(uPhotos, vUv, uBlur).r;

    // Exactly 1 when a face is flat to the viewer: a photo at rest is untouched.
    float turn = max(vFacing.z, 0.0);
    float shade = mix(0.08, 1.0, smoothstep(0.0, 0.97, turn));
    float sun = max(dot(vFacing, normalize(vec3(-0.62, 0.5, 0.6))), 0.0);
    float glint = pow(sun, 18.0) * 0.32 * (1.0 - smoothstep(0.985, 1.0, turn));
    float concrete = (0.17 + 0.03 * hash(floor(vGrit))) * (0.25 + 1.5 * sun);
    float grey = mix(photo * shade + glint * (0.2 + photo), concrete, vSide);

    // Half a level of noise either way, so a dimmed night sky never breaks into steps.
    float grain = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(vec3(clamp(grey * vLight + grain, 0.0, 1.0)), 1.0);
  }
`;
