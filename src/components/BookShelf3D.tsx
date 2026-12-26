import { Component, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { BookId, PortfolioBook } from '../data/portfolio';
import {
  createCoverTexture,
  createPageEdgeTexture,
  createSpineTexture,
} from '../lib/bookTextures';
import { BookShelfFallback } from './BookShelfFallback';

interface BookShelf3DProps {
  books: PortfolioBook[];
  /** Book currently being opened/returned so it animates out/back cleanly */
  openingBookId: BookId | null;
  onOpenBook: (id: BookId) => void;
  onHoverBook?: (book: PortfolioBook | null) => void;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface BookMeshProps {
  book: PortfolioBook;
  index: number;
  activeIndex: number;
  baseX: number;
  isHovered: boolean;
  isOpening: boolean;
  pageEdgeTexture: THREE.CanvasTexture;
  onHover: (id: BookId | null) => void;
  onOpen: (id: BookId) => void;
}

function BookMesh({
  book,
  index,
  activeIndex,
  baseX,
  isHovered,
  isOpening,
  pageEdgeTexture,
  onHover,
  onOpen,
}: BookMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3(baseX, book.height / 2, 0));
  const currentRot = useRef(new THREE.Euler(0, 0, 0));
  const currentScale = useRef(1);

  const spineTexture = useMemo(() => createSpineTexture(book), [book]);
  const coverTexture = useMemo(() => createCoverTexture(book), [book]);

  useEffect(() => {
    return () => {
      spineTexture.dispose();
      coverTexture.dispose();
    };
  }, [spineTexture, coverTexture]);

  const materials = useMemo(() => {
    const coverMat = new THREE.MeshStandardMaterial({
      map: coverTexture,
      roughness: 0.62,
      metalness: 0.05,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: book.spineColor,
      roughness: 0.72,
      metalness: 0.04,
    });
    const pageMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTexture,
      color: '#F4F5F8',
      roughness: 0.88,
      metalness: 0,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTexture,
      roughness: 0.58,
      metalness: 0.08,
    });
    return [coverMat, backMat, pageMat, pageMat, spineMat, pageMat];
  }, [book.spineColor, coverTexture, pageEdgeTexture, spineTexture]);

  useEffect(() => {
    return () => {
      materials.forEach((m, i) => {
        if (i !== 2 && i !== 3 && i !== 5) m.dispose();
      });
    };
  }, [materials]);

  useFrame((_, rawDelta) => {
    if (!groupRef.current) return;
    // Clamp dt tightly for consistent silky 60-120fps damping
    const dt = Math.min(rawDelta, 0.033);
    const speed = isOpening ? 9.8 : isHovered ? 8.2 : 6.4;
    const lerp = 1 - Math.exp(-speed * dt);

    // Smoothly part neighboring books when a book is hovered/picked up
    let partOffset = 0;
    if (activeIndex >= 0 && index !== activeIndex) {
      partOffset = index < activeIndex ? -0.44 : 0.96;
    }

    // Rest straight-on; hover lifts UP & pulls forward comfortably with generous headroom
    const targetX = isOpening ? 0 : baseX + partOffset + (isHovered ? 0.12 : 0);
    const targetY =
      book.height / 2 + (isOpening ? 0.25 : isHovered ? 0.36 : 0);
    const targetZ = isOpening ? 2.6 : isHovered ? 1.1 : activeIndex >= 0 ? -0.18 : 0;

    // BoxGeometry +X face is cover, +Z face is spine; rotating -PI/2 faces cover toward camera
    const targetRotY = isOpening ? -1.54 : isHovered ? -0.9 : 0;
    const targetRotX = isOpening ? 0 : isHovered ? -0.04 : 0;
    const targetRotZ = isOpening ? 0 : isHovered ? 0.012 : 0;
    const targetScale = isOpening ? 1.08 : isHovered ? 1.02 : 1;

    currentPos.current.x = THREE.MathUtils.lerp(currentPos.current.x, targetX, lerp);
    currentPos.current.y = THREE.MathUtils.lerp(currentPos.current.y, targetY, lerp);
    currentPos.current.z = THREE.MathUtils.lerp(currentPos.current.z, targetZ, lerp);

    currentRot.current.x = THREE.MathUtils.lerp(currentRot.current.x, targetRotX, lerp);
    currentRot.current.y = THREE.MathUtils.lerp(currentRot.current.y, targetRotY, lerp);
    currentRot.current.z = THREE.MathUtils.lerp(currentRot.current.z, targetRotZ, lerp);

    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, lerp);

    groupRef.current.position.copy(currentPos.current);
    groupRef.current.rotation.copy(currentRot.current);
    groupRef.current.scale.setScalar(currentScale.current);
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(book.id);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onHover(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onOpen(book.id);
  };

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <mesh castShadow receiveShadow material={materials}>
        <boxGeometry args={[book.width, book.height, book.depth]} />
      </mesh>
    </group>
  );
}

function ShelfScene({
  books,
  hoveredId,
  openingBookId,
  setHoveredId,
  onOpenBook,
  onHoverBook,
}: {
  books: PortfolioBook[];
  hoveredId: BookId | null;
  openingBookId: BookId | null;
  setHoveredId: (id: BookId | null) => void;
  onOpenBook: (id: BookId) => void;
  onHoverBook?: (book: PortfolioBook | null) => void;
}) {
  const sceneGroupRef = useRef<THREE.Group>(null);
  const pageEdgeTexture = useMemo(() => createPageEdgeTexture(), []);

  useEffect(() => {
    return () => {
      pageEdgeTexture.dispose();
    };
  }, [pageEdgeTexture]);

  const { positions, shelfWidth } = useMemo(() => {
    const gap = 0.24;
    const totalW =
      books.reduce((acc, b) => acc + b.width, 0) + gap * (books.length - 1);
    let cursor = -totalW / 2;
    const pos = books.map((b) => {
      const center = cursor + b.width / 2;
      cursor += b.width + gap;
      return center;
    });
    return { positions: pos, shelfWidth: totalW + 3.4 };
  }, [books]);

  const activeId = openingBookId ?? hoveredId;
  const activeIndex = useMemo(
    () => (activeId ? books.findIndex((b) => b.id === activeId) : -1),
    [books, activeId],
  );

  // Dead-straight horizontal shelf with ultra-subtle symmetric parallax only
  useFrame((state, rawDelta) => {
    if (!sceneGroupRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const speed = 1 - Math.exp(-3.5 * dt);
    const targetRotY = state.pointer.x * 0.024;
    const targetRotX = -state.pointer.y * 0.015 + 0.02;
    sceneGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      sceneGroupRef.current.rotation.y,
      targetRotY,
      speed,
    );
    sceneGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      sceneGroupRef.current.rotation.x,
      targetRotX,
      speed,
    );
  });

  const handleHover = (id: BookId | null) => {
    if (openingBookId) return;
    setHoveredId(id);
    if (onHoverBook) {
      onHoverBook(id ? books.find((b) => b.id === id) ?? null : null);
    }
  };

  return (
    <>
      {/* Balanced warm-neutral studio gallery lighting */}
      <ambientLight intensity={0.94} color="#FFFDF7" />
      <directionalLight
        position={[0, 10, 9]}
        intensity={1.38}
        color="#FFFFFF"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-2}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-6, 4, 5]} intensity={0.45} color="#FFF3CC" />
      <directionalLight position={[6, 4, 5]} intensity={0.45} color="#F2EFE8" />
      <Environment preset="studio" environmentIntensity={0.34} />

      <group ref={sceneGroupRef} position={[0, -2.42, 0]}>
        {/* Perfectly level architectural obsidian shelf plinth */}
        <mesh position={[0, -0.09, 0]} receiveShadow>
          <boxGeometry args={[shelfWidth, 0.18, 2.9]} />
          <meshStandardMaterial
            color="#141416"
            roughness={0.62}
            metalness={0.14}
          />
        </mesh>
        {/* Signature #fbc001 yellow front lip line */}
        <mesh position={[0, -0.008, 1.46]}>
          <boxGeometry args={[shelfWidth, 0.022, 0.026]} />
          <meshStandardMaterial color="#fbc001" roughness={0.32} metalness={0.3} />
        </mesh>
        {/* Thin recessed floor shadow line underneath plinth */}
        <mesh position={[0, -0.19, 0.15]}>
          <boxGeometry args={[shelfWidth * 0.96, 0.02, 2.6]} />
          <meshStandardMaterial color="#0A0A0C" roughness={0.95} metalness={0} />
        </mesh>

        {books.map((book, idx) => (
          <BookMesh
            key={book.id}
            book={book}
            index={idx}
            activeIndex={activeIndex}
            baseX={positions[idx]}
            isHovered={hoveredId === book.id}
            isOpening={openingBookId === book.id}
            pageEdgeTexture={pageEdgeTexture}
            onHover={handleHover}
            onOpen={onOpenBook}
          />
        ))}

        {/* Grounded contact shadow beneath standing spines */}
        <ContactShadows
          position={[0, 0.008, 0.25]}
          opacity={0.26}
          scale={12}
          blur={2.1}
          far={4.2}
          color="#1E1A0E"
        />
      </group>
    </>
  );
}

export function BookShelf3D({
  books,
  openingBookId,
  onOpenBook,
  onHoverBook,
}: BookShelf3DProps) {
  const [hoveredId, setHoveredId] = useState<BookId | null>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const check = () => {
      setUseFallback(mediaQuery.matches || mobileQuery.matches);
    };
    check();
    mediaQuery.addEventListener('change', check);
    mobileQuery.addEventListener('change', check);
    return () => {
      mediaQuery.removeEventListener('change', check);
      mobileQuery.removeEventListener('change', check);
    };
  }, []);

  if (useFallback) {
    return (
      <BookShelfFallback
        books={books}
        selectedBookId={openingBookId}
        onSelectBook={onOpenBook}
      />
    );
  }

  return (
    <WebGLErrorBoundary
      fallback={
        <BookShelfFallback
          books={books}
          selectedBookId={openingBookId}
          onSelectBook={onOpenBook}
        />
      }
    >
      <div className="relative w-full h-full min-h-[260px]">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.28, 12.2], fov: 32 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onPointerMissed={() => setHoveredId(null)}
        >
          <ShelfScene
            books={books}
            hoveredId={hoveredId}
            openingBookId={openingBookId}
            setHoveredId={setHoveredId}
            onOpenBook={onOpenBook}
            onHoverBook={onHoverBook}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
