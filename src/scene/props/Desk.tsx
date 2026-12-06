import { mats } from '../materials/palette';

export function Desk() {
  return (
    <group>
      <mesh position={[0, 0.72, 0]} material={mats.desk} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.06, 1.2]} />
      </mesh>
      {/* glowing front edge strip */}
      <mesh position={[0, 0.72, 0.601]} material={mats.deskEdge}>
        <boxGeometry args={[3.2, 0.012, 0.004]} />
      </mesh>
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, 0.35, 0]} material={mats.dark} castShadow receiveShadow>
          <boxGeometry args={[0.06, 0.7, 1.1]} />
        </mesh>
      ))}
      <mesh position={[0, 0.5, -0.5]} material={mats.dark} castShadow>
        <boxGeometry args={[2.9, 0.4, 0.03]} />
      </mesh>
    </group>
  );
}
