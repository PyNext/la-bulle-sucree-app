import {Checkout,FoodInfo,fetchCatalog,formatKeys,extraKeys,euros,itemKey,unit} from "./checkout";
import type {Catalog,Item} from "./checkout";
import {printPath,tagPath} from "./cupMark";

// ============================================================================
// La Bulle sucrée — prototype d'app mobile. Phone-first, ~390px.
// IMG (data URIs), FONT_CSS et CSS_TEXT sont générés plus haut par build.py.
// Les couleurs critiques sont posées en style direct (pas de variables CSS inline).
// ============================================================================

type Card = { bg: string; tags: string[]; bits: string[]; desc: string };
type Slide = {
  id: string;
  name: string;
  label: string;
  title: string;
  wm: string;
  desc: string;
  bg: string;
  ink: string;
  accent: string;
  onAccent: string;
  wmColor: string;
  cup: { img: string; w: number; h: number };
  ing: string[];
  ingScale: number;
  card: Card;
};

function CupPhoto({id,asset,alt,className}:{id:string,asset:string,alt:string,className:string}){
 const vanilla=id==='vanille',w=448,h=vanilla?595:570;
 if(id==='oreo')return <img className={className} src={IMG[asset]} alt={alt} draggable={false}/>;
 const y=vanilla?353:339;
 return <svg className={className} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={alt} style={{pointerEvents:'none'}}>
   <image href={IMG[asset]} width={w} height={h}/>
   <svg x="63" y={y} width="322" height="77" viewBox="0 0 335 80"><path d={printPath} fill="#29170e" opacity=".96"/></svg>
   <svg x="95" y={y+75} width="258" height="33" viewBox="0 0 263 34"><path d={tagPath} fill="#2c1a0f" opacity=".95"/></svg>
 </svg>;
}
function cyc(keys: string[]): string[] {
  const o: string[] = [];
  for (let i = 0; i < 10; i++) o.push(keys[i % keys.length]);
  return o;
}

const SLIDES: Slide[] = [
  {
    id: "oreo", name: "Oreo", label: "OREO · COOKIES & CRÈME", title: "Oreo Crémeux", wm: "OREO",
    desc: "Glace vanille onctueuse, éclats de biscuits Oreo et cœur de crème.",
    bg: "#16171a", ink: "#f3e9dd", accent: "#f1e6da", onAccent: "#1b1b1e", wmColor: "rgba(255,255,255,0.075)",
    cup: { img: "cup-oreo", w: 178, h: 224 },
    ing: ["oreo-whole-1", "oreo-whole-2", "oreo-split-10", "oreo-split-6", "oreo-whole-3", "oreo-whole-4", "oreo-whole-5", "oreo-split-7", "oreo-whole-2", "oreo-whole-3"],
    ingScale: 1.18,
    card: { bg: "#d9d3f2", tags: ["Biscuités", "Gourmands"], bits: ["oreo-whole-3", "oreo-split-7"], desc: "Vanille onctueuse, éclats d'Oreo et cœur de crème." },
  },
  {
    id: "vanille", name: "Vanille", label: "VANILLE · BOURBON", title: "Vanille", wm: "VANILLE",
    desc: "Une glace vanille Bourbon douce et onctueuse, parsemée de petites graines.",
    bg: "#f2e0ae", ink: "#3a2814", accent: "#b8691e", onAccent: "#fff6e6", wmColor: "rgba(58,40,20,0.09)",
    cup: { img: "cup-vanille", w: 177, h: 224 },
    ing: ["vanille-4", "vanille-5", "vanille-6", "vanille-1", "vanille-8", "vanille-2", "vanille-4", "vanille-6", "vanille-5", "vanille-8"],
    ingScale: 0.95,
    card: { bg: "#fff0bf", tags: ["Gourmands"], bits: ["vanille-4", "vanille-6"], desc: "Vanille Bourbon douce et onctueuse, aux petites graines." },
  },
  {
    id: "chocolat", name: "Chocolat", label: "CHOCOLAT · CACAO NOIR", title: "Chocolat", wm: "CHOCOLAT",
    desc: "Une glace au chocolat noir intense, riche et fondante.",
    bg: "#4b2417", ink: "#f6e6d2", accent: "#f2c48d", onAccent: "#3a1a10", wmColor: "rgba(255,255,255,0.08)",
    cup: { img: "cup-chocolat", w: 177, h: 224 },
    ing: ["chocolat-1", "chocolat-3", "chocolat-9", "chocolat-4", "chocolat-5", "chocolat-13", "chocolat-1", "chocolat-3", "chocolat-9", "chocolat-4"],
    ingScale: 0.95,
    card: { bg: "#ecc4b2", tags: ["Chocolat"], bits: ["chocolat-1", "chocolat-9"], desc: "Chocolat noir intense, riche et fondant." },
  },
  {
    id: "snickers", name: "Snickers", label: "SNICKERS · CARAMEL & CACAHUÈTES", title: "Snickers", wm: "SNICKERS",
    desc: "Glace caramel, cacahuètes grillées et éclats de chocolat au lait.",
    bg: "#8a4a1f", ink: "#fbebd3", accent: "#ffd27a", onAccent: "#3a1c08", wmColor: "rgba(255,255,255,0.09)",
    cup: { img: "cup-snickers", w: 177, h: 224 },
    ing: cyc(["snickers-1", "snickers-3", "snickers-9", "snickers-12", "snickers-5", "snickers-7"]),
    ingScale: 1.0,
    card: { bg: "#f7cf9d", tags: ["Noix", "Chocolat", "Gourmands"], bits: ["snickers-1", "snickers-12"], desc: "Caramel, cacahuètes grillées et éclats de chocolat." },
  },
  {
    id: "caramel", name: "Caramel beurre salé", label: "CARAMEL · BEURRE SALÉ", title: "Caramel", wm: "CARAMEL",
    desc: "Glace au caramel beurre salé, avec une pointe de fleur de sel.",
    bg: "#e9a23b", ink: "#3a2008", accent: "#3a2008", onAccent: "#ffe9b8", wmColor: "rgba(58,32,8,0.10)",
    cup: { img: "cup-caramel", w: 177, h: 224 },
    ing: cyc(["caramel-4", "caramel-5", "caramel-9", "caramel-13", "caramel-6", "caramel-11"]),
    ingScale: 1.0,
    card: { bg: "#fdd9ae", tags: ["Gourmands"], bits: ["caramel-4", "caramel-13"], desc: "Caramel beurre salé, avec une pointe de fleur de sel." },
  },
  {
    id: "cookie", name: "Pâte à cookie", label: "COOKIE DOUGH · PÉPITES", title: "Pâte à cookie", wm: "COOKIE",
    desc: "Glace vanille et vrais morceaux de pâte à cookie aux pépites de chocolat.",
    bg: "#d9b98a", ink: "#35230f", accent: "#5a3a1a", onAccent: "#fff1db", wmColor: "rgba(53,35,15,0.10)",
    cup: { img: "cup-cookie", w: 177, h: 224 },
    ing: cyc(["cookie-1", "cookie-4", "cookie-7", "cookie-3", "cookie-9", "cookie-6"]),
    ingScale: 1.0,
    card: { bg: "#cfe6d3", tags: ["Biscuités", "Gourmands"], bits: ["cookie-1", "cookie-7"], desc: "Vanille et vrais morceaux de pâte à cookie aux pépites." },
  },
  {
    id: "speculoos", name: "Speculoos", label: "SPECULOOS · BISCUIT ÉPICÉ", title: "Speculoos", wm: "SPECULOOS",
    desc: "Glace à la crème de speculoos, épices douces et éclats de biscuit.",
    bg: "#a85a2a", ink: "#fff0dd", accent: "#ffe0b0", onAccent: "#4a2410", wmColor: "rgba(255,255,255,0.09)",
    cup: { img: "cup-speculoos", w: 177, h: 224 },
    ing: cyc(["speculoos-1", "speculoos-3", "speculoos-6", "speculoos-11", "speculoos-15", "speculoos-5"]),
    ingScale: 1.0,
    card: { bg: "#f4c8b2", tags: ["Biscuités", "Gourmands"], bits: ["speculoos-1", "speculoos-15"], desc: "Crème de speculoos, épices douces et éclats de biscuit." },
  },
  {
    id: "popcorn", name: "Popcorn", label: "POPCORN · CARAMEL SALÉ", title: "Popcorn", wm: "POPCORN",
    desc: "Glace au pop-corn caramélisé, sucrée-salée et croquante.",
    bg: "#f6d35b", ink: "#4a3000", accent: "#b4501e", onAccent: "#fff4d6", wmColor: "rgba(74,48,0,0.10)",
    cup: { img: "cup-popcorn", w: 177, h: 224 },
    ing: cyc(["popcorn-1", "popcorn-3", "popcorn-4", "popcorn-6", "popcorn-16", "popcorn-9"]),
    ingScale: 1.0,
    card: { bg: "#fff3a8", tags: ["Gourmands"], bits: ["popcorn-1", "popcorn-3"], desc: "Glace au pop-corn caramélisé, sucrée-salée et croquante." },
  },
  {
    id: "noisette", name: "Noisette", label: "NOISETTE · PRALINÉ", title: "Noisette", wm: "NOISETTE",
    desc: "Glace aux noisettes torréfiées, onctueuse, avec des copeaux de chocolat.",
    bg: "#6b4a34", ink: "#f7e8d6", accent: "#e9c9a0", onAccent: "#3a2414", wmColor: "rgba(255,255,255,0.08)",
    cup: { img: "cup-noisette", w: 177, h: 224 },
    ing: cyc(["noisette-2", "noisette-5", "noisette-7", "noisette-9", "noisette-13", "noisette-12"]),
    ingScale: 1.0,
    card: { bg: "#e6d6c2", tags: ["Noix", "Chocolat"], bits: ["noisette-2", "noisette-12"], desc: "Noisettes torréfiées, crème onctueuse, copeaux de chocolat." },
  },
];

// Positions (px sur une maquette de 390 de large, centre de l'élément) — stage 390 x 300
type Pos = { x: number; y: number; w: number; rot: number; front: boolean; dur: number; delay: number };
const POS: Pos[] = [
  { x: 134, y: 40, w: 50, rot: -12, front: false, dur: 4.2, delay: -0.4 },
  { x: 254, y: 30, w: 47, rot: 18, front: false, dur: 3.6, delay: -1.7 },
  { x: 84, y: 84, w: 40, rot: -20, front: false, dur: 4.8, delay: -2.6 },
  { x: 286, y: 84, w: 41, rot: 35, front: false, dur: 3.9, delay: -0.9 },
  { x: 80, y: 138, w: 38, rot: -35, front: false, dur: 4.4, delay: -3.1 },
  { x: 312, y: 130, w: 47, rot: 8, front: true, dur: 3.4, delay: -2.0 },
  { x: 88, y: 192, w: 49, rot: -5, front: true, dur: 4.6, delay: -1.2 },
  { x: 300, y: 184, w: 41, rot: 25, front: true, dur: 3.8, delay: -3.5 },
  { x: 96, y: 256, w: 45, rot: 15, front: true, dur: 4.1, delay: -0.2 },
  { x: 298, y: 246, w: 47, rot: -10, front: true, dur: 5.0, delay: -2.3 },
];

const OPT_FORMAT = ["Petit pot", "Moyen", "Grand"];
const OPT_PARFUMS = ["1", "2", "3"];
const OPT_SUPP = ["Chantilly", "Coulis", "Éclats"];
const FILTERS = ["Tous", "Biscuités", "Noix", "Gourmands", "Chocolat"];

type Ingr = { n: string; sub: string; bg: string; ink: string; img: string };
const INGR: Ingr[] = [
  { n: "Oreo", sub: "Biscuits noirs croquants, émiettés dans la glace", bg: "#cfc4f4", ink: "#1f1733", img: "ing-oreo" },
  { n: "Vanille Bourbon", sub: "De vraies gousses, pour une vanille douce", bg: "#f7d36b", ink: "#3a2a05", img: "ing-vanille" },
  { n: "Chocolat", sub: "Du cacao noir, intense et fondant", bg: "#7a3f2a", ink: "#fbeadb", img: "ing-chocolat" },
  { n: "Caramel beurre salé", sub: "Fondant, avec une pointe de sel", bg: "#f2a03d", ink: "#3a2008", img: "ing-caramel" },
  { n: "Noisette", sub: "Torréfiées, pour un goût praliné", bg: "#c9a273", ink: "#2e1c0c", img: "ing-noisette" },
  { n: "Speculoos", sub: "Biscuits épicés et dorés, réduits en crème", bg: "#e4572e", ink: "#fff1e2", img: "ing-speculoos" },
];

const CSS = FONT_CSS + CSS_TEXT;
const DRIP = [
  { x: 36, w: 34, len: 56, k: 1.0, ph: 0.0 }, { x: 112, w: 26, len: 34, k: 1.25, ph: 1.3 }, { x: 188, w: 40, len: 60, k: 0.9, ph: 2.4 }, { x: 262, w: 28, len: 40, k: 1.2, ph: 3.6 }, { x: 340, w: 34, len: 52, k: 1.05, ph: 4.8 },
];
// D1 : longueur de référence des coulures de crème (couleur crème = section du dessous)
// s : étirement 0..1 ; t : temps en secondes (léger tremblement) ; dark : la coulure sombre (glace fondue) qui grandit avec le scroll
function dripPath(s: number, t: number, dark: boolean): string {
  const base = 12;
  const wob = Math.min(1, s * 2.2);
  let d = dark ? "M0,0 L0," + base : "M0,90 L0," + base;
  for (const q of DRIP) {
    let len = q.len;
    let w = q.w;
    if (dark) {
      len = q.len * 0.42 + s * 74 * q.k + wob * 4.5 * Math.sin(t * 4.6 + q.ph);
      len = Math.max(4, len);
      w = q.w * (1 - 0.2 * s); // la goutte s'affine en s'étirant
    }
    const l = q.x - w / 2;
    const r = q.x + w / 2;
    d += " L" + (l - 16).toFixed(1) + "," + base;
    d += " C" + (l + 2).toFixed(1) + "," + base + " " + l.toFixed(1) + "," + (base + 10) + " " + l.toFixed(1) + "," + (base + len * 0.55).toFixed(1);
    d += " C" + l.toFixed(1) + "," + (base + len + 4).toFixed(1) + " " + r.toFixed(1) + "," + (base + len + 4).toFixed(1) + " " + r.toFixed(1) + "," + (base + len * 0.55).toFixed(1);
    d += " C" + r.toFixed(1) + "," + (base + 10) + " " + (r - 2).toFixed(1) + "," + base + " " + (r + 16).toFixed(1) + "," + base;
  }
  d += " L390," + base + (dark ? " L390,0 Z" : " L390,90 Z");
  return d;
}
const DRIP_D = dripPath(0, 0, false);
const DRIP_DARK_D = dripPath(0, 0, true);

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function hexA(h: string, a: number): string {
  const n = parseInt(h.slice(1), 16);
  return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
}
function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}
const LEV = ["levA", "levB", "levC", "levD"];

export default function App() {
  const [idx, setIdx] = useState(1 - 1);
  const [view, setView] = useState(0);
  const [themeIdx, setThemeIdx] = useState(0);
  const [base, setBase] = useState(0);
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const [dir, setDir] = useState(1);
  const [blur, setBlur] = useState(false);
  const [menu, setMenu] = useState(false);
  const [menuTop, setMenuTop] = useState(0);
  const [fmt, setFmt] = useState(0);
  const [parf, setParf] = useState(0);
  const [supp, setSupp] = useState<number[]>([]);
  const [selectedMix,setSelectedMix] = useState<string[]>([]);
  const [catalog,setCatalog] = useState<Catalog|null>(null);
  const [cartOpen,setCartOpen] = useState(false);
  const [shopMessage,setShopMessage] = useState('');
  const [items,setItems] = useState<Item[]>(()=>{
    try{const rows=JSON.parse(localStorage.getItem('bulle-pots-v1')??'[]');return Array.isArray(rows)?rows.filter(r=>r&&formatKeys.includes(r.size)&&Array.isArray(r.flavors)&&r.flavors.length>0&&r.flavors.every((id:unknown)=>typeof id==='string')&&Array.isArray(r.extras)&&r.extras.every((id:unknown)=>typeof id==='string')&&Number.isInteger(r.qty)&&r.qty>0&&r.qty<=12).slice(0,20):[];}catch{return [];}
  });
  const cart=items.reduce((n,x)=>n+x.qty,0);
  const refresh=async()=>{try{const c=await fetchCatalog();setCatalog(c);return c;}catch{return null;}};
  useEffect(()=>{void refresh();},[]);
  useEffect(()=>{try{localStorage.setItem('bulle-pots-v1',JSON.stringify(items));}catch{}},[items]);
  const [added, setAdded] = useState(false);
  const [filter, setFilter] = useState("Tous");
  const [shown, setShown] = useState<string[]>([]);
  const [hdr, setHdr] = useState<"hero" | "light" | "dark">("hero");
  const [stuck, setStuck] = useState(false);
  const stuckRef = useRef(false);
  const [auto, setAuto] = useState(false);
  const [cardAdded, setCardAdded] = useState("");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const waveRef = useRef<HTMLDivElement | null>(null);
  const foamRef = useRef<SVGPathElement | null>(null);
  const mainRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const dripDarkRef = useRef<SVGPathElement | null>(null);
  const dripBgRef = useRef("");
  const dripSRef = useRef(0);
  const dripQRef = useRef(-1);
  const dripTRef = useRef(0);
  const dripFracRef = useRef(0);
  const embeddedRef = useRef(false);
  const embScrollRef = useRef(0);
  const morphRef = useRef(0);
  const morphSRef = useRef(0);
  const cptRef = useRef<HTMLDivElement | null>(null);
  const darkRef = useRef<HTMLDivElement | null>(null);
  const bigRef = useRef<HTMLDivElement | null>(null);
  const mARef = useRef<HTMLSpanElement | null>(null);
  const mBRef = useRef<HTMLSpanElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const rscRef = useRef<HTMLDivElement | null>(null);
  const carRef = useRef<HTMLDivElement | null>(null);
  const idxRef = useRef(0);
  const busy = useRef(false);
  const autoRef = useRef(false);
  const hdrRef = useRef<"hero" | "light" | "dark">("hero");
  const target = useRef({ px: 0, py: 0, tx: 0, ty: 0 });
  const timers = useRef<number[]>([]);

  const S = SLIDES[view];
  const T = SLIDES[themeIdx];
  const B = SLIDES[base];
  const ink = T.ink;
  const acc = T.accent;
  const onAcc = T.onAccent;

  const startWave = useCallback((n: number, onDone: () => void) => {
    const hero = heroRef.current;
    const wave = waveRef.current;
    const svg = svgRef.current;
    const main = mainRef.current;
    const foam = foamRef.current;
    if (!hero || !wave || !svg || !main || !foam) { onDone(); return; }
    const W = hero.offsetWidth;
    const H = hero.offsetHeight;
    const A = Math.max(46, W * 0.17);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    main.setAttribute("fill", SLIDES[n].bg);
    foam.setAttribute("fill", SLIDES[n].accent);
    foam.setAttribute("fill-opacity", "0.35");
    wave.style.display = "block";
    const t0 = performance.now();
    const DUR = 950;
    const wy = (x: number, ph: number) =>
      A * 0.5 * Math.sin((x / W) * Math.PI * 3 + ph) + A * 0.26 * Math.sin((x / W) * Math.PI * 6.4 - ph * 1.7) + A * 0.12 * Math.sin((x / W) * Math.PI * 11 + ph * 2.6);
    const build = (yb: number, ph: number, extra: number) => {
      let d = "M0,0 L" + W + ",0 L" + W + "," + (yb + extra + wy(W, ph)).toFixed(1);
      for (let x = W; x >= 0; x -= 10) d += " L" + x + "," + (yb + extra + wy(x, ph)).toFixed(1);
      return d + " Z";
    };
    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / DUR);
      const e = easeInOut(p);
      const yb = -A * 1.6 + e * (H + A * 3.2);
      const ph = (now - t0) / 140;
      main.setAttribute("d", build(yb, ph, 0));
      foam.setAttribute("d", build(yb, ph + 1.3, 20 + 14 * Math.sin(p * Math.PI)));
      if (p < 1) requestAnimationFrame(frame);
      else {
        main.setAttribute("d", "M0,0 L" + W + ",0 L" + W + "," + H + " L0," + H + " Z");
        onDone();
        window.setTimeout(() => { wave.style.display = "none"; }, 60);
      }
    };
    requestAnimationFrame(frame);
  }, []);

  const go = useCallback((n: number, d: number) => {
    const next = ((n % SLIDES.length) + SLIDES.length) % SLIDES.length;
    if (busy.current || next === idxRef.current) return;
    busy.current = true;
    idxRef.current = next;
    setIdx(next);
    setDir(d);
    setBlur(true);
    setPhase("out");
    startWave(next, () => {
      // couleur de fond posée en direct sur le hero, avant de retirer la vague
      if (heroRef.current) heroRef.current.style.backgroundColor = SLIDES[next].bg;
      setBase(next);
    });
    timers.current.push(window.setTimeout(() => { setView(next); setThemeIdx(next); setPhase("in"); }, 280));
    timers.current.push(window.setTimeout(() => { setBlur(false); }, 900));
    timers.current.push(window.setTimeout(() => { setPhase("idle"); busy.current = false; }, 1050));
  }, [startWave]);

  const goRef = useRef(go);
  goRef.current = go;

  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);

  // Centre le rond actif dans la rangée
  useEffect(() => {
    const sc = rscRef.current;
    if (!sc) return;
    const el = sc.children[idx] as HTMLElement | undefined;
    if (!el) return;
    const left = el.offsetLeft - (sc.clientWidth - el.offsetWidth) / 2;
    try { sc.scrollTo({ left, behavior: "smooth" }); } catch (_e) { sc.scrollLeft = left; }
  }, [idx]);

  // Mode « cadre haut » (Page) : le cadre ne défile pas, c'est l'app autour qui défile.
  // Des sondes IntersectionObserver (seuils fins) donnent la position visible, même dans un cadre d'une autre origine.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    let emb = false;
    try { emb = window.self !== window.top && window.innerHeight >= root.offsetHeight - 60; } catch (_e) { emb = true; }
    embeddedRef.current = emb;
    if (!emb) return;
    const probes: HTMLElement[] = [];
    const ios: IntersectionObserver[] = [];
    const th = Array.from({ length: 201 }, (_, i) => i / 200);
    const mkProbe = (top: number) => {
      const d = document.createElement("div");
      d.setAttribute("aria-hidden", "true");
      d.style.cssText = "position:absolute;left:0;width:1px;height:2600px;pointer-events:none;opacity:0;top:" + top + "px";
      root.appendChild(d);
      probes.push(d);
      return d;
    };
    // hauteur visible d'une sonde -> distance parcourue depuis que son haut est entré par le bas de l'écran
    const visible = (e: IntersectionObserverEntry) => {
      if (!e.isIntersecting) return 0; // pas encore atteint, ou entièrement dépassé (sonde très longue)
      const h = e.intersectionRect.height;
      const clippedTop = e.intersectionRect.top > e.boundingClientRect.top + 1; // haut de la sonde passé au-dessus de l'écran
      return clippedTop ? 1e6 : h;
    };
    root.style.position = "relative";
    const strip = stripRef.current;
    const big = bigRef.current;
    if (strip) {
      const pr = mkProbe(strip.getBoundingClientRect().top - root.getBoundingClientRect().top);
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => {
          const v = visible(e);
          dripFracRef.current = v >= 1e6 ? 1 : clamp(v / 560, 0, 1);
          embScrollRef.current = v >= 1e6 ? 600 : v;
        });
      }, { threshold: th });
      io.observe(pr); ios.push(io);
    }
    if (big) {
      const pr = mkProbe(big.getBoundingClientRect().top - root.getBoundingClientRect().top);
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => {
          const v = visible(e);
          morphRef.current = v >= 1e6 ? 1 : clamp((v - 230) / 350, 0, 1);
        });
      }, { threshold: th });
      io.observe(pr); ios.push(io);
    }
    return () => { ios.forEach((o) => o.disconnect()); probes.forEach((d) => d.remove()); };
  }, []);

  // Apparition au scroll (IntersectionObserver)
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      const ids: string[] = [];
      entries.forEach((e) => { if (e.isIntersecting) { const id = (e.target as HTMLElement).getAttribute("data-rid"); if (id) ids.push(id); io.unobserve(e.target); } });
      if (ids.length) setShown((s) => { const n = s.slice(); ids.forEach((i) => { if (n.indexOf(i) < 0) n.push(i); }); return n; });
    }, { threshold: 0.12 });
    root.querySelectorAll("[data-rid]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [filter]);

  // Parallaxe de la carte ingrédient (liée au glissé horizontal)
  useEffect(() => {
    const car = carRef.current;
    const root = rootRef.current;
    if (!car || !root) return;
    const upd = () => {
      const u = root.offsetWidth / 390;
      const cr = car.getBoundingClientRect();
      const cx = cr.left + cr.width / 2;
      car.querySelectorAll<HTMLElement>(".bs-ic").forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = clamp(((r.left + r.width / 2) - cx) / (cr.width * 0.7), -1.2, 1.2);
        const im = c.querySelector<HTMLElement>(".im");
        const nm = c.querySelector<HTMLElement>(".num");
        if (im) im.style.transform = "translate3d(" + (d * -34 * u).toFixed(1) + "px," + (Math.abs(d) * 10 * u).toFixed(1) + "px,0) rotate(" + (d * -14).toFixed(1) + "deg)";
        if (nm) nm.style.transform = "translate3d(" + (d * 24 * u).toFixed(1) + "px,0,0)";
      });
    };
    upd();
    car.addEventListener("scroll", upd, { passive: true });
    return () => car.removeEventListener("scroll", upd);
  }, []);

  // Swipe (hero) + parallaxe + effets liés au scroll + inclinaison
  useEffect(() => {
    const root = rootRef.current;
    const hero = heroRef.current;
    if (!root || !hero) return;
    let sx = 0, sy = 0, down = false, moved = false, st = 0;
    const cur = { px: 0, py: 0, sy: 0 };
    let raf = 0;
    const onDown = (e: globalThis.PointerEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest(".bs-rscroll, button, select, summary, label, input")) return;
      down = true; moved = false; sx = e.clientX; sy = e.clientY; st = performance.now();
    };
    const onMove = (e: globalThis.PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) moved = true;
      if (moved) target.current.px = clamp(dx / 90, -1, 1);
    };
    const onUp = (e: globalThis.PointerEvent) => {
      if (!down) return;
      down = false;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      target.current.px = 0;
      const fast = performance.now() - st < 350 && Math.abs(dx) > 28;
      if (moved && Math.abs(dx) > Math.abs(dy) * 1.2 && (Math.abs(dx) > 55 || fast)) {
        goRef.current(idxRef.current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      }
    };
    const onCancel = () => { down = false; target.current.px = 0; };
    hero.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);

    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      target.current.tx = clamp(e.gamma / 25, -1, 1);
      target.current.ty = clamp((e.beta - 50) / 25, -1, 1);
    };
    let tiltOn = false;
    const enableTilt = () => {
      if (tiltOn) return;
      tiltOn = true;
      try {
        const DOE = (window as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent;
        if (DOE && typeof DOE.requestPermission === "function") {
          DOE.requestPermission().then((r: string) => { if (r === "granted") window.addEventListener("deviceorientation", onTilt); }).catch(() => {});
        } else {
          window.addEventListener("deviceorientation", onTilt);
        }
      } catch (_err) { /* inclinaison indisponible */ }
    };
    hero.addEventListener("pointerup", enableTilt, { once: true });

    const loop = () => {
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight;
      const emb = embeddedRef.current; // dans un cadre aussi haut que la page (Page) : la position vient des sondes IO
      const scrolledRaw = emb ? embScrollRef.current : -r.top;
      const scrolled = clamp(scrolledRaw, -60, 400);
      const t = target.current;
      cur.px += (t.px - cur.px) * 0.12;
      cur.py += (t.py - cur.py) * 0.12;
      cur.sy += (scrolled - cur.sy) * 0.18;
      const ox = cur.px + t.tx * 0.9;
      const oy = t.ty * 0.9;
      const els = hero.querySelectorAll<HTMLElement>("[data-k]");
      els.forEach((el) => {
        const k = (el.getAttribute("data-k") || "0,0,0").split(",");
        const kx = parseFloat(k[0]), ky = parseFloat(k[1]), ks = parseFloat(k[2]);
        el.style.transform = "translate3d(" + (ox * kx).toFixed(2) + "px," + (oy * ky + cur.sy * ks).toFixed(2) + "px,0)";
      });
      {
        // en-tête collant : seulement possible si la page défile elle-même ; couleurs selon la section sous lui
        if (!emb) {
          const c = cptRef.current, d = darkRef.current;
          let mode: "hero" | "light" | "dark" = "hero";
          if (d && d.getBoundingClientRect().top <= 30) mode = "dark";
          else if (c && c.getBoundingClientRect().top <= 40) mode = "light";
          if (mode !== hdrRef.current) { hdrRef.current = mode; setHdr(mode); }
          const st2 = scrolledRaw > 30;
          if (st2 !== stuckRef.current) { stuckRef.current = st2; setStuck(st2); }
        }
        // coulure sombre : s'allonge dès qu'on commence à descendre, se rétracte en remontant
        const dd = dripDarkRef.current;
        if (dd) {
          let tg: number;
          if (emb) tg = dripFracRef.current;
          else {
            const sp0 = stripRef.current;
            const anchorTop = sp0 ? sp0.getBoundingClientRect().top : 0;
            tg = clamp((vh - anchorTop) / (vh * 0.8), 0, 1);
          }
          const now = performance.now();
          const dt = Math.min(64, now - dripTRef.current);
          dripTRef.current = now;
          dripSRef.current += (tg - dripSRef.current) * (1 - Math.pow(1 - 0.11, dt / 16.7));
          if (Math.abs(tg - dripSRef.current) < 0.0015) dripSRef.current = tg;
          const bg = hero.style.backgroundColor || "#16171a";
          const q = Math.round(dripSRef.current * 400) / 400;
          if (q !== dripQRef.current || bg !== dripBgRef.current || dripSRef.current > 0.02) {
            dripQRef.current = q; dripBgRef.current = bg;
            dd.setAttribute("d", dripPath(dripSRef.current, now / 1000, true));
            dd.setAttribute("fill", bg);
          }
        }
        // titre « Au comptoir » : léger parallaxe (défilement interne seulement)
        if (!emb) {
          const tt = titleRef.current;
          if (tt) { const tr = tt.getBoundingClientRect().top; tt.style.transform = "translate3d(0," + clamp((tr - vh * 0.5) * 0.08, -16, 30).toFixed(1) + "px,0)"; }
        }
        // « BON » -> « GÉNÉREUX », lié au scroll
        const bg = bigRef.current, A = mARef.current, Bm = mBRef.current;
        if (bg && A && Bm) {
          let p: number;
          if (emb) p = morphRef.current;
          else { const br = bg.getBoundingClientRect(); p = clamp((vh * 0.78 - br.top) / (vh * 0.42), 0, 1); }
          morphSRef.current += (p - morphSRef.current) * 0.16;
          if (Math.abs(p - morphSRef.current) < 0.002) morphSRef.current = p;
          const pm = morphSRef.current;
          const a = clamp(1 - pm / 0.5, 0, 1);
          const bb = clamp((pm - 0.28) / 0.5, 0, 1);
          A.style.opacity = a.toFixed(3);
          A.style.transform = "scale(" + (1 - (1 - a) * 0.25).toFixed(3) + ")";
          A.style.filter = "blur(" + ((1 - a) * 6).toFixed(1) + "px)";
          const eb = easeInOut(bb);
          Bm.style.opacity = eb.toFixed(3);
          Bm.style.transform = "scale(" + (0.7 + eb * 0.3).toFixed(3) + ") rotate(" + ((1 - eb) * -4).toFixed(1) + "deg)";
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  const size=formatKeys[fmt], allowed=catalog?.sizes[size]?.maxFlavors??1;
  const count=Math.min(parf+1,allowed);
  const mixOptions=SLIDES.filter(x=>x.id!==S.id&&!!catalog?.flavors[x.id]);
  const mix=Array.from({length:Math.max(0,count-1)},(_,i)=>selectedMix[i]??'');
  const current:Item={size,flavors:[S.id,...mix],extras:supp.map(i=>extraKeys[i]).filter(id=>!!catalog?.extras[id]),qty:1};
  const canAdd=!!catalog?.enabled&&!!catalog.flavors[S.id]&&mix.every(id=>id&&mixOptions.some(x=>x.id===id))&&new Set(current.flavors).size===current.flavors.length;
  const toggleSupp=(i:number)=>{if(!catalog?.extras[extraKeys[i]])return;setSupp(s=>s.includes(i)?s.filter(x=>x!==i):[...s,i]);};
  const insert=(entry:Item)=>{
    const key=itemKey(entry),known=items.find(l=>itemKey(l)===key);
    if(cart>=30||(!known&&items.length>=20)||known?.qty===12){setShopMessage('Limite du panier atteinte.');return false;}
    setItems(rows=>known?rows.map(l=>itemKey(l)===key?{...l,qty:l.qty+1}:l):[...rows,entry]);setShopMessage('Pot ajouté au panier.');return true;
  };
  const addToCart=()=>{if(canAdd&&insert(current)){setAdded(true);window.setTimeout(()=>setAdded(false),1600);}};
  const addCard=(id:string)=>{if(catalog?.enabled&&catalog.flavors[id]&&insert({size:'petit',flavors:[id],extras:[],qty:1})){setCardAdded(id);window.setTimeout(()=>setCardAdded(''),1400);}};
  const openMenu = () => {
    const r = rootRef.current;
    setMenuTop(r ? Math.max(0, -r.getBoundingClientRect().top) : 0);
    setMenu(true);
  };
  const rv = (id: string, delay: number, extra: string): { className: string; style: CSSProperties; "data-rid": string } => ({
    className: "bs-rv" + (shown.indexOf(id) >= 0 ? " on" : "") + (extra ? " " + extra : ""),
    style: { transitionDelay: delay + "ms" },
    "data-rid": id,
  });

  const swCls = "bs-sw" + (phase === "out" ? " out" : phase === "in" ? " in" : "") + " d" + dir;
  const wmSize = Math.min(130, 345 / (S.wm.length * 0.71));
  const cup = S.cup;
  const H = hdr === "hero"
    ? { ink: ink, cta: acc, ctaInk: onAcc, bg: stuck ? hexA(B.bg, 0.9) : "rgba(0,0,0,0)", blur: stuck ? "blur(10px)" : "none" }
    : hdr === "light"
      ? { ink: "#1c1612", cta: "#1c1612", ctaInk: "#f6ecd9", bg: "rgba(243,227,195,0.9)", blur: "blur(10px)" }
      : { ink: "#f6ecd9", cta: "#f6ecd9", ctaInk: "#17181a", bg: "rgba(22,23,26,0.88)", blur: "blur(10px)" };
  const filtered = SLIDES.filter((s) => filter === "Tous" || s.card.tags.indexOf(filter) >= 0);
  const count2 = String(idx + 1).padStart(2, "0") + " / " + String(SLIDES.length).padStart(2, "0");

  const pills = (opts: string[], isOn: (i: number) => boolean, onPick: (i: number) => void) => (
    <div className="bs-row">
      {opts.map((o, i) => (
        <button
          key={o}
          className="bs-pill"
          style={isOn(i) ? { backgroundColor: acc, borderColor: acc, color: onAcc, fontWeight: 700 } : { backgroundColor: "rgba(0,0,0,0)", borderColor: ink, color: ink }}
          onClick={() => onPick(i)}
        >{o}</button>
      ))}
    </div>
  );

  const ingNode = (p: Pos, i: number, k: string) => (
    <div key={k + i} data-k={p.front ? (-10 - (i % 3) * 3) + ",-8," + (-0.08 - (i % 3) * 0.05).toFixed(2) : (7 + (i % 3) * 2) + ",5," + (0.1 + (i % 3) * 0.04).toFixed(2)} className="bs-par" style={{ left: 0, top: 0, width: "100%", height: "100%" }}>
      <div className="bs-ing" style={{ left: (p.x / 390) * 100 + "%", top: (p.y / 300) * 100 + "%", width: (p.w * S.ingScale / 390) * 100 + "%", marginLeft: (-p.w * S.ingScale / 2 / 390) * 100 + "%" }}>
        <div className={swCls} style={{ animationDelay: i * 40 + "ms" }}>
          <div style={{ animation: LEV[i % 4] + " " + p.dur + "s ease-in-out " + p.delay + "s infinite alternate", willChange: "transform" }}>
            <img src={IMG[S.ing[i]]} alt="" style={{ transform: "rotate(" + p.rot + "deg)" }} draggable={false} />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bs-wrap">
      <style>{CSS}</style>
      <div className="bs" ref={rootRef}>
        <div className="bs-hdr" style={{ backgroundColor: H.bg, backdropFilter: H.blur, WebkitBackdropFilter: H.blur }}>
          <div className="bs-logo" style={{ color: H.ink, transition: "color .35s" }}>La Bulle sucrée</div>
          <div className="bs-hr">
            <button className="bs-burger" aria-label="Menu" onClick={openMenu}>
              <i style={{ backgroundColor: H.ink }} /><i style={{ backgroundColor: H.ink }} /><i style={{ backgroundColor: H.ink }} />
            </button>
            <button className="bs-cta" onClick={()=>setCartOpen(true)} aria-label={`Ouvrir mon panier (${cart})`} style={{ backgroundColor: H.cta, color: H.ctaInk }}>PANIER{cart > 0 ? <span className="bs-badge" key={cart}>{cart}</span> : null}</button>
          </div>
        </div>

        <div className="bs-hero" ref={heroRef} style={{ backgroundColor: B.bg }}>
          <div className="bs-wave" ref={waveRef}>
            <svg ref={svgRef} preserveAspectRatio="none" viewBox="0 0 390 735">
              <path ref={foamRef} d="" />
              <path ref={mainRef} d="" />
            </svg>
          </div>
          <div className="bs-vig" />
          <div className="bs-grain" style={{ display: S.id === "oreo" ? "block" : "none" }} />
          <div className="bs-in">
            <div className="bs-top">
              <div data-k="0,0,0.06" style={{ position: "relative" }}>
                <div className={swCls}>
                  <div className="bs-label tr" style={{ color: ink }}>{S.label}</div>
                </div>
              </div>
            </div>
            <div style={{ textAlign: "center", touchAction: "pan-y" }}>
              <div data-k="2,0,0.08" style={{ position: "relative", zIndex: 3 }}>
                <div className={swCls}>
                  <h1 className="bs-title tr" style={{ color: ink }}>{S.title}</h1>
                </div>
              </div>
            </div>

            <div className="bs-stage">
              <div className="bs-abs">
                <div data-k="10,6,0.32" className="bs-par" style={{ left: 0, top: 0, width: "100%" }}>
                  <div className={swCls}>
                    <div className="bs-wm tr" style={{ fontSize: "calc(var(--u)*" + wmSize + ")", color: S.wmColor }}>{S.wm}</div>
                  </div>
                </div>
              </div>
              {POS.map((p, i) => (p.front ? null : ingNode(p, i, "b")))}
              <div className="bs-abs">
                <div data-k="-4,-3,0.04" className="bs-par" style={{ left: 0, top: 0, width: "100%", height: "100%" }}>
                  <div className="bs-shadow" />
                  <div className="bs-cupbox" style={{ width: "calc(var(--u)*" + cup.w + ")", height: "calc(var(--u)*" + cup.h + ")", marginLeft: "calc(var(--u)*" + -cup.w / 2 + ")" }}>
                    <div className={swCls} style={{ width: "100%", height: "100%" }}>
                      <CupPhoto className="bs-cup" id={S.id} asset={cup.img} alt={S.title}/>
                    </div>
                  </div>
                </div>
              </div>
              {POS.map((p, i) => (p.front ? ingNode(p, i, "f") : null))}
            </div>

            <div className="bs-rounds">
              <div className="bs-rscroll" ref={rscRef}>
                {SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    className={"bs-rd" + (i === idx ? " on" : "")}
                    style={{ borderColor: i === idx ? acc : "rgba(0,0,0,0)" }}
                    aria-label={"Parfum " + s.name}
                    onClick={() => go(i, i > idx ? 1 : -1)}
                  >
                    <img src={IMG["tex-" + s.id]} alt="" draggable={false} />
                  </button>
                ))}
              </div>
              <div className="bs-rmeta">
                <div className="bs-count tr" style={{ color: ink }}>{count2}</div>
                <div className="bs-hint tr" style={{ color: ink }}>GLISSE POUR EXPLORER</div>
                <div className="bs-arr">
                  <button className="bs-ab" aria-label="Parfum précédent" style={{ borderColor: ink, color: ink }} onClick={() => go(idx - 1, -1)}>‹</button>
                  <button className="bs-ab" aria-label="Parfum suivant" style={{ borderColor: ink, color: ink }} onClick={() => go(idx + 1, 1)}>›</button>
                </div>
              </div>
            </div>

            <div data-k="0,0,0.03">
              <div className={swCls}>
                <p className="bs-desc tr" style={{ color: ink }}>{S.desc}</p>
                {catalog?.demo&&<small className="bs-temp tr" style={{color:ink}}>Aperçu boutique · tarifs de test</small>}
              </div>
            </div>

            <div className={"bs-panel" + (blur ? " blur" : "")}>
              <div className="bs-ptitle tr" style={{ color: ink }}>Compose ta glace</div>
              <div className="bs-grp">
                <div className="bs-gl tr" style={{ color: ink }}>Format</div>
                {pills(OPT_FORMAT.map((v,i)=>catalog?.sizes[formatKeys[i]]?.label??v), (i) => i === fmt, i=>{setFmt(i);setParf(0);setSelectedMix([]);})}
              </div>
              <div className="bs-grp">
                <div className="bs-gl tr" style={{ color: ink }}>Parfums</div>
                {pills(OPT_PARFUMS.slice(0,allowed), (i) => i === count-1, i=>{setParf(i);setSelectedMix([]);})}
                {mix.map((id,i)=><label className="shop-mix" key={i} style={{color:ink}}>Parfum {i+2}<select value={id} onChange={e=>{const values=[...mix];values[i]=e.target.value;setSelectedMix(values);}}><option value="">Choisir un parfum</option>{mixOptions.filter(x=>!mix.some((y,j)=>j!==i&&y===x.id)).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>)}
              </div>
              <div className="bs-grp">
                <div className="bs-gl tr" style={{ color: ink }}>Suppléments</div>
                {pills(OPT_SUPP.map((v,i)=>catalog?.extras[extraKeys[i]]?v:v+" · indispo."), (i) => supp.indexOf(i) >= 0, toggleSupp)}
              </div>
              <button className={"bs-add" + (added ? " ok" : "")} style={{ backgroundColor: acc, color: onAcc }} disabled={!canAdd} onClick={addToCart}>{added ? "Ajouté au panier ✓" : "Ajouter au panier"+(catalog?" · "+euros(unit(catalog,current)):"")}</button>
              <div style={{color:ink}}><FoodInfo product={catalog?.flavors[S.id]}/></div>
            </div>
          </div>
        </div>

        <div className="bs-strip bs-strip-light">
          <svg viewBox="0 0 390 90" preserveAspectRatio="none"><path d={DRIP_D} fill="#f3e3c3" /></svg>
        </div>
        <div className="bs-strip bs-strip-dark" ref={stripRef}>
          <svg viewBox="0 0 390 200" preserveAspectRatio="none"><path ref={dripDarkRef} d={DRIP_DARK_D} fill="#16171a" /></svg>
        </div>

        <div className="bs-cpt" ref={cptRef}>
          <div {...rv("cp-k", 0, "bs-kick")}>NOS PARFUMS</div>
          <div ref={titleRef}>
            <div {...rv("cp-t", 80, "bs-big3d")}><span>AU</span><span>COMPTOIR</span></div>
          </div>
          <p {...rv("cp-s", 140, "bs-sub")}>Neuf glaces artisanales, préparées avec soin. Choisis ta préférée.</p>
          <div {...rv("cp-f", 180, "bs-filters")}>
            {FILTERS.map((f) => (
              <button key={f} className={"bs-fp" + (f === filter ? " on" : "")} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <div className="bs-grid">
            {filtered.length === 0 ? (
              <div className="bs-empty">Aucun parfum dans cette catégorie pour l'instant.</div>
            ) : null}
            {filtered.map((s, i) => (
              <div key={filter + s.id} {...rv("card-" + filter + "-" + s.id, (i % 2) * 90, "bs-card")} style={{ backgroundColor: s.card.bg, transitionDelay: (i % 2) * 90 + "ms" }}>
                <div className="bs-cimg">
                  <img className="bs-cb" src={IMG[s.card.bits[0]]} alt="" style={{ left: "6%", top: "10%", animation: LEV[i % 4] + " " + (3.4 + (i % 3) * 0.6) + "s ease-in-out " + -i * 0.7 + "s infinite alternate" }} draggable={false} />
                  <img className="bs-cb" src={IMG[s.card.bits[1]]} alt="" style={{ right: "4%", top: "34%", width: "calc(var(--u)*26)", animation: LEV[(i + 2) % 4] + " " + (4 + (i % 3) * 0.5) + "s ease-in-out " + -i * 0.4 + "s infinite alternate" }} draggable={false} />
                  <CupPhoto className="cup" id={s.id} asset={s.cup.img} alt={s.name}/>
                </div>
                <div className="bs-cn">{s.name}</div>
                <div className="bs-cd">{s.card.desc}</div>
                <div className="bs-cf">
                  <span className="bs-px">{catalog?.flavors[s.id]?euros(catalog.sizes.petit.cents):"Non disponible"}</span>
                  <button className={"bs-cadd" + (cardAdded === s.id ? " ok" : "")} disabled={!catalog?.enabled||!catalog.flavors[s.id]} onClick={() => addCard(s.id)}>{cardAdded === s.id ? "AJOUTÉ ✓" : "AJOUTER +"}</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bs-dark" ref={darkRef}>
          <div className="bs-ingr">
            <div {...rv("in-k", 0, "bs-kick")}>INGRÉDIENTS</div>
            <div className="bs-bigt" ref={bigRef}>
              <div>QUE DU</div>
              <div className="bs-morph">
                <span className="bs-mA" ref={mARef}>BON</span>
                <span className="bs-mB bs-mB-x" ref={mBRef} style={{ opacity: 0 }}>GÉNÉREUX</span>
              </div>
              <div>DEDANS.</div>
            </div>
            <p {...rv("in-s", 100, "bs-isub")}>Des ingrédients choisis un par un, pour des glaces généreuses et sans compromis.</p>
            <div className="bs-car" ref={carRef}>
              {INGR.map((g, i) => (
                <div key={g.n} className="bs-ic" style={{ backgroundColor: g.bg, color: g.ink }}>
                  <div className="num">{String(i + 1).padStart(2, "0")}</div>
                  <div className="im"><img src={IMG[g.img]} alt={g.n} draggable={false} /></div>
                  <div className="tt"><b>{g.n}</b><span>{g.sub}</span></div>
                </div>
              ))}
            </div>
          </div>
          <div className="bs-foot">
            <div className="bs-flogo">La Bulle sucrée</div>
            <div className="bs-ftag">Glaces artisanales</div>
            <div className="bs-ffind">
              <h3>Nous trouver</h3>
              <p>Retrouve bientôt nos glaces artisanales près de chez toi.</p>
              <p>{catalog?.seller.pickupAddress??"Lieu de retrait à venir"}</p>
              <p>Les créneaux disponibles sont dans le panier.</p>
            </div>
            <div className="bs-copy">{catalog?.demo?"Boutique en mode essai · aucun paiement":catalog?.seller.legal??"La Bulle sucrée"}</div>
          </div>
        </div>

        <div className={"bs-menu" + (menu ? " open" : "")} style={{ top: menuTop, height: Math.min(typeof window !== "undefined" ? window.innerHeight : 844, 900) }} onClick={() => setMenu(false)}>
          <div className="bs-drawer" onClick={(e: MouseEvent) => e.stopPropagation()}>
            <div className="bs-dh"><span>Nos parfums</span><button className="bs-x" aria-label="Fermer" onClick={() => setMenu(false)}>×</button></div>
            {SLIDES.map((s, i) => (
              <button key={s.id} className={"bs-th" + (i === idx ? " on" : "")} onClick={() => { setMenu(false); go(i, i > idx ? 1 : -1); }}>
                <img src={IMG["tex-" + s.id]} alt="" draggable={false} />
                <span>{s.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="shop-sr" role="status">{shopMessage}</div>
        <Checkout open={cartOpen} onClose={()=>setCartOpen(false)} items={items} setItems={setItems} catalog={catalog} refresh={refresh}/>
      </div>
    </div>
  );
}
