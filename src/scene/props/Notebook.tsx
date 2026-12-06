import { mats } from '../materials/palette';

export function Notebook() {
  return (
    <group position={[-0.62, 0.75, 0.32]} rotation={[0, 0.22, 0]}>
      <mesh position={[0, 0.008, 0]} material={mats.notebook} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.016, 0.32]} />
      </mesh>
      <mesh position={[0.005, 0.017, 0]} material={mats.paper}>
        <boxGeometry args={[0.22, 0.003, 0.3]} />
      </mesh>
      <mesh
        position={[0.15, 0.01, 0]}
        rotation={[0, 0.1, Math.PI / 2]}
        material={mats.ember}
        castShadow
      >
        <cylinderGeometry args={[0.006, 0.006, 0.2, 6]} />
      </mesh>
    </group>
  );
}
