import { useMemo } from 'react';
import { mats } from '../materials/palette';
import { merge, rbox } from '../geo';

/** Wood-top desk on a dark steel frame, with an LED strip tucked under the front edge. */
export function Desk() {
  // the whole steel frame is one merged geometry: one draw call
  const frame = useMemo(
    () =>
      merge([
        ...[-1.45, 1.45].flatMap((x) => [
          { g: rbox(0.05, 0.7, 0.05, 0.012), p: [x, 0.35, 0.38] as [number, number, number] },
          { g: rbox(0.05, 0.7, 0.05, 0.012), p: [x, 0.35, -0.38] as [number, number, number] },
          { g: rbox(0.06, 0.04, 1.05, 0.01), p: [x, 0.66, 0] as [number, number, number] },
          { g: rbox(0.07, 0.03, 1.1, 0.012), p: [x, 0.015, 0] as [number, number, number] },
        ]),
        { g: rbox(2.86, 0.05, 0.04, 0.01), p: [0, 0.62, -0.42] },
        { g: rbox(2.6, 0.32, 0.02, 0.008), p: [0, 0.48, -0.5] },
      ]),
    [],
  );
  return (
    <group>
      <mesh
        position={[0, 0.725, 0]}
        geometry={rbox(3.2, 0.05, 1.2, 0.018, 3)}
        material={mats.desk}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, 0.694, 0.585]}
        geometry={rbox(3.0, 0.01, 0.012, 0.004, 1)}
        material={mats.deskEdge}
      />
      <mesh geometry={frame} material={mats.dark} castShadow receiveShadow />
    </group>
  );
}
