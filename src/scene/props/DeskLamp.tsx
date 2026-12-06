import { mats } from '../materials/palette';

export function DeskLamp() {
  return (
    <group position={[-1.05, 0.75, -0.35]} rotation={[0, 0.6, 0]}>
      <mesh position={[0, 0.012, 0]} material={mats.lamp} castShadow>
        <cylinderGeometry args={[0.08, 0.09, 0.024, 16]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[0, 0, 0.25]} material={mats.lamp} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.38, 6]} />
      </mesh>
      <mesh position={[0.1, 0.38, 0]} rotation={[0, 0, -1.1]} material={mats.lamp} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.26, 6]} />
      </mesh>
      <mesh position={[0.21, 0.42, 0]} rotation={[0, 0, 2.3]} material={mats.lamp} castShadow>
        <coneGeometry args={[0.07, 0.1, 14, 1, true]} />
      </mesh>
      <mesh position={[0.235, 0.4, 0]} material={mats.bulb}>
        <sphereGeometry args={[0.025, 10, 10]} />
      </mesh>
    </group>
  );
}
