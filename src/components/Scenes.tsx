import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/*
  Screen-printed travel posters, drawn by hand as flat layers of colour. Each moving part is its
  own <svg>, so the phone's graphics chip can slide it without redrawing the whole picture, which
  keeps the animation smooth and easy on the battery.
*/

export type SceneName = 'departure' | 'da-nang' | 'sapa' | 'hanoi' | 'home';

const PAPER = '#FBF6EC';

/** The top colour of each sky. It also tints the phone's status bar. */
export const SCENE_SKY: Record<SceneName, string> = {
  departure: '#FCE9C6',
  'da-nang': '#FDECCB',
  sapa: '#F4EFDC',
  hanoi: '#6B1A1C',
  home: '#FCE9C6',
};

function Layer({ name, children }: { name?: string; children: ComponentChildren }) {
  const className = name === undefined ? 'scene__layer' : `scene__layer scene__${name}`;
  return (
    <svg class={className} viewBox="0 0 400 480" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

function Bands({ colors, from, to }: { colors: readonly string[]; from: number; to: number }) {
  const height = (to - from) / colors.length;
  return (
    <>
      {colors.map((color, index) => (
        <rect
          key={color}
          x="-70"
          y={from + index * height}
          width="540"
          height={height + 1}
          fill={color}
        />
      ))}
    </>
  );
}

function scallops(y: number, widths: readonly number[], squash = 0.72): string {
  let path = `M-70 490 V${y}`;
  for (const width of widths) {
    path += ` a${width / 2} ${(width / 2) * squash} 0 0 1 ${width} 0`;
  }
  return `${path} V490 Z`;
}

function Merge() {
  return (
    <Layer name="merge">
      <path d="M-70 490 V464 C 40 448 140 472 240 458 S 380 448 470 464 V490 Z" fill={PAPER} />
    </Layer>
  );
}

function Plane() {
  return (
    <Layer name="plane">
      <path
        d="M-20 306 C 80 306 206 258 316 140"
        fill="none"
        stroke="#FFFDF6"
        stroke-width="3"
        stroke-linecap="round"
        stroke-dasharray="1 11"
      />
      <g transform="translate(330 124) rotate(135) scale(1.25) translate(-21 -20)">
        <path
          d="M2 20 L14 16 L22 3 L27 3 L23 16 L34 16 L38 10 L41 10 L39 20 L41 30 L38 30 L34 24 L23 24 L27 37 L22 37 L14 24 Z"
          fill="#FFFDF6"
        />
      </g>
    </Layer>
  );
}

function Skies({ sunX, plane }: { sunX: number; plane: boolean }) {
  return (
    <>
      <Layer>
        <Bands
          colors={['#FCE9C6', '#FBE0B2', '#F9D49C', '#F7C586', '#F4B372', '#F09F62', '#EB8B57']}
          from={0}
          to={430}
        />
      </Layer>
      <Layer name="sun">
        <circle cx={sunX} cy="306" r="76" fill="#E5472E" />
      </Layer>
      {plane && <Plane />}
      <Layer>
        <path
          d="M-20 420 C-6 372 6 352 22 356 C34 340 52 340 60 372 C70 340 92 322 108 330 C122 336 126 372 136 386 C150 360 170 350 186 360 C198 368 204 392 214 398 C230 372 252 340 276 344 C296 348 302 380 312 392 C326 372 350 350 372 356 C392 362 404 390 420 400 V480 H-20 Z"
          fill="#C9694F"
        />
        <path
          d="M-20 440 C0 410 20 392 44 400 C60 406 66 428 78 432 C96 408 120 380 146 390 C166 398 170 428 184 436 C204 420 222 404 246 412 C262 418 268 436 284 438 C302 416 330 394 358 402 C384 410 396 432 420 436 V480 H-20 Z"
          fill="#8E3F3F"
        />
      </Layer>
      <Layer name="drift-slow">
        <path d={scallops(428, [90, 120, 70, 140, 80, 110])} fill="#FFEBCB" />
      </Layer>
      <Layer name="drift-fast">
        <path d={scallops(448, [120, 70, 150, 90, 130])} fill="#FFF6E6" />
      </Layer>
      <Layer name="merge">
        <path d={scallops(466, [150, 110, 170, 120])} fill={PAPER} />
      </Layer>
    </>
  );
}

function DaNang() {
  const humps = [28, 122, 212, 298];
  return (
    <>
      <Layer>
        <Bands
          colors={['#FDECCB', '#FCE2B4', '#FAD59C', '#F8C684', '#F5B46F', '#F1A05F']}
          from={0}
          to={342}
        />
      </Layer>
      <Layer name="sun">
        <circle cx="302" cy="274" r="50" fill="#E8503A" />
      </Layer>
      <Layer>
        <path d="M232 342 C 280 326 340 322 430 334 V342 Z" fill="#7FB0A8" />
        <path
          d="M-20 342 C 20 318 50 274 96 266 C 130 260 150 296 186 312 C 206 320 228 332 256 342 Z"
          fill="#3E8285"
        />
        <path d="M-20 342 C 10 330 40 306 72 306 C 100 306 124 326 168 342 Z" fill="#1F5C62" />
        <Bands
          colors={['#129AA0', '#0F8C94', '#0C7E88', '#0A707B', '#08626E', '#06545F']}
          from={338}
          to={490}
        />
      </Layer>
      <Layer name="drift-fast">
        <path
          d="M40 404 h44 M150 420 h60 M270 400 h36 M90 442 h50 M230 448 h70 M340 428 h44 M-30 424 h30 M410 410 h30"
          stroke="#BDEBE6"
          stroke-width="2.5"
          stroke-linecap="round"
          opacity="0.7"
        />
      </Layer>
      <Layer>
        {humps.map((x) => (
          <rect key={x} x={x - 4} y="370" width="8" height="34" fill="#0B3238" />
        ))}
        <rect x="-20" y="366" width="440" height="6" fill="#0B3238" />
        <path
          d="M-20 366 Q 28 318 76 366 Q 122 322 168 366 Q 212 326 256 366 Q 298 330 340 366 Q 362 352 374 326"
          fill="none"
          stroke="#F5B83A"
          stroke-width="7"
          stroke-linecap="round"
        />
        <path d="M366 334 L372 318 L394 312 L386 324 L398 328 L380 338 Z" fill="#F5B83A" />
        <path
          d="M4 366 V350 M28 366 V342 M52 366 V350 M100 366 V352 M122 366 V344 M146 366 V352 M190 366 V354 M212 366 V346 M236 366 V354 M276 366 V356 M298 366 V348 M322 366 V356"
          stroke="#F5B83A"
          stroke-width="1.6"
        />
        <path d="M-20 490 V448 C 30 438 110 442 176 490 Z" fill="#F5D9A6" />
        <path d="M30 482 C 38 440 44 390 62 332 L70 334 C 56 392 52 440 48 482 Z" fill="#0B3238" />
        <g fill="#0B3238">
          <path d="M66 332 C 46 308 16 304 -10 318 C 14 316 42 322 66 332 Z" />
          <path d="M66 332 C 56 300 34 280 6 276 C 28 290 50 310 66 332 Z" />
          <path d="M66 332 C 70 298 88 276 116 268 C 98 288 80 308 66 332 Z" />
          <path d="M66 332 C 88 312 118 308 144 322 C 118 320 92 324 66 332 Z" />
          <path d="M66 332 C 86 330 112 342 124 366 C 106 350 86 340 66 332 Z" />
          <path d="M66 332 C 46 332 20 346 8 370 C 28 354 46 342 66 332 Z" />
        </g>
      </Layer>
      <Merge />
    </>
  );
}

const TERRACES = [
  { y: 306, lift: 4, fill: '#B7D27A' },
  { y: 318, lift: 5, fill: '#97C067' },
  { y: 331, lift: 6, fill: '#B0CD74' },
  { y: 346, lift: 8, fill: '#84B45C' },
  { y: 363, lift: 10, fill: '#A1C66A' },
  { y: 383, lift: 12, fill: '#6FA54F' },
  { y: 406, lift: 14, fill: '#8EBB5E' },
  { y: 433, lift: 16, fill: '#5B9445' },
  { y: 462, lift: 18, fill: '#78AB52' },
];

function terrace(y: number, lift: number): string {
  return `M-30 ${y + lift} C 60 ${y - 22} 150 ${y - 26} 230 ${y - 2} S 360 ${y + 20} 430 ${y - lift} V490 H-30 Z`;
}

function Sapa() {
  return (
    <>
      <Layer>
        <Bands colors={['#F4EFDC', '#ECEBD8', '#E2E6D5', '#D6E0D2', '#C9D8CF']} from={0} to={320} />
      </Layer>
      <Layer name="sun">
        <circle cx="104" cy="262" r="44" fill="#F6DC93" />
      </Layer>
      <Layer>
        <path
          d="M-20 316 C 20 296 50 290 80 280 C 110 268 130 276 160 258 C 190 238 215 226 240 234 C 262 242 280 228 300 238 C 330 252 370 266 420 276 V400 H-20 Z"
          fill="#8FA8C4"
        />
      </Layer>
      <Layer name="drift-slow">
        <path
          d="M-70 286 C 30 270 120 276 200 284 C 280 292 380 278 470 286 C 380 304 260 300 180 298 C 100 296 20 306 -70 286 Z"
          fill="#F4F6EC"
          opacity="0.85"
        />
      </Layer>
      <Layer>
        <path
          d="M-20 322 C 30 296 80 286 130 300 C 170 310 210 280 260 276 C 310 272 360 296 420 288 V420 H-20 Z"
          fill="#5F80A8"
        />
        <path
          d="M-20 340 C 40 316 100 310 160 322 C 220 334 280 300 340 306 C 370 310 400 316 420 312 V420 H-20 Z"
          fill="#3B5C86"
        />
      </Layer>
      <Layer name="drift-fast">
        <path
          d="M-70 326 C 40 310 140 320 230 326 C 310 332 390 318 470 328 C 380 344 280 340 200 338 C 110 336 20 344 -70 326 Z"
          fill="#F7F8EF"
          opacity="0.8"
        />
      </Layer>
      <Layer>
        {TERRACES.map(({ y, lift, fill }) => (
          <path
            key={y}
            d={terrace(y, lift)}
            fill={fill}
            stroke="#E6F0AE"
            stroke-width="1.4"
            stroke-opacity="0.75"
          />
        ))}
        <g>
          <circle cx="44" cy="322" r="11" fill="#2F6B46" />
          <circle cx="58" cy="326" r="8" fill="#2F6B46" />
          <circle cx="350" cy="346" r="12" fill="#2F6B46" />
          <circle cx="366" cy="350" r="8" fill="#2F6B46" />
          <rect x="274" y="326" width="36" height="13" fill="#7B4A32" />
          <path d="M266 327 L292 310 L318 327 Z" fill="#33211F" />
          <rect x="287" y="330" width="9" height="9" fill="#F2C879" />
          {/* Two farmers in conical hats, walking along a terrace. */}
          <rect x="146" y="362" width="9" height="17" rx="3" fill="#222C63" />
          <path d="M138 364 L150.5 350 L163 364 Z" fill="#FFF6DC" />
          <rect x="176" y="366" width="8" height="15" rx="3" fill="#B3261E" />
          <path d="M169 368 L180 356 L191 368 Z" fill="#FFF6DC" />
        </g>
      </Layer>
      <Merge />
    </>
  );
}

function Lantern({
  x,
  drop,
  r,
  fill,
  sway,
}: {
  x: number;
  drop: number;
  r: number;
  fill: string;
  sway: string;
}) {
  const top = drop + 6;
  const middle = top + r * 1.12;
  const bottom = top + r * 2.24;
  return (
    <g class={`lantern lantern--${sway}`}>
      <path d={`M${x} 0 V${drop}`} stroke="#2A0F12" stroke-width="1.5" />
      <rect x={x - r * 0.42} y={drop} width={r * 0.84} height="7" rx="1.5" fill="#2A0F12" />
      <ellipse cx={x} cy={middle} rx={r} ry={r * 1.12} fill={fill} />
      <ellipse
        cx={x}
        cy={middle}
        rx={r * 0.58}
        ry={r * 1.12}
        fill="none"
        stroke="#2A0F12"
        stroke-opacity="0.28"
        stroke-width="1.5"
      />
      <path
        d={`M${x} ${top} V${bottom}`}
        stroke="#2A0F12"
        stroke-opacity="0.28"
        stroke-width="1.5"
      />
      <rect x={x - r * 0.36} y={bottom - 1} width={r * 0.72} height="6" rx="1.5" fill="#2A0F12" />
      <path d={`M${x} ${bottom + 4} v20`} stroke={fill} stroke-width="3" stroke-linecap="round" />
    </g>
  );
}

function Lanterns() {
  return (
    <svg class="scene__lanterns" viewBox="0 0 170 240" aria-hidden="true" focusable="false">
      <Lantern x={36} drop={92} r={21} fill="#F0703A" sway="b" />
      <Lantern x={88} drop={34} r={27} fill="#F6B73C" sway="a" />
      <Lantern x={140} drop={110} r={18} fill="#FFE08A" sway="c" />
    </svg>
  );
}

function Hanoi() {
  return (
    <>
      <Layer>
        <Bands
          colors={[
            '#6B1A1C',
            '#84201D',
            '#A1291F',
            '#BD3823',
            '#D64F2A',
            '#E76E34',
            '#F19245',
            '#F6B35C',
          ]}
          from={0}
          to={356}
        />
      </Layer>
      <Layer name="sun">
        <circle cx="200" cy="304" r="68" fill="#FFE6B0" />
      </Layer>
      <Layer>
        <path
          d="M-70 366 V352 a20 13 0 0 1 40 0 a30 20 0 0 1 60 0 a18 12 0 0 1 36 0 a35 24 0 0 1 70 0 a22 14 0 0 1 44 0 a26 18 0 0 1 52 0 a40 26 0 0 1 80 0 a24 16 0 0 1 48 0 a33 22 0 0 1 66 0 a23 15 0 0 1 46 0 V366 Z"
          fill="#4A1B1F"
        />
        <Bands
          colors={['#A9402B', '#84352A', '#672C29', '#4E2527', '#3B1F25', '#2C1A22']}
          from={360}
          to={490}
        />
      </Layer>
      <Layer name="drift-fast">
        <g fill="#FFD58A" opacity="0.6">
          <rect x="145" y="364" width="110" height="4" rx="2" />
          <rect x="160" y="378" width="80" height="4" rx="2" />
          <rect x="136" y="404" width="128" height="4" rx="2" />
          <rect x="166" y="420" width="68" height="4" rx="2" />
          <rect x="150" y="438" width="100" height="4" rx="2" />
          <rect x="176" y="452" width="48" height="4" rx="2" />
        </g>
      </Layer>
      <Layer>
        <g fill="#22090E">
          <path d="M146 396 C 170 384 232 384 256 396 C 232 404 170 404 146 396 Z" />
          <circle cx="240" cy="382" r="11" />
          <circle cx="252" cy="386" r="8" />
          <circle cx="160" cy="388" r="7" />
          <rect x="172" y="352" width="56" height="38" />
          <path d="M162 356 Q200 344 238 356 L232 348 Q200 338 168 348 Z" />
          <rect x="180" y="322" width="40" height="26" />
          <path d="M172 326 Q200 316 228 326 L223 318 Q200 310 177 318 Z" />
          <rect x="188" y="298" width="24" height="20" />
          <path d="M180 302 Q200 294 220 302 L215 294 Q200 288 185 294 Z" />
          <path d="M197 290 h6 l-3 -14 z" />
        </g>
        <g fill="#FFB454">
          <path d="M192 390 v-18 a8 8 0 0 1 16 0 v18 z" />
          <path d="M194 346 v-13 a6 6 0 0 1 12 0 v13 z" />
          <path d="M196 316 v-9 a4 4 0 0 1 8 0 v9 z" />
        </g>
      </Layer>
      <Merge />
      <Lanterns />
    </>
  );
}

const SCENES: Record<SceneName, () => ComponentChildren> = {
  departure: () => <Skies sunX={286} plane />,
  home: () => <Skies sunX={200} plane={false} />,
  'da-nang': () => <DaNang />,
  sapa: () => <Sapa />,
  hanoi: () => <Hanoi />,
};

export function Scene({ name, live = false }: { name: SceneName; live?: boolean }) {
  const element = useRef<HTMLDivElement>(null);

  // Stops the animation while the picture is scrolled out of sight, to save battery.
  useEffect(() => {
    const scene = element.current;
    if (!live || !scene || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      scene.toggleAttribute('data-paused', !entry?.isIntersecting);
    });
    observer.observe(scene);
    return () => observer.disconnect();
  }, [live]);

  return (
    <div
      ref={element}
      class={live ? 'scene scene--live' : 'scene'}
      style={{ background: SCENE_SKY[name] }}
    >
      {SCENES[name]()}
    </div>
  );
}
