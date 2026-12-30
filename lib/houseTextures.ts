import * as THREE from "three";

export function makeMosaicTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#D8CEBC";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#EFE4CE";
    ctx.fillRect(8, 8, 240, 240);
    ctx.strokeStyle = "#C7B99E";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 228, 228);

    const palette = ["#FAF4E6", "#F2E7D0", "#E7D9BE", "#FDF9F0", "#DFD0B4"];
    const step = 28;
    for (let y = 22; y < 228; y += step) {
      for (let x = 22; x < 228; x += step) {
        const idx = ((x * 7 + y * 13) >> 3) % palette.length;
        ctx.fillStyle = palette[idx];
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, step - 5, step - 5, 4);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.anisotropy = 4;
  return tex;
}

export function makeSilverPlasterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#C8CDD1";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle =
        i % 3 === 0
          ? "rgba(255,255,255,0.22)"
          : i % 3 === 1
          ? "rgba(100,116,139,0.16)"
          : "rgba(226,232,240,0.2)";
      ctx.fillRect(x, y, 10 + (i % 8), 4 + (i % 5));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

export function makeDamaskWallpaperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F4F3F0";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 3;
    for (let y = 32; y < 256; y += 64) {
      for (let x = 32; x < 256; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y - 18);
        ctx.quadraticCurveTo(x + 16, y, x, y + 18);
        ctx.quadraticCurveTo(x - 16, y, x, y - 18);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = 4;
  return tex;
}

export function makeRedCarpetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#881B1E";
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "#E5C185";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 232, 232);
    ctx.strokeStyle = "#5C1013";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 208, 208);

    for (const cy of [76, 180]) {
      ctx.fillStyle = "#A92B2E";
      ctx.strokeStyle = "#F3DFB8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, cy - 36);
      ctx.lineTo(180, cy);
      ctx.lineTo(128, cy + 36);
      ctx.lineTo(76, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#27272A";
      ctx.beginPath();
      ctx.arc(128, cy, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeBlueTapchanCarpetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#C7D8E8";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#5D7F9E";
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 232, 232);
    ctx.strokeStyle = "#93AEC7";
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, 204, 204);

    for (let x = 58; x <= 198; x += 46) {
      for (let y = 58; y <= 198; y += 46) {
        ctx.fillStyle = "#7D9AB6";
        ctx.beginPath();
        ctx.moveTo(x, y - 14);
        ctx.lineTo(x + 14, y);
        ctx.lineTo(x, y + 14);
        ctx.lineTo(x - 14, y);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeGrayBeigeTapchanCarpetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#D6CFC3";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#8C8273";
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 232, 232);
    ctx.strokeStyle = "#B5ABA0";
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, 204, 204);

    for (let x = 64; x <= 192; x += 64) {
      for (let y = 64; y <= 192; y += 64) {
        ctx.strokeStyle = "#78716C";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeGrayOverlayRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#DCDFE4";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#9CA3AF";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 232, 232);
    ctx.strokeStyle = "#B4BAC4";
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 204, 204);

    ctx.fillStyle = "rgba(107, 114, 128, 0.25)";
    ctx.beginPath();
    ctx.roundRect(68, 68, 120, 120, 18);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeAbstractMarbleCarpetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ECEEF0";
    ctx.fillRect(0, 0, 256, 256);
    // Abstract diagonal gray & charcoal streaks matching karidor photo
    const strokes = [
      { c: "#94A3B8", w: 6 },
      { c: "#1E293B", w: 4 },
      { c: "#64748B", w: 5 },
    ];
    for (let i = 0; i < 36; i++) {
      const s = strokes[i % strokes.length];
      ctx.strokeStyle = s.c;
      ctx.lineWidth = s.w;
      const x1 = (i * 47) % 256;
      const y1 = (i * 71) % 256;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo((x1 + 95) % 260, (y1 + 65) % 260);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = 4;
  return tex;
}

export function makeBeigeBlackGeoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#D6CBB8";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#27272A";
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        ctx.fillRect(x + 4, y + 6, 4, 18);
        ctx.fillRect(x + 14, y + 6, 4, 18);
        ctx.fillRect(x + 22, y + 12, 6, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.anisotropy = 4;
  return tex;
}

export function makeLightWoodLaminateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#DFD5C5";
    ctx.fillRect(0, 0, 256, 256);
    const plankH = 32;
    for (let y = 0; y < 256; y += plankH) {
      ctx.fillStyle = (y / plankH) % 2 === 0 ? "#E6DDD0" : "#D9CEBE";
      ctx.fillRect(0, y + 1, 256, plankH - 2);
      ctx.strokeStyle = "#C7B9A5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 4;
  return tex;
}

export function makeBedspreadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#E8EEF2";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 24; y < 256; y += 48) {
      for (let x = 24; x < 256; x += 48) {
        ctx.fillStyle = "#7B9BB3";
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#D4A373";
        ctx.beginPath();
        ctx.arc(x + 12, y + 10, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeGrayMarbleMatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#DDE1E6";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 240);

    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 41) % 256, 16);
      ctx.lineTo(((i * 97) + 40) % 240, 240);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeLinoleumTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7D5B3E";
    ctx.fillRect(0, 0, 256, 256);
    const tile = 64;
    for (let y = 0; y < 256; y += tile) {
      for (let x = 0; x < 256; x += tile) {
        const alt = ((x / tile + y / tile) % 2) === 0;
        ctx.fillStyle = alt ? "#B7926E" : "#9E7854";
        ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
        ctx.strokeStyle = "#DFC3A3";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 12, y + 12, tile - 24, tile - 24);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 4;
  return tex;
}

export function makeMarbleTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#EED5C3";
    ctx.fillRect(0, 0, 256, 256);
    const tw = 64;
    const th = 42;
    for (let y = 0; y < 256; y += th) {
      for (let x = 0; x < 256; x += tw) {
        ctx.fillStyle = (x + y) % 128 === 0 ? "#F2DDD0" : "#E9CCB8";
        ctx.fillRect(x + 1, y + 1, tw - 2, th - 2);
      }
    }
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 32);
      ctx.bezierCurveTo(80, i * 32 + 12, 160, i * 32 - 12, 256, i * 32 + 6);
      ctx.stroke();
    }
    ctx.fillStyle = "#A97B5D";
    ctx.fillRect(0, 122, 256, 18);
    ctx.fillStyle = "#FAF0E6";
    for (let x = 8; x < 256; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 125);
      ctx.lineTo(x + 7, 131);
      ctx.lineTo(x, 137);
      ctx.lineTo(x - 7, 131);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = 4;
  return tex;
}

export function makeHammomFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#EFE6DC";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#D4C7B9";
    ctx.lineWidth = 3;
    for (let x = 0; x <= 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 0; y <= 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

export function makeWroughtIronTransomTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(39, 46, 54, 0.72)";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#18181B";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 120);

    ctx.strokeStyle = "#52525B";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 12);
    ctx.lineTo(128, 116);
    ctx.moveTo(20, 64);
    ctx.lineTo(236, 64);
    ctx.stroke();

    for (const cx of [74, 182]) {
      ctx.beginPath();
      ctx.arc(cx, 44, 18, 0, Math.PI * 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, 84, 18, Math.PI * 0.3, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeOrnateAmberDoorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#E5D39E";
    ctx.fillRect(0, 0, 192, 384);
    ctx.strokeStyle = "#B89548";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 172, 364);
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 136, 150);
    ctx.strokeRect(28, 250, 136, 106);

    ctx.beginPath();
    ctx.ellipse(96, 214, 48, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeRoom3OrnateCarpetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#E6DFD2";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#27272A";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.strokeStyle = "#78716C";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 208, 208);

    // Ornate circular floral medallions matching room 3 photo
    for (const cy of [78, 178]) {
      ctx.strokeStyle = "#3F3F46";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(128, cy, 38, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#93C5FD";
      ctx.beginPath();
      ctx.arc(128, cy, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#52525B";
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a) * 16, cy + Math.sin(a) * 16);
        ctx.lineTo(128 + Math.cos(a) * 34, cy + Math.sin(a) * 34);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.anisotropy = 4;
  return tex;
}

export function makeCreamGoldDamaskTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F4EADF";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(180, 140, 95, 0.36)";
    ctx.lineWidth = 3;
    for (let y = 32; y < 256; y += 64) {
      for (let x = 32; x < 256; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y - 16);
        ctx.quadraticCurveTo(x + 15, y, x, y + 16);
        ctx.quadraticCurveTo(x - 15, y, x, y - 16);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = 4;
  return tex;
}

export function makeCheckeredBagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const s = 16;
    for (let y = 0; y < 128; y += s) {
      for (let x = 0; x < 128; x += s) {
        ctx.fillStyle = ((x / s + y / s) % 2) === 0 ? "#D6C5B3" : "#6B5242";
        ctx.fillRect(x, y, s, s);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeBlueStripedRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#60A5FA";
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 16; x < 256; x += 48) {
      ctx.fillStyle = "#1E3A8A";
      ctx.fillRect(x, 0, 14, 256);
      ctx.fillStyle = "#BAE6FD";
      ctx.fillRect(x + 20, 0, 10, 256);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function makeHorseCalendarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 192, 256);
    // Top horse/sky landscape header
    ctx.fillStyle = "#64748B";
    ctx.fillRect(10, 10, 172, 100);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(10, 65, 172, 45);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(36, 48, 44, 34); // stylized blocky horse silhouette
    ctx.fillRect(72, 34, 18, 22);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("2026", 18, 100);
    // Calendar month grids
    ctx.fillStyle = "#334155";
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillRect(14 + c * 58, 122 + r * 30, 48, 22);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

