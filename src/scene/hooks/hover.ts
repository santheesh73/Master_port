import { useRef } from 'react';
import * as THREE from 'three';
import { useUI } from '@/store/ui';

/**
 * Scene hover affordance: sets the custom cursor verb (body[data-scene-hover]) and the floating
 * action label rendered by the hero (store.sceneLabel).
 */
export function setHover(verb: string, label: string) {
  document.body.dataset.sceneHover = verb;
  if (useUI.getState().sceneLabel !== label) useUI.setState({ sceneLabel: label });
}

export function clearHover() {
  delete document.body.dataset.sceneHover;
  if (useUI.getState().sceneLabel !== null) useUI.setState({ sceneLabel: null });
}

/** Additive fresnel shell: a subtle teal rim glow drawn over a hovered prop. */
export const rimMat = new THREE.ShaderMaterial({
  uniforms: { color: { value: new THREE.Color('#FF9F45') }, strength: { value: 1.4 } },
  vertexShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position + normal * 0.0025, 1.0);
      vN = normalize(normalMatrix * normal);
      vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color; uniform float strength;
    varying vec3 vN; varying vec3 vV;
    void main() {
      float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
      gl_FragColor = vec4(color * f * strength, f);
    }`,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  toneMapped: false,
});

const shells = new WeakMap<THREE.Object3D, THREE.Mesh[]>();

/** Show / hide the rim shell on every visible mesh under `root` (built lazily, once). */
export function rim(root: THREE.Object3D | null, on: boolean) {
  if (!root) return;
  let list = shells.get(root);
  if (!list) {
    if (!on) return;
    list = [];
    const targets: THREE.Mesh[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (
        m.isMesh &&
        m.visible &&
        !(m as unknown as THREE.InstancedMesh).isInstancedMesh &&
        !m.userData.noRim
      )
        targets.push(m);
    });
    for (const m of targets) {
      const s = new THREE.Mesh(m.geometry, rimMat);
      s.userData.noRim = true;
      s.raycast = () => {};
      s.renderOrder = 10;
      m.add(s);
      list.push(s);
    }
    shells.set(root, list);
  }
  for (const s of list) s.visible = on;
}

/**
 * Pointer handlers for an interactive prop: cursor verb, floating label and rim glow.
 * Spread onto the prop's root group and pass the returned ref to it.
 */
export function useHoverable<T extends THREE.Object3D = THREE.Group>(verb: string, label: string) {
  const ref = useRef<T>(null);
  return {
    ref,
    over: (e?: { stopPropagation?: () => void }) => {
      e?.stopPropagation?.();
      setHover(verb, label);
      rim(ref.current, true);
    },
    out: () => {
      clearHover();
      rim(ref.current, false);
    },
  };
}
