// Feste Teile eines Sets zu wenigen Meshes zusammenfassen (Software-GL auf GitHub: jedes Mesh kostet pro Bild Zeit,
// im Bild und im Schattenpass; 100 kleine Kisten ≈ 0,3 s pro Bild). Nur für Teile, die sich nie bewegen.
// Nach dem ersten Zeichnen werden alle Standard-Meshes im Inneren nach Material sortiert, in Gruppenkoordinaten
// umgerechnet und mit Vertex-Farben zu je einem Mesh verschmolzen; die Originale werden ausgeblendet.
import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const Inner: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<THREE.Group>(null);
  const out = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const g = ref.current!, o = out.current!;
    g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
    const groups = new Map<string, { mat: THREE.MeshStandardMaterial; cast: boolean; order: number; geos: THREE.BufferGeometry[] }>();
    const hidden: THREE.Object3D[] = [];
    g.traverse((m) => {
      const mesh = m as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (Array.isArray(mat) || mat.type !== "MeshStandardMaterial" || mat.map || mat.transparent) return;
      const key = [mat.emissive.getHexString(), mat.emissiveIntensity, mat.roughness, mat.depthWrite, mesh.castShadow, mesh.renderOrder].join("|");
      let e = groups.get(key);
      if (!e) {
        const nm = mat.clone(); nm.color.set("#ffffff"); nm.vertexColors = true;
        e = { mat: nm, cast: mesh.castShadow, order: mesh.renderOrder, geos: [] };
        groups.set(key, e);
      }
      const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      const own = mat.vertexColors && geo.attributes.color; // schon verschmolzen (verschachteltes Static): Farben behalten
      for (const a of Object.keys(geo.attributes)) if (a !== "position" && a !== "normal" && !(own && a === "color")) geo.deleteAttribute(a);
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
      if (!own) {
        const n = geo.attributes.position.count, col = new Float32Array(n * 3), c = mat.color;
        for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
        geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      }
      e.geos.push(geo);
      hidden.push(mesh);
    });
    const made: THREE.Mesh[] = [];
    for (const e of groups.values()) {
      const geo = mergeGeometries(e.geos);
      e.geos.forEach((x) => x.dispose());
      if (!geo) continue;
      const mm = new THREE.Mesh(geo, e.mat);
      mm.castShadow = e.cast; mm.receiveShadow = true; mm.renderOrder = e.order;
      o.add(mm); made.push(mm);
    }
    hidden.forEach((m) => { m.visible = false; });
    return () => { made.forEach((m) => { o.remove(m); m.geometry.dispose(); (m.material as THREE.Material).dispose(); }); hidden.forEach((m) => { m.visible = true; }); };
  }, []);
  return <><group ref={ref}>{children}</group><group ref={out} /></>;
};

/** Hülle für unbewegliche Set-Teile. Zeichnet den Inhalt nur einmal (Änderungen der Kinder werden ignoriert). */
export const Static = React.memo(Inner, () => true);
