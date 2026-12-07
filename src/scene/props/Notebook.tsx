import { mats } from '../materials/palette';
import { rbox } from '../geo';
import { useHoverable } from '../hooks/hover';
import { useUI } from '@/store/ui';

/** Notebook on the desk: opens the dossier reader. */
export function Notebook() {
  const hov = useHoverable('open', 'Open the dossier');
  return (
    <group
      ref={hov.ref}
      position={[-0.62, 0.75, 0.32]}
      rotation={[0, 0.22, 0]}
      name="notebook"
      onClick={(e) => {
        e.stopPropagation();
        useUI.getState().setReaderOpen(true);
      }}
      onPointerOver={hov.over}
      onPointerOut={hov.out}
    >
      <mesh
        position={[0, 0.009, 0]}
        geometry={rbox(0.24, 0.018, 0.32, 0.006)}
        material={mats.notebook}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0.005, 0.019, 0]}
        geometry={rbox(0.22, 0.004, 0.3, 0.002, 1)}
        material={mats.paper}
      />
      <mesh
        position={[-0.112, 0.01, 0]}
        geometry={rbox(0.02, 0.022, 0.32, 0.008)}
        material={mats.dark}
      />
      <mesh
        position={[0.15, 0.01, 0]}
        rotation={[0, 0.1, Math.PI / 2]}
        material={mats.ember}
        castShadow
      >
        <cylinderGeometry args={[0.006, 0.006, 0.2, 10]} />
      </mesh>
      <mesh position={[0.02, 0.03, 0]} visible={false}>
        <boxGeometry args={[0.32, 0.06, 0.38]} />
      </mesh>
    </group>
  );
}
