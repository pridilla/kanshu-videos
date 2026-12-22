// cast.js: High-Craft Zdog 3D Models for Kanshu "The Owl & The Magic Letter"
// Uses nested Zdog.Group({ updateSort: true }) containers and explicit Z-depth layering for zero Z-fighting.

// ============================================================================
// 1. DISTANT 3D BRITISH VILLAGE SKYLINE, ROLLING HILLS, CLOUDS & 3D STARS
// ============================================================================
function addDistantVillage3D(world, t) {
  const bgGroup = new Zdog.Group({ addTo: world, translate: { z: -160 }, updateSort: true });

  // Rolling 3D Midnight Hills along the horizon
  for (const [hx, hy, hd, col] of [
    [-340, 255, 290, '#131F3E'],
    [-80, 270, 340, '#17264A'],
    [220, 260, 310, '#131F3E'],
    [410, 275, 260, '#1A2B52'],
  ]) {
    new Zdog.Hemisphere({
      addTo: bgGroup,
      diameter: hd,
      translate: { x: hx, y: hy, z: -30 },
      rotate: { x: TAU / 4 },
      color: col,
      backface: '#0E1730',
    });
  }

  // 5 Miniature 3D British Rowhouses in the distant valley
  const houses = [
    { x: -415, y: 175, z: -15, w: 62, h: 66, d: 48, ry: 0.25 },
    { x: -335, y: 182, z: -25, w: 56, h: 58, d: 44, ry: 0.18 },
    { x: -135, y: 178, z: -10, w: 68, h: 64, d: 52, ry: 0.12 },
    { x: -52,  y: 184, z: -22, w: 58, h: 56, d: 46, ry: -0.10 },
    { x:  35,  y: 188, z: -30, w: 54, h: 54, d: 42, ry: -0.18 },
  ];
  for (const h of houses) {
    const hAnchor = new Zdog.Group({
      addTo: bgGroup,
      translate: { x: h.x, y: h.y, z: h.z },
      rotate: { y: h.ry },
      updateSort: true,
    });
    new Zdog.Box({
      addTo: hAnchor,
      width: h.w,
      height: h.h,
      depth: h.d,
      color: '#263859',
      leftFace: '#1B2842',
      rightFace: '#31476E',
      topFace: '#1B2842',
      bottomFace: '#0F172A',
    });
    new Zdog.Cone({
      addTo: hAnchor,
      diameter: h.w * 1.28,
      length: 42,
      translate: { y: -h.h / 2 },
      rotate: { x: TAU / 4, z: TAU / 8 },
      color: '#1E293B',
      backface: '#0F172A',
    });
    // Tiny glowing amber windows
    new Zdog.RoundedRect({
      addTo: hAnchor,
      width: 14,
      height: 18,
      cornerRadius: 3,
      translate: { x: -12, y: -4, z: h.d / 2 + 2 },
      fill: true,
      stroke: 2,
      color: '#FDE047',
    });
    new Zdog.RoundedRect({
      addTo: hAnchor,
      width: 14,
      height: 18,
      cornerRadius: 3,
      translate: { x: 12, y: -4, z: h.d / 2 + 2 },
      fill: true,
      stroke: 2,
      color: '#F59E0B',
    });
  }

  // Puffy 3D Midnight Clouds drifting slowly
  const clouds = [
    { x: -340 + Math.sin(t * 0.35) * 18, y: -235, z: -40, s: 1.0 },
    { x:   85 + Math.cos(t * 0.28) * 22, y: -285, z: -60, s: 0.9 },
    { x:  360 + Math.sin(t * 0.32 + 1) * 16, y: -245, z: -50, s: 0.95 },
  ];
  for (const c of clouds) {
    const cg = new Zdog.Group({
      addTo: bgGroup,
      translate: { x: c.x, y: c.y, z: c.z },
      scale: c.s,
      updateSort: true,
    });
    new Zdog.Shape({ addTo: cg, translate: { x: -38, y: 8 }, stroke: 46, color: '#273B69' });
    new Zdog.Shape({ addTo: cg, translate: { x: 0, y: -4 }, stroke: 62, color: '#31487A' });
    new Zdog.Shape({ addTo: cg, translate: { x: 40, y: 6 }, stroke: 48, color: '#273B69' });
    new Zdog.Shape({ addTo: cg, path: [{ x: -36, y: 14 }, { x: 38, y: 14 }], stroke: 36, color: '#1E2F57' });
  }
}

// ============================================================================
// 2. 3D VICTORIAN WROUGHT-IRON STREETLAMP (Left Foreground Perch)
// ============================================================================
function addVictorianStreetlamp3D(world, x, y, z, t) {
  const lamp = new Zdog.Group({
    addTo: world,
    translate: { x, y, z },
    rotate: { y: 0.22 },
    updateSort: true,
  });

  // Fluted Cast-Iron Pedestal Base at bottom
  new Zdog.Cylinder({
    addTo: lamp,
    diameter: 66,
    length: 28,
    translate: { y: 215 },
    rotate: { x: TAU / 4 },
    color: '#1E293B',
    backface: '#0F172A',
  });
  new Zdog.Cylinder({
    addTo: lamp,
    diameter: 46,
    length: 44,
    translate: { y: 185 },
    rotate: { x: TAU / 4 },
    color: '#334155',
    backface: '#1E293B',
  });
  // Gold decorative collar rings on post
  new Zdog.Ellipse({
    addTo: lamp,
    diameter: 32,
    translate: { y: 158 },
    rotate: { x: TAU / 4 },
    stroke: 8,
    color: '#D97706',
  });
  new Zdog.Ellipse({
    addTo: lamp,
    diameter: 26,
    translate: { y: 38 },
    rotate: { x: TAU / 4 },
    stroke: 8,
    color: '#F59E0B',
  });

  // Main Iron Post
  new Zdog.Shape({
    addTo: lamp,
    path: [{ y: 26 }, { y: 175 }],
    stroke: 18,
    color: '#1E293B',
  });

  // Horizontal Perch Crossbar (Hedwig perches on the right arm!)
  new Zdog.Shape({
    addTo: lamp,
    path: [{ x: -58, y: 28 }, { x: 82, y: 28 }],
    stroke: 13,
    color: '#334155',
  });
  // Finial end-balls on crossbar
  new Zdog.Shape({ addTo: lamp, translate: { x: -62, y: 28 }, stroke: 18, color: '#F59E0B' });
  new Zdog.Shape({ addTo: lamp, translate: { x: 86, y: 28 }, stroke: 18, color: '#F59E0B' });

  // Ornate Wrought-Iron Scrolled Corbel Brackets under crossbar
  new Zdog.Shape({
    addTo: lamp,
    path: [
      { x: -8, y: 66 },
      { bezier: [{ x: -34, y: 62 }, { x: -46, y: 44 }, { x: -44, y: 28 }] },
    ],
    closed: false,
    stroke: 6,
    color: '#475569',
  });
  new Zdog.Shape({
    addTo: lamp,
    path: [
      { x: 8, y: 66 },
      { bezier: [{ x: 42, y: 62 }, { x: 58, y: 44 }, { x: 56, y: 28 }] },
    ],
    closed: false,
    stroke: 6,
    color: '#475569',
  });

  // Lantern Glass Cage + Glowing Bulb (centered at x = -18, y = -22 so Hedwig on right arm is 100% clear)
  const lantern = new Zdog.Group({
    addTo: lamp,
    translate: { x: -18, y: -22 },
    updateSort: true,
  });
  // Bottom brass tray
  new Zdog.Cylinder({
    addTo: lantern,
    diameter: 46,
    length: 10,
    translate: { y: 36 },
    rotate: { x: TAU / 4 },
    color: '#D97706',
    backface: '#92400E',
  });
  // Warm glowing glass cylinder + bright core sphere
  const pulse = 1 + 0.05 * Math.sin(t * 5);
  new Zdog.Cylinder({
    addTo: lantern,
    diameter: 42,
    length: 48,
    translate: { y: 8 },
    rotate: { x: TAU / 4 },
    color: '#FDE047',
    backface: '#FACC15',
  });
  new Zdog.Shape({
    addTo: lantern,
    translate: { y: 8, z: 12 },
    stroke: 34 * pulse,
    color: '#FEF9C3',
  });
  // 4 Wrought-iron lantern struts
  for (const [sx, sz] of [[-20, 18], [20, 18], [-20, -18], [20, -18]]) {
    new Zdog.Shape({
      addTo: lantern,
      path: [{ x: sx * 0.85, y: 32, z: sz * 0.85 }, { x: sx * 1.1, y: -18, z: sz * 1.1 }],
      stroke: 5,
      color: '#1E293B',
    });
  }
  // Steep Lantern Roof Cone + Brass Finial
  new Zdog.Cone({
    addTo: lantern,
    diameter: 68,
    length: 34,
    translate: { y: -18 },
    rotate: { x: TAU / 4 },
    color: '#1E293B',
    backface: '#0F172A',
  });
  new Zdog.Shape({
    addTo: lantern,
    translate: { y: -56 },
    stroke: 14,
    color: '#FACC15',
  });
}

// ============================================================================
// 3. 3D 半夜 (MIDNIGHT) SCULPTED CRESCENT MOON & 12:00 ASTRONOMICAL CLOCK
// ============================================================================
function addMoonClock3D(world, x, y, z, t, w2K) {
  if (w2K <= 0.02) return;
  const e = easeBack(clamp(w2K), 1.25);

  const mcGroup = new Zdog.Group({
    addTo: world,
    translate: { x, y: y - (1 - e) * 60, z },
    rotate: {
      y: (1 - e) * TAU * 0.75 + Math.sin(t * 1.5) * 0.24,
      x: -0.08 + Math.cos(t * 1.2) * 0.06,
    },
    scale: e,
    updateSort: true,
  });

  // 1. Sculpted 3D Golden Crescent Moon on the Left (x = -62)
  const moonG = new Zdog.Group({
    addTo: mcGroup,
    translate: { x: -62, y: -4 },
    rotate: { z: -0.25 },
    updateSort: true,
  });
  // Thick 3D Crescent Arc made from graduated 3D spheres along an arc!
  const moonSteps = 11;
  for (let i = 0; i <= moonSteps; i++) {
    const u = i / moonSteps;
    const ang = lerp(-1.95, 1.95, u);
    const r = 52;
    const thickness = Math.sin(u * Math.PI) * 38 + 8;
    new Zdog.Shape({
      addTo: moonG,
      translate: { x: -Math.cos(ang) * r + 18, y: Math.sin(ang) * r },
      stroke: thickness,
      color: i % 2 === 0 ? '#FACC15' : '#FDE047',
    });
  }

  // 2. 3D Brass Midnight Clock on the Right (x = +42)
  const clockG = new Zdog.Group({
    addTo: mcGroup,
    translate: { x: 42, y: 2, z: 12 },
    updateSort: true,
  });
  // Outer Brass Bezel Cylinder
  new Zdog.Cylinder({
    addTo: clockG,
    diameter: 108,
    length: 18,
    color: '#D97706',
    backface: '#92400E',
    frontFace: '#F59E0B',
  });
  // Pocket-watch top crown & ring
  new Zdog.Cylinder({
    addTo: clockG,
    diameter: 20,
    length: 14,
    translate: { y: -60 },
    rotate: { x: TAU / 4 },
    color: '#F59E0B',
  });
  new Zdog.Ellipse({
    addTo: clockG,
    diameter: 28,
    translate: { y: -72 },
    stroke: 5,
    color: '#FACC15',
  });
  // Cream Clock Dial Face
  new Zdog.Ellipse({
    addTo: clockG,
    diameter: 90,
    translate: { z: 11 },
    fill: true,
    stroke: 4,
    color: '#FFFBEB',
  });
  // 12 3D Hour Studs around the dial
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12 - TAU / 4;
    const isQuarter = i % 3 === 0;
    new Zdog.Shape({
      addTo: clockG,
      translate: { x: Math.cos(a) * 35, y: Math.sin(a) * 35, z: 14 },
      stroke: isQuarter ? 7 : 4.5,
      color: i === 0 ? PAL.coral : '#1E293B',
    });
  }
  // 3D Clock Hands pointing straight up to 12:00 Midnight (半夜)!
  new Zdog.Shape({
    addTo: clockG,
    path: [{ x: 0, y: 4, z: 16 }, { x: 0, y: -30, z: 16 }],
    stroke: 6,
    color: PAL.coral,
  });
  new Zdog.Shape({
    addTo: clockG,
    path: [{ x: 0, y: 4, z: 17 }, { x: 6, y: -22, z: 17 }],
    stroke: 5,
    color: '#0F172A',
  });
  new Zdog.Shape({
    addTo: clockG,
    translate: { z: 19 },
    stroke: 10,
    color: '#D97706',
  });

  // Twinkling 3D Octahedron Stars across the upper sky
  const starCoords = [
    [-225, -55, -20, 1.0],
    [165, -75, -15, 1.15],
    [255, -15, -25, 0.9],
    [-145, 55, -10, 0.85],
  ];
  for (const [sx, sy, sz, ss] of starCoords) {
    const stG = new Zdog.Group({
      addTo: mcGroup,
      translate: { x: sx, y: sy, z: sz },
      rotate: { y: t * 2.6 + sx, z: 0.25 },
      scale: ss * (0.85 + 0.15 * Math.sin(t * 5 + sx)),
      updateSort: true,
    });
    new Zdog.Shape({ addTo: stG, path: [{ y: -16 }, { y: 16 }], stroke: 7, color: '#FDE047' });
    new Zdog.Shape({ addTo: stG, path: [{ x: -16 }, { x: 16 }], stroke: 7, color: '#FDE047' });
    new Zdog.Shape({ addTo: stG, path: [{ z: -14 }, { z: 14 }], stroke: 7, color: PAL.coral });
  }
}

// ============================================================================
// 4. 3D 猫头鹰 ("CAT-HEADED EAGLE" -> HEDWIG THE SNOWY OWL)
// ============================================================================
function addCatHeadedEagleOwl3D(world, perchX, perchY, perchZ, t, st) {
  const enterK = st.owlEnter !== undefined ? st.owlEnter : 1.0;
  if (enterK <= 0.01) return;
  const morphK = st.owlMorph !== undefined ? st.owlMorph : 1.0;
  const flyK = clamp(st.w3 || 0);
  const delivK = clamp(st.w6 || 0);
  const happyK = clamp(st.w9 || 0);

  // Flight trajectory from streetlamp perch (left) across the valley to left of Privet Drive window
  const fx = lerp(perchX + 42, -95, easeInOutCubic(flyK));
  const fy =
    lerp(perchY - 26, -68, easeInOutCubic(flyK)) -
    Math.sin(flyK * Math.PI) * 34 +
    Math.sin(t * 3.8) * (flyK > 0.05 ? 8 : 3);
  const fz = lerp(perchZ + 12, 95, easeInOutCubic(flyK)) + Math.sin(flyK * Math.PI) * 45;

  // 3D Golden Flight Arc Trail during 飞过 (w3: 6.44s..8.96s)
  if (flyK > 0.03) {
    const trailG = new Zdog.Group({ addTo: world, updateSort: true });
    const trailFade = 1 - clamp(st.w5 || 0) * 0.85;
    const maxStep = Math.floor(flyK * 10);
    for (let i = 1; i <= maxStep; i++) {
      const u = i / 11;
      const tx = lerp(perchX + 42, -95, easeInOutCubic(u));
      const ty = lerp(perchY - 26, -68, easeInOutCubic(u)) - Math.sin(u * Math.PI) * 34;
      const tz = lerp(perchZ + 12, 95, easeInOutCubic(u)) + Math.sin(u * Math.PI) * 45 - 24;
      new Zdog.Shape({
        addTo: trailG,
        translate: { x: tx, y: ty, z: tz },
        stroke: (6 + Math.sin(u * Math.PI) * 8) * trailFade,
        color: i % 2 === 0 ? '#FDE047' : PAL.coral,
      });
    }
  }

  const root = new Zdog.Group({
    addTo: world,
    translate: { x: fx, y: fy, z: fz },
    scale: easeBack(clamp(enterK), 1.25),
    updateSort: true,
  });

  // --------------------------------------------------------------------------
  // PHASE A: 3D GINGER TABBY CAT HEAD (猫头) + 3D GOLDEN EAGLE (鹰)
  // Visible during Tap #1 (1.62s..3.25s) before fusing in 3D into Hedwig!
  // --------------------------------------------------------------------------
  if (morphK < 0.72) {
    const splitFade = 1 - seg(morphK, 0.45, 0.72);
    const converge = easeInOutCubic(seg(morphK, 0.25, 0.65));
    const sepX = lerp(102, 0, converge);

    // Glowing 3D '+' Plus Sign between 猫头 and 鹰 before convergence
    if (converge < 0.45) {
      const plusScale = (1 - converge / 0.45) * splitFade;
      const plusG = new Zdog.Group({
        addTo: root,
        translate: { x: 0, y: -12, z: 36 },
        rotate: { y: Math.sin(t * 5) * 0.35 },
        scale: plusScale,
        updateSort: true,
      });
      new Zdog.Shape({
        addTo: plusG,
        path: [{ x: -15, y: 0 }, { x: 15, y: 0 }],
        stroke: 9,
        color: '#FDE047',
      });
      new Zdog.Shape({
        addTo: plusG,
        path: [{ x: 0, y: -15 }, { x: 0, y: 15 }],
        stroke: 9,
        color: '#FDE047',
      });
    }

    // 1. 3D GINGER TABBY CAT HEAD (猫头)
    const catG = new Zdog.Group({
      addTo: root,
      translate: { x: -sepX, y: -12, z: 20 },
      rotate: {
        y: Math.sin(t * 4.5) * 0.38 + converge * TAU * 0.5,
        z: -0.08 * (1 - converge),
      },
      scale: splitFade * 1.12,
      updateSort: true,
    });
    // Pointed 3D Cat Ears (Cone + Inner Coral Cone)
    for (const side of [-1, 1]) {
      new Zdog.Cone({
        addTo: catG,
        diameter: 28,
        length: 32,
        translate: { x: side * 26, y: -32, z: -2 },
        rotate: { x: TAU / 4, y: side * 0.42 },
        color: '#F59E0B',
        backface: '#D97706',
      });
      new Zdog.Cone({
        addTo: catG,
        diameter: 15,
        length: 20,
        translate: { x: side * 26, y: -30, z: 6 },
        rotate: { x: TAU / 4, y: side * 0.42 },
        color: PAL.coral,
      });
    }
    // Round Ginger Head Sphere
    new Zdog.Shape({
      addTo: catG,
      stroke: 78,
      color: '#F59E0B',
    });
    // Cream Cheek Puffs
    new Zdog.Shape({ addTo: catG, translate: { x: -14, y: 10, z: 24 }, stroke: 32, color: '#FEF3C7' });
    new Zdog.Shape({ addTo: catG, translate: { x: 14, y: 10, z: 24 }, stroke: 32, color: '#FEF3C7' });
    // 3 Tabby Forehead Stripes
    new Zdog.Shape({ addTo: catG, path: [{ y: -34, z: 24 }, { y: -18, z: 34 }], stroke: 5, color: '#92400E' });
    new Zdog.Shape({ addTo: catG, path: [{ x: -12, y: -31, z: 22 }, { x: -8, y: -18, z: 32 }], stroke: 4.5, color: '#92400E' });
    new Zdog.Shape({ addTo: catG, path: [{ x: 12, y: -31, z: 22 }, { x: 8, y: -18, z: 32 }], stroke: 4.5, color: '#92400E' });
    // Glossy Teal-Emerald Cat Eyes
    for (const side of [-1, 1]) {
      new Zdog.Ellipse({
        addTo: catG,
        diameter: 18,
        translate: { x: side * 16, y: -4, z: 34 },
        fill: true,
        stroke: 3,
        color: PAL.teal,
      });
      new Zdog.Shape({
        addTo: catG,
        path: [{ x: side * 16, y: -9, z: 37 }, { x: side * 16, y: 1, z: 37 }],
        stroke: 5,
        color: '#0F172A',
      });
      new Zdog.Shape({
        addTo: catG,
        translate: { x: side * 16 - 3, y: -7, z: 39 },
        stroke: 4,
        color: '#FFFFFF',
      });
    }
    // Pink Nose & Whiskers
    new Zdog.Cone({
      addTo: catG,
      diameter: 11,
      length: 8,
      translate: { y: 6, z: 38 },
      color: PAL.coral,
    });
    for (const side of [-1, 1]) {
      new Zdog.Shape({
        addTo: catG,
        path: [{ x: side * 20, y: 6, z: 30 }, { x: side * 46, y: 2, z: 22 }],
        stroke: 2.5,
        color: '#FFFBEB',
      });
      new Zdog.Shape({
        addTo: catG,
        path: [{ x: side * 20, y: 12, z: 30 }, { x: side * 44, y: 15, z: 22 }],
        stroke: 2.5,
        color: '#FFFBEB',
      });
    }

    // 2. 3D GOLDEN EAGLE (鹰)
    const eagleG = new Zdog.Group({
      addTo: root,
      translate: { x: sepX, y: -10, z: 10 },
      rotate: {
        y: -Math.sin(t * 4.5) * 0.38 - converge * TAU * 0.5,
        z: 0.08 * (1 - converge),
      },
      scale: splitFade * 1.06,
      updateSort: true,
    });
    const eFlap = Math.sin(t * 14) * 0.45;
    // Articulated 3D Eagle Wings
    for (const side of [-1, 1]) {
      const wG = new Zdog.Group({
        addTo: eagleG,
        translate: { x: side * 20, y: -4 },
        rotate: { z: side * (-0.35 + eFlap), y: side * 0.25 },
        updateSort: true,
      });
      new Zdog.Shape({
        addTo: wG,
        path: [{ x: 0, y: 0 }, { x: side * 52, y: -22 }],
        stroke: 22,
        color: '#92400E',
      });
      for (let f = 0; f < 4; f++) {
        new Zdog.Shape({
          addTo: wG,
          path: [
            { x: side * (16 + f * 11), y: -6 - f * 3 },
            { x: side * (28 + f * 14), y: 18 - f * 2 },
          ],
          stroke: 12,
          color: f % 2 === 0 ? '#B45309' : '#78350F',
        });
      }
    }
    // Eagle Torso & White Head
    new Zdog.Shape({
      addTo: eagleG,
      path: [{ y: -8 }, { y: 26 }],
      stroke: 46,
      color: '#78350F',
    });
    new Zdog.Shape({
      addTo: eagleG,
      translate: { y: -28, z: 8 },
      stroke: 40,
      color: '#FFFBEB',
    });
    // Hooked Golden Eagle Beak
    new Zdog.Cone({
      addTo: eagleG,
      diameter: 14,
      length: 20,
      translate: { y: -26, z: 26 },
      rotate: { x: -0.25 },
      color: '#FACC15',
      backface: '#D97706',
    });
    // Eagle Eyes
    for (const side of [-1, 1]) {
      new Zdog.Shape({
        addTo: eagleG,
        translate: { x: side * 11, y: -30, z: 24 },
        stroke: 7,
        color: '#0F172A',
      });
    }
  }

  // --------------------------------------------------------------------------
  // PHASE B: 3D HEDWIG THE SNOWY OWL (Spins 360° in 3D on morph completion!)
  // --------------------------------------------------------------------------
  if (morphK > 0.35) {
    const owlScale = morphK >= 0.99 ? 1.0 : easeBack(seg(morphK, 0.35, 0.95), 1.35);
    const spin3D = morphK < 0.98 ? (1 - easeOut(seg(morphK, 0.35, 0.95))) * TAU : 0;

    // 3D Banking & Head-Turn Angles during flight and delivery
    const bankZ = flyK > 0.02 && flyK < 0.98 ? -0.22 * Math.sin(flyK * Math.PI) : 0;
    const bodyYaw =
      spin3D +
      lerp(0.28, -0.32, easeInOutCubic(flyK)) +
      Math.sin(t * 2.0) * 0.12;

    const owlG = new Zdog.Group({
      addTo: root,
      rotate: {
        y: bodyYaw,
        z: bankZ,
        x: -0.08 + (flyK > 0.05 && flyK < 0.95 ? 0.18 * Math.sin(flyK * Math.PI) : 0),
      },
      scale: owlScale * 1.18,
      updateSort: true,
    });

    // 1. Articulated 3D Feathered Wings (Flap in 3D during flight / morph / finale)
    const isFlapping =
      flyK > 0.01 && flyK < 0.98 ||
      (morphK > 0.35 && morphK < 0.92) ||
      delivK > 0.05 ||
      happyK > 0.05;
    const wingSpread = isFlapping ? 1.0 : 0.15;
    const flapAngle = isFlapping ? Math.sin(t * 15) * 0.55 : Math.sin(t * 2.4) * 0.05;

    for (const side of [-1, 1]) {
      const wingPivot = new Zdog.Group({
        addTo: owlG,
        translate: { x: side * 28, y: -4, z: -6 },
        rotate: {
          z: side * lerp(0.18, -0.25 + flapAngle, wingSpread),
          y: side * lerp(0.35, 0.15 + flapAngle * 0.4, wingSpread),
        },
        updateSort: true,
      });

      if (wingSpread < 0.4) {
        // Folded 3D Wing Capsule against body
        new Zdog.Ellipse({
          addTo: wingPivot,
          width: 32,
          height: 68,
          translate: { x: side * 6, y: 18 },
          stroke: 18,
          fill: true,
          color: '#E2E8F0',
        });
        new Zdog.Shape({
          addTo: wingPivot,
          path: [{ x: side * 8, y: 8, z: 10 }, { x: side * 12, y: 34, z: 8 }],
          stroke: 8,
          color: '#94A3B8',
        });
      } else {
        // Outstretched Multi-Feather 3D Wing!
        new Zdog.Shape({
          addTo: wingPivot,
          path: [{ x: 0, y: 0 }, { x: side * 72, y: -18 }],
          stroke: 26,
          color: '#FFFFFF',
        });
        for (let f = 0; f < 5; f++) {
          new Zdog.Shape({
            addTo: wingPivot,
            path: [
              { x: side * (16 + f * 13), y: -4 - f * 3, z: -f * 1.5 },
              { x: side * (28 + f * 16), y: 26 - f * 2, z: -f * 2 },
            ],
            stroke: 15 - f * 1.2,
            color: f % 2 === 0 ? '#F8FAFC' : '#E2E8F0',
          });
          // Snowy Owl dark brown fleck on primary feather
          new Zdog.Shape({
            addTo: wingPivot,
            translate: { x: side * (22 + f * 14), y: 12 - f * 2, z: 6 },
            stroke: 5.5,
            color: '#785549',
          });
        }
      }
    }

    // 2. Plump Snow-White 3D Owl Body & Tail
    new Zdog.Shape({
      addTo: owlG,
      path: [{ y: -16, z: -18 }, { y: 46, z: -28 }],
      stroke: 34,
      color: '#CBD5E1',
    });
    new Zdog.Shape({
      addTo: owlG,
      path: [{ y: -10 }, { y: 34 }],
      stroke: 74,
      color: '#FFFFFF',
    });
    // Pearl-Cream Breast Hemisphere with 3D Chevron Flecks
    new Zdog.Hemisphere({
      addTo: owlG,
      diameter: 62,
      translate: { y: 14, z: 12 },
      rotate: { x: -0.15 },
      color: '#F8FAFC',
      backface: '#E2E8F0',
    });
    for (const [cxF, cyF, czF] of [
      [-14, 4, 42], [14, 4, 42], [0, 14, 44], [-12, 24, 40], [12, 24, 40],
    ]) {
      new Zdog.Shape({
        addTo: owlG,
        path: [
          { x: cxF - 5, y: cyF - 2, z: czF },
          { x: cxF, y: cyF + 2, z: czF + 1 },
          { x: cxF + 5, y: cyF - 2, z: czF },
        ],
        closed: false,
        stroke: 3.5,
        color: '#6E5046',
      });
    }

    // 3. 3D Golden Talons at bottom
    for (const side of [-1, 1]) {
      new Zdog.Shape({
        addTo: owlG,
        path: [{ x: side * 15, y: 58, z: 12 }, { x: side * 15, y: 66, z: 18 }],
        stroke: 12,
        color: '#F59E0B',
      });
    }

    // 4. Rotating 3D Owl Head with Cat-Ear Tufts (猫头) & Expressive Amber Eyes
    const headG = new Zdog.Group({
      addTo: owlG,
      translate: { y: -42, z: 4 },
      rotate: {
        y: Math.sin(t * 2.6) * 0.25,
        z: Math.cos(t * 1.9) * 0.06,
      },
      updateSort: true,
    });
    // Head sphere
    new Zdog.Shape({
      addTo: headG,
      stroke: 66,
      color: '#FFFFFF',
    });
    // Ginger-Gold Cat-Ear Tufts (猫头鹰 visual memory link!)
    for (const side of [-1, 1]) {
      new Zdog.Cone({
        addTo: headG,
        diameter: 18,
        length: 22,
        translate: { x: side * 21, y: -26, z: 4 },
        rotate: { x: TAU / 4, y: side * 0.45 },
        color: '#F59E0B',
        backface: '#D97706',
      });
    }
    // Facial Disc Rings & Large Amber 3D Eyes
    const blink = Math.sin(t * 3.1) > 0.96;
    for (const side of [-1, 1]) {
      new Zdog.Ellipse({
        addTo: headG,
        diameter: 28,
        translate: { x: side * 14, y: -2, z: 26 },
        stroke: 4,
        fill: true,
        color: '#F1F5F9',
      });
      if (blink || happyK > 0.5) {
        // Happy curved 3D eye arc
        new Zdog.Shape({
          addTo: headG,
          path: [
            { x: side * 14 - 7, y: -1, z: 31 },
            { x: side * 14, y: -6, z: 32 },
            { x: side * 14 + 7, y: -1, z: 31 },
          ],
          closed: false,
          stroke: 4.5,
          color: '#0F172A',
        });
      } else {
        new Zdog.Ellipse({
          addTo: headG,
          diameter: 19,
          translate: { x: side * 14, y: -2, z: 29 },
          stroke: 3,
          fill: true,
          color: '#F59E0B',
        });
        new Zdog.Shape({
          addTo: headG,
          translate: { x: side * 14, y: -2, z: 32 },
          stroke: 9.5,
          color: '#0F172A',
        });
        new Zdog.Shape({
          addTo: headG,
          translate: { x: side * 14 - 3, y: -5, z: 35 },
          stroke: 4.5,
          color: '#FFFFFF',
        });
      }
    }
    // Hooked Amber Beak
    new Zdog.Cone({
      addTo: headG,
      diameter: 13,
      length: 16,
      translate: { y: 6, z: 31 },
      rotate: { x: -0.2 },
      color: '#D97706',
      backface: '#92400E',
    });

    // Small 3D Envelope carried in Hedwig's beak during Flight (before delivery at w6 = 13.57s)
    if (flyK > 0.08 && delivK < 0.35) {
      const envCarry = new Zdog.Group({
        addTo: headG,
        translate: { y: 24, z: 36 },
        rotate: { z: -0.12 + Math.sin(t * 8) * 0.08, y: 0.2 },
        scale: 1 - seg(delivK, 0.05, 0.35),
        updateSort: true,
      });
      new Zdog.Box({
        addTo: envCarry,
        width: 48,
        height: 32,
        depth: 6,
        color: '#FEF3C7',
        topFace: '#FDE68A',
        leftFace: '#F59E0B',
      });
      new Zdog.Shape({
        addTo: envCarry,
        translate: { z: 5 },
        stroke: 11,
        color: PAL.coral,
      });
    }
  }
}

function easeInOutCubic(x) {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// ============================================================================
// 5. 3D NUMBER 4 PRIVET DRIVE, HINGED WINDOW (窗口), HARRY (给哈利) & MAGIC LETTER
// ============================================================================
function addPrivetDriveAndHarry3D(world, x, y, z, t, st) {
  const winOpen = clamp(st.w4 || 0);
  const harryK = clamp(st.w5 || 0);
  const delivK = clamp(st.w6 || 0);
  const sealK = clamp(st.w7 || 0);
  const magicK = clamp(st.w8 || 0);
  const letterK = clamp(st.w9 || 0);

  // Rotate Privet Drive in 3D as the story focuses on the window & Harry!
  const houseYaw = -0.14 - 0.04 * easeOut(winOpen) + 0.03 * Math.sin(t * 0.9);
  const houseG = new Zdog.Group({
    addTo: world,
    translate: { x, y, z },
    rotate: { y: houseYaw, x: -0.06 },
    updateSort: true,
  });

  // 1. Main 3D Terracotta Brick Cottage Block (Zdog.Box with multi-face lighting)
  const wallBox = new Zdog.Group({ addTo: houseG, updateSort: true });
  new Zdog.Box({
    addTo: wallBox,
    width: 286,
    height: 310,
    depth: 146,
    color: PAL.brickFront,
    rightFace: PAL.brickRight,
    leftFace: PAL.brickLeft,
    topFace: PAL.brickDk,
    bottomFace: '#451A03',
  });

  // 3D Sandstone Corner Quoins along left & right front edges
  for (let qy = -125; qy <= 125; qy += 50) {
    for (const side of [-1, 1]) {
      new Zdog.Box({
        addTo: wallBox,
        width: 22,
        height: 26,
        depth: 12,
        translate: { x: side * 136, y: qy, z: 72 },
        color: PAL.stone,
        rightFace: '#EAE4D7',
        leftFace: PAL.stoneDk,
      });
    }
  }

  // Steep 3D Pitched Slate Roof & Chimney Stack
  const roofG = new Zdog.Group({
    addTo: houseG,
    translate: { y: -155 },
    updateSort: true,
  });
  new Zdog.Cone({
    addTo: roofG,
    diameter: 356,
    length: 148,
    rotate: { x: TAU / 4, z: TAU / 8 },
    color: PAL.slateFront,
    backface: PAL.slateLeft,
  });
  // Terracotta Roof Ridge Crest
  new Zdog.Shape({
    addTo: roofG,
    path: [{ x: -95, y: -118, z: 0 }, { x: 95, y: -118, z: 0 }],
    stroke: 14,
    color: PAL.coralDk,
  });
  // 3D Red-Brick Chimney Stack & Clay Pots + Rising 3D Smoke Puffs!
  const chimG = new Zdog.Group({
    addTo: roofG,
    translate: { x: 88, y: -95, z: -15 },
    updateSort: true,
  });
  new Zdog.Box({
    addTo: chimG,
    width: 44,
    height: 68,
    depth: 44,
    color: PAL.brickFront,
    rightFace: PAL.brickRight,
    leftFace: PAL.brickLeft,
  });
  for (const px of [-10, 10]) {
    new Zdog.Cylinder({
      addTo: chimG,
      diameter: 14,
      length: 22,
      translate: { x: px, y: -42 },
      rotate: { x: TAU / 4 },
      color: '#D97706',
    });
  }
  for (let s = 0; s < 3; s++) {
    const sp = (t * 0.45 + s * 0.33) % 1;
    new Zdog.Shape({
      addTo: chimG,
      translate: {
        x: sp * 28 + Math.sin(t * 2 + s) * 6,
        y: -58 - sp * 54,
        z: -sp * 10,
      },
      stroke: (18 + sp * 16) * (1 - sp * 0.65),
      color: '#94A3B8',
    });
  }

  // 3D Manicured Privet Boxwood Hedges along the foundation
  const hedgeG = new Zdog.Group({
    addTo: houseG,
    translate: { y: 142, z: 86 },
    updateSort: true,
  });
  for (let hx = -120; hx <= 120; hx += 48) {
    new Zdog.Shape({
      addTo: hedgeG,
      translate: { x: hx, y: (Math.abs(hx) % 2) * 4 },
      stroke: 56,
      color: hx % 96 === 0 ? PAL.sage : PAL.sageDk,
    });
    new Zdog.Shape({
      addTo: hedgeG,
      translate: { x: hx + 14, y: -10, z: 10 },
      stroke: 34,
      color: PAL.sageLt,
    });
  }

  // 2. 3D WINDOW SURROUND & HINGED CASEMENT SHUTTERS (窗口 = "window mouth"!)
  const winG = new Zdog.Group({
    addTo: houseG,
    translate: { x: 0, y: -12, z: 76 },
    updateSort: true,
  });

  // Molded Stone Window Surround & Protruding Sill
  new Zdog.RoundedRect({
    addTo: winG,
    width: 148,
    height: 174,
    cornerRadius: 16,
    stroke: 16,
    fill: true,
    color: PAL.stone,
  });
  new Zdog.Box({
    addTo: winG,
    width: 176,
    height: 18,
    depth: 26,
    translate: { y: 90, z: 8 },
    color: PAL.stone,
    topFace: '#EFECE6',
    rightFace: '#E2DDD3',
    leftFace: PAL.stoneDk,
  });

  // Window Interior Backdrop (Dark night before w4, warm golden candlelit bedroom once w4 opens!)
  const openE = easeBack(winOpen, 1.2);
  new Zdog.RoundedRect({
    addTo: winG,
    width: 128,
    height: 154,
    cornerRadius: 10,
    translate: { z: 3 },
    fill: true,
    stroke: 4,
    color: openE > 0.1 ? '#FEF08A' : '#1E293B',
  });
  if (openE > 0.1) {
    // Warm amber inner glow core
    new Zdog.RoundedRect({
      addTo: winG,
      width: 106,
      height: 132,
      cornerRadius: 8,
      translate: { z: 5 },
      fill: true,
      stroke: 2,
      color: '#FDE047',
    });
  }

  // Glowing 3D Coral "口" (Mouth) Radical Frame Highlight when 窗口 (w4) is tapped!
  if (winOpen > 0.05 && harryK < 0.85) {
    const mouthPulse = 1 + 0.06 * Math.sin(t * 8);
    new Zdog.RoundedRect({
      addTo: winG,
      width: 156 * mouthPulse,
      height: 180 * mouthPulse,
      cornerRadius: 18,
      translate: { z: 18 },
      stroke: 8 * (1 - harryK * 0.7),
      color: PAL.coral,
    });
  }

  // Left & Right 3D Hinged Wooden Shutters (Swing wide open on Y-axis from 0 to +/- 1.85 rad!)
  const shutAngle = lerp(0.04, 1.85, openE);
  for (const side of [-1, 1]) {
    const hinge = new Zdog.Group({
      addTo: winG,
      translate: { x: side * 64, y: 0, z: 26 },
      rotate: { y: side * shutAngle },
      updateSort: true,
    });
    const panelZ = openE > 0.5 ? -6 : 6;
    new Zdog.Box({
      addTo: hinge,
      width: 60,
      height: 150,
      depth: 10,
      translate: { x: -side * 30 },
      color: PAL.tealDk,
      rearFace: PAL.tealDk,
      frontFace: PAL.tealDk,
      leftFace: PAL.tealDeep,
      rightFace: PAL.teal,
      topFace: PAL.teal,
    });
    // Raised wood shutter panels (visible on both front and inner faces as shutter swings 180°!)
    new Zdog.RoundedRect({
      addTo: hinge,
      width: 38,
      height: 50,
      cornerRadius: 4,
      translate: { x: -side * 30, y: -36, z: panelZ },
      stroke: 4,
      color: PAL.goldWarm,
    });
    new Zdog.RoundedRect({
      addTo: hinge,
      width: 38,
      height: 50,
      cornerRadius: 4,
      translate: { x: -side * 30, y: 36, z: panelZ },
      stroke: 4,
      color: PAL.goldWarm,
    });
  }

  // 3. 3D YOUNG HARRY POTTER POPPING UP IN THE WINDOW (给哈利 at 11.20s!)
  if (harryK > 0.02) {
    const hk = easeBack(harryK, 1.25);
    const harryG = new Zdog.Group({
      addTo: winG,
      translate: {
        x: 0,
        y: 28 + (1 - hk) * 55,
        z: 22 + hk * 18,
      },
      rotate: {
        y: -0.18 + Math.sin(t * 2.2) * 0.12,
        z: Math.cos(t * 1.8) * 0.04,
      },
      scale: hk * 1.04,
      updateSort: true,
    });

    // Hogwarts Robe Shoulders & Torso
    new Zdog.Cone({
      addTo: harryG,
      diameter: 96,
      length: 76,
      translate: { y: 48 },
      rotate: { x: TAU / 4 },
      color: '#1E293B',
      backface: '#0F172A',
    });

    // 3D Striped Burgundy & Gold Gryffindor Scarf (Stacked 3D Torus Rings + Knit Fringe Tail)
    new Zdog.Ellipse({
      addTo: harryG,
      diameter: 58,
      translate: { y: -2, z: 4 },
      rotate: { x: TAU / 4 - 0.15 },
      stroke: 15,
      color: '#B91C1C',
    });
    new Zdog.Ellipse({
      addTo: harryG,
      diameter: 56,
      translate: { y: 6, z: 5 },
      rotate: { x: TAU / 4 - 0.15 },
      stroke: 12,
      color: '#F59E0B',
    });
    // Dangling scarf tail
    new Zdog.Shape({
      addTo: harryG,
      path: [{ x: 16, y: 8, z: 26 }, { x: 22, y: 38, z: 28 }],
      stroke: 14,
      color: '#B91C1C',
    });
    new Zdog.Shape({
      addTo: harryG,
      path: [{ x: 19, y: 24, z: 29 }, { x: 21, y: 32, z: 30 }],
      stroke: 14,
      color: '#F59E0B',
    });

    // 3D Head & Messy Jet-Black Hair
    const hHead = new Zdog.Group({
      addTo: harryG,
      translate: { y: -34, z: 6 },
      rotate: { y: Math.sin(t * 2.5) * 0.14 },
      updateSort: true,
    });
    new Zdog.Shape({
      addTo: hHead,
      stroke: 68,
      color: '#FDE68A',
    });
    // Hair Hemisphere Cap + Spiky Forehead Locks
    new Zdog.Hemisphere({
      addTo: hHead,
      diameter: 72,
      translate: { y: -6, z: -2 },
      rotate: { x: TAU / 4 - 0.25 },
      color: '#0F172A',
      backface: '#1E293B',
    });
    for (const [lx, ly, lz] of [
      [-22, -22, 26], [-10, -26, 30], [6, -25, 30], [20, -22, 26], [0, -34, 18],
    ]) {
      new Zdog.Shape({
        addTo: hHead,
        path: [{ x: lx, y: ly - 6, z: lz }, { x: lx + 4, y: ly + 6, z: lz + 3 }],
        stroke: 14,
        color: '#0F172A',
      });
    }

    // Iconic Golden Lightning Bolt Scar on Forehead!
    new Zdog.Shape({
      addTo: hHead,
      path: [
        { x: 6, y: -22, z: 34 },
        { x: 2, y: -16, z: 35 },
        { x: 7, y: -15, z: 35 },
        { x: 3, y: -9, z: 35 },
      ],
      closed: false,
      stroke: 3.2,
      color: '#F59E0B',
    });

    // 3D Round Black Wire-Rim Glasses + Eyes
    for (const side of [-1, 1]) {
      new Zdog.Ellipse({
        addTo: hHead,
        diameter: 24,
        translate: { x: side * 15, y: -2, z: 33 },
        stroke: 4.2,
        color: '#0F172A',
      });
      new Zdog.Shape({
        addTo: hHead,
        translate: { x: side * 15, y: -2, z: 31 },
        stroke: 7.5,
        color: '#0F172A',
      });
      new Zdog.Shape({
        addTo: hHead,
        translate: { x: side * 15 - 2.5, y: -4.5, z: 33 },
        stroke: 3.5,
        color: '#FFFFFF',
      });
    }
    // Glasses Bridge
    new Zdog.Shape({
      addTo: hHead,
      path: [{ x: -3, y: -2, z: 34 }, { x: 3, y: -2, z: 34 }],
      stroke: 4,
      color: '#0F172A',
    });
    // Happy Smile
    new Zdog.Shape({
      addTo: hHead,
      path: [
        { x: -7, y: 12, z: 32 },
        { x: 0, y: 16, z: 33 },
        { x: 7, y: 12, z: 32 },
      ],
      closed: false,
      stroke: 3.5,
      color: PAL.coralDk,
    });

    // Outstretched 3D Hands on Window Sill
    new Zdog.Shape({
      addTo: harryG,
      translate: { x: -32, y: 26, z: 32 },
      stroke: 18,
      color: '#FDE68A',
    });
    new Zdog.Shape({
      addTo: harryG,
      translate: { x: 32, y: 20 - magicK * 14, z: 32 },
      stroke: 18,
      color: '#FDE68A',
    });

    // 4. 3D HOLLY MAGIC WAND & ORBITING STARS (魔法 at 17.92s!)
    if (magicK > 0.02) {
      const mk = easeBack(magicK, 1.3);
      const wandWave = Math.sin(t * 7) * 0.18;
      const wandG = new Zdog.Group({
        addTo: harryG,
        translate: { x: 34, y: 10, z: 36 },
        rotate: { z: -0.45 + wandWave, y: 0.25 },
        scale: mk,
        updateSort: true,
      });
      new Zdog.Shape({
        addTo: wandG,
        path: [{ x: 0, y: 0, z: 0 }, { x: 46, y: -48, z: 18 }],
        stroke: 7,
        color: '#78350F',
      });
      // Glowing Golden Wand Tip Sphere
      new Zdog.Shape({
        addTo: wandG,
        translate: { x: 50, y: -52, z: 20 },
        stroke: 18 * (0.9 + 0.15 * Math.sin(t * 10)),
        color: '#FEF08A',
      });
    }
  }

  // 5. 3D FLOATING HOGWARTS CANDLES & 3D ORBITING STARS (魔法 at 17.92s!)
  if (magicK > 0.02) {
    const ck = easeBack(magicK, 1.2);
    const candlePositions = [
      [-155, -185, 65, 0.0],
      [-55, -215, 80, 1.5],
      [65, -195, 70, 3.0],
    ];
    for (const [cxC, cyC, czC, ph] of candlePositions) {
      const bob = Math.sin(t * 4.2 + ph) * 8;
      const cG = new Zdog.Group({
        addTo: houseG,
        translate: { x: cxC, y: cyC + bob, z: czC },
        scale: ck,
        updateSort: true,
      });
      new Zdog.Cylinder({
        addTo: cG,
        diameter: 16,
        length: 42,
        rotate: { x: TAU / 4 },
        color: '#FFFBEB',
        backface: '#FDE68A',
      });
      new Zdog.Cone({
        addTo: cG,
        diameter: 14,
        length: 20,
        translate: { y: -24 },
        rotate: { x: TAU / 4 },
        color: '#FACC15',
        backface: PAL.coral,
      });
    }
  }

  // 6. 3D ENVELOPE (送来 13.57s), 3D WAX SEAL STAMP (一封 15.59s) & UNFOLDED 3D SCROLL (信 19.95s)
  if (delivK > 0.02) {
    const dk = easeBack(delivK, 1.2);
    const sk = easeBack(sealK, 1.35);
    const lk = easeBack(letterK, 1.2);

    const letterGroup = new Zdog.Group({
      addTo: world,
      translate: {
        x: -55,
        y: 72 + Math.sin(t * 3.6) * 5,
        z: 145,
      },
      rotate: {
        y: 0.18 + lk * Math.PI * 2 + Math.sin(t * 2.2) * 0.16,
        z: -0.04 + lk * 0.04,
      },
      scale: dk * 1.18,
      updateSort: true,
    });

    // 3D Tilted Golden Orbital Magic Rings & Stars around the Letter (魔法 at 17.92s!)
    if (magicK > 0.02) {
      const mrK = easeBack(magicK, 1.25);
      const orbitG = new Zdog.Group({
        addTo: letterGroup,
        scale: mrK,
        updateSort: true,
      });
      new Zdog.Ellipse({
        addTo: orbitG,
        diameter: 146,
        rotate: { x: 1.15, y: 0.35, z: t * 2.4 },
        stroke: 4.5,
        color: '#FDE047',
      });
      new Zdog.Ellipse({
        addTo: orbitG,
        diameter: 132,
        rotate: { x: -1.05, y: -0.45, z: -t * 2.0 },
        stroke: 3.5,
        color: PAL.teal,
      });
      for (let s = 0; s < 4; s++) {
        const ang = t * 2.8 + (s * TAU) / 4;
        new Zdog.Shape({
          addTo: orbitG,
          translate: {
            x: Math.cos(ang) * 76,
            y: Math.sin(ang) * 28,
            z: Math.sin(ang) * 55,
          },
          stroke: s % 2 === 0 ? 11 : 9,
          color: s % 2 === 0 ? '#FEF08A' : PAL.coral,
        });
      }
    }

    if (lk < 0.55) {
      // 3D SEALED PARCHMENT ENVELOPE (送来 & 一封)
      new Zdog.Box({
        addTo: letterGroup,
        width: 108,
        height: 74,
        depth: 14,
        color: '#FEF3C7',
        topFace: '#FFFBEB',
        rightFace: '#FDE68A',
        leftFace: '#F59E0B',
      });
      // Envelope V-flap lines
      new Zdog.Shape({
        addTo: letterGroup,
        path: [
          { x: -50, y: -33, z: 9 },
          { x: 0, y: 6, z: 10 },
          { x: 50, y: -33, z: 9 },
        ],
        closed: false,
        stroke: 4,
        color: '#D97706',
      });

      // 3D Crimson Hogwarts Wax Seal (一封 = "one wax-sealed"!)
      if (sealK > 0.02) {
        const sealG = new Zdog.Group({
          addTo: letterGroup,
          translate: { z: 12 + (1 - clamp(sk)) * 65 },
          scale: clamp(sk),
          updateSort: true,
        });
        // Outer wavy wax rim
        new Zdog.Cylinder({
          addTo: sealG,
          diameter: 36,
          length: 8,
          color: '#DC2626',
          frontFace: '#B91C1C',
          backface: '#7F1D1D',
        });
        new Zdog.Ellipse({
          addTo: sealG,
          diameter: 26,
          translate: { z: 5 },
          stroke: 2.5,
          color: '#FACC15',
        });
        // 3D Golden 'H' Crest on Wax Seal
        new Zdog.Shape({
          addTo: sealG,
          path: [{ x: -5, y: -6, z: 6 }, { x: -5, y: 6, z: 6 }],
          stroke: 3,
          color: '#FEF08A',
        });
        new Zdog.Shape({
          addTo: sealG,
          path: [{ x: 5, y: -6, z: 6 }, { x: 5, y: 6, z: 6 }],
          stroke: 3,
          color: '#FEF08A',
        });
        new Zdog.Shape({
          addTo: sealG,
          path: [{ x: -5, y: 0, z: 6 }, { x: 5, y: 0, z: 6 }],
          stroke: 3,
          color: '#FEF08A',
        });

        // 3D Brass & Rosewood Wax-Seal Stamp Handle pressing down at 15.59s..17.30s!
        if (sealK > 0.05 && sealK < 0.88) {
          const stampLift = easeInOutCubic(seg(sealK, 0.35, 0.88)) * 75;
          const stampG = new Zdog.Group({
            addTo: sealG,
            translate: { y: -18 - stampLift, z: 24 + stampLift * 0.6 },
            rotate: { x: -0.55 },
            updateSort: true,
          });
          new Zdog.Cylinder({
            addTo: stampG,
            diameter: 28,
            length: 12,
            rotate: { x: TAU / 4 },
            color: '#F59E0B',
          });
          new Zdog.Cone({
            addTo: stampG,
            diameter: 22,
            length: 36,
            translate: { y: -24 },
            rotate: { x: TAU / 4 },
            color: '#78350F',
          });
          new Zdog.Shape({
            addTo: stampG,
            translate: { y: -44 },
            stroke: 24,
            color: '#991B1B',
          });
        }
      }
    } else {
      // 3D UNFOLDED HOGWARTS ACCEPTANCE SCROLL (信 = "letter" at 19.95s!)
      const scrollScale = easeBack(seg(lk, 0.45, 1.0), 1.25);
      const scrollG = new Zdog.Group({
        addTo: letterGroup,
        scale: scrollScale,
        updateSort: true,
      });
      // Main Parchment Sheet
      new Zdog.Box({
        addTo: scrollG,
        width: 104,
        height: 128,
        depth: 8,
        color: '#FFFBEB',
        rightFace: '#FEF3C7',
        leftFace: '#FDE68A',
      });
      // Top & Bottom Turned Wooden Scroll Rollers + Gold Finials
      for (const sy of [-66, 66]) {
        new Zdog.Cylinder({
          addTo: scrollG,
          diameter: 16,
          length: 122,
          translate: { y: sy, z: 4 },
          rotate: { y: TAU / 4 },
          color: '#92400E',
          backface: '#78350F',
        });
        for (const sx of [-66, 66]) {
          new Zdog.Shape({
            addTo: scrollG,
            translate: { x: sx, y: sy, z: 4 },
            stroke: 18,
            color: '#F59E0B',
          });
        }
      }
      // Crimson Wax Crest at top of scroll + 4 Calligraphic Text Lines
      new Zdog.Cylinder({
        addTo: scrollG,
        diameter: 26,
        length: 6,
        translate: { y: -34, z: 6 },
        color: '#DC2626',
      });
      for (const ly of [-6, 12, 30, 46]) {
        new Zdog.Shape({
          addTo: scrollG,
          path: [{ x: -34, y: ly, z: 6 }, { x: 34, y: ly, z: 6 }],
          stroke: 5,
          color: ly === -6 ? PAL.coral : '#475569',
        });
      }
    }
  }
}

// ============================================================================
// 6. 3D STEAMING KANSHU TEAL CERAMIC MUG ON CORAL SAUCER (Lower-Left Desk)
// ============================================================================
function renderMug3D(ctx, x, y, t) {
  const illo = new Zdog.Anchor({
    translate: { x, y },
    rotate: { x: -0.32, y: 0.35 + Math.sin(t * 1.1) * 0.08 },
  });

  // 3D Coral Saucer
  new Zdog.Cylinder({
    addTo: illo,
    diameter: 132,
    length: 12,
    translate: { y: 36 },
    rotate: { x: TAU / 4 },
    color: PAL.coral,
    backface: PAL.coralDk,
    frontFace: PAL.coralLt,
  });

  // 3D Curved Ceramic Handle
  new Zdog.Ellipse({
    addTo: illo,
    diameter: 46,
    translate: { x: 46, y: -4 },
    stroke: 12,
    color: PAL.tealDk,
  });

  // 3D Kanshu Teal Mug Cylinder
  new Zdog.Cylinder({
    addTo: illo,
    diameter: 92,
    length: 76,
    translate: { y: -4 },
    rotate: { x: TAU / 4 },
    color: PAL.teal,
    backface: PAL.tealDk,
    frontFace: '#FFFDF9',
  });

  // Hot Cocoa / Tea Surface Disc inside rim
  new Zdog.Ellipse({
    addTo: illo,
    diameter: 74,
    translate: { y: -41, z: 2 },
    rotate: { x: TAU / 4 },
    fill: true,
    stroke: 2,
    color: '#B4693E',
  });

  // Rising 3D Steam Coils
  for (let s = 0; s < 2; s++) {
    const ph = (t * 0.75 + s * 0.5) % 1;
    const sy = -62 - ph * 42;
    const sx = -12 + s * 24 + Math.sin(t * 3 + s) * 8;
    new Zdog.Shape({
      addTo: illo,
      path: [
        { x: sx, y: sy + 18, z: 0 },
        { x: sx - 8, y: sy + 4, z: 6 },
        { x: sx + 8, y: sy - 12, z: -4 },
      ],
      closed: false,
      stroke: 6 * (1 - ph * 0.65),
      color: '#FFFDF9',
    });
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  illo.updateGraph();
  illo.renderGraphCanvas(ctx);
  ctx.restore();
}

// ============================================================================
// 7. 3D SCULPTED TAPPING HAND WITH RIBBED CORAL KNIT CUFF
// ============================================================================
function renderTapHand3D(ctx, tx, ty, tapRip = 0, alphaK = 1) {
  if (alphaK <= 0.02) return;
  const scaleK = easeBack(clamp(alphaK), 1.2);
  const press = tapRip > 0 && tapRip < 0.45 ? Math.sin((tapRip / 0.45) * Math.PI) : 0;

  // 2D Concentric Tap Ripple Rings on the book page under the fingertip
  if (tapRip > 0.01 && tapRip < 0.98) {
    ctx.save();
    const r1 = lerp(14, 58, easeOut(tapRip));
    const r2 = lerp(8, 36, easeOut(clamp(tapRip * 1.25)));
    ctx.globalAlpha = (1 - tapRip) * 0.85;
    ctx.strokeStyle = PAL.coral;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(tx, ty - 4, r1, r1 * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = PAL.teal;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(tx, ty - 4, r2, r2 * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const illo = new Zdog.Anchor({
    translate: { x: tx + 16, y: ty + 68 - press * 5 },
    rotate: {
      z: -0.24,
      x: -0.18 - press * 0.28,
      y: -0.22 + press * 0.12,
    },
    scale: 0.72 * scaleK,
  });

  const handG = new Zdog.Group({ addTo: illo, updateSort: true });

  // Sculpted 3D Palm
  new Zdog.RoundedRect({
    addTo: handG,
    width: 44,
    height: 46,
    cornerRadius: 16,
    translate: { x: 4, y: 12, z: 0 },
    stroke: 22,
    fill: true,
    color: '#FCD5C0',
  });

  // Extended 3D Index Finger pointing to the word + Coral Fingernail
  new Zdog.Shape({
    addTo: handG,
    path: [{ x: -8, y: 2, z: 4 }, { x: -8, y: -38, z: 10 + press * 8 }],
    stroke: 18,
    color: '#FDE2D2',
  });
  new Zdog.Ellipse({
    addTo: handG,
    width: 10,
    height: 12,
    translate: { x: -8, y: -41, z: 18 + press * 8 },
    fill: true,
    stroke: 2,
    color: PAL.coral,
  });

  // Curled Middle, Ring & Pinky 3D Fingers
  new Zdog.Shape({
    addTo: handG,
    path: [{ x: 8, y: 0, z: 2 }, { x: 10, y: -12, z: -4 }],
    stroke: 16,
    color: '#F5C2A8',
  });
  new Zdog.Shape({
    addTo: handG,
    path: [{ x: 21, y: 5, z: 0 }, { x: 23, y: -6, z: -6 }],
    stroke: 15,
    color: '#EBB094',
  });

  // 3D Thumb on left
  new Zdog.Shape({
    addTo: handG,
    path: [{ x: -16, y: 14, z: 4 }, { x: -30, y: 2, z: 8 }],
    stroke: 16,
    color: '#FCD5C0',
  });

  // 3D Ribbed Coral Knit Sweater Cuff
  new Zdog.Cylinder({
    addTo: handG,
    diameter: 58,
    length: 34,
    translate: { x: 4, y: 50, z: -2 },
    rotate: { x: TAU / 4 },
    color: PAL.coral,
    backface: PAL.coralDk,
    frontFace: PAL.coralLt,
  });
  new Zdog.Ellipse({
    addTo: handG,
    diameter: 60,
    translate: { x: 4, y: 35, z: -2 },
    rotate: { x: TAU / 4 },
    stroke: 6,
    color: PAL.gold,
  });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  illo.updateGraph();
  illo.renderGraphCanvas(ctx);
  ctx.restore();
}
