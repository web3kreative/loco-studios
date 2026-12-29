// Everything on the playground page. Pictures live in public/images/playground, named after the id.

type Group = "site" | "post" | "thing";

export type Piece = {
  id: string;
  name: string;
  kind: string;
  group: Group;
  /** Size of the piece in Figma: the pile and the tidy view scale it from here. */
  w: number;
  h: number;
  /** Size of the picture file. */
  size: readonly [number, number];
  /** Websites: size of the full page (<id>-page.webp), which scrolls once the window is open. */
  page?: readonly [number, number];
  /** The picture is the top of that page, so it can stand in while the page loads. */
  top?: boolean;
  /** Plays <id>.mp4 (and the smaller <id>-small.mp4). The picture shows until it starts. */
  video?: boolean;
};

const site = (id: string, name: string, w: number, h: number, size: Piece["size"], more: Partial<Piece> = {}): Piece => ({ id, name, kind: "Landing page", group: "site", w, h, size, ...more });
const post = (id: string, name: string, kind: string, w: number, h: number, size: Piece["size"]): Piece => ({ id, name, kind, group: "post", w, h, size });
const thing = (id: string, name: string, w: number, h: number, size: Piece["size"], kind = "3D"): Piece => ({ id: `o-${id}`, name, kind, group: "thing", w, h, size });

// In the order of the tidy view, which is also the order of the next and previous buttons.
export const PIECES: Piece[] = [
  site("rethinkk", "Rethinkk", 310, 250, [1272, 700], { video: true }),
  site("numen", "Numen", 300, 243, [1100, 792], { page: [1110, 4100], top: true }),
  site("goichi", "Goichi AI", 290, 235, [1100, 792], { page: [1102, 3900], top: true }),
  site("lively", "Lively", 280, 228, [1100, 825], { page: [1200, 1612] }),
  site("atlus", "Atlus", 290, 235, [1100, 791], { page: [1105, 5400], top: true }),
  site("blackbull", "The Black Bull", 270, 220, [1091, 785], { page: [1091, 6400], top: true }),

  post("before", "Before I opened Figma", "Cover", 230, 132, [1024, 572]),
  post("adulthood", "Adulthood na scam", "Cover", 196, 153, [1100, 860]),
  post("ai-job", "Will AI take my job?", "Cover", 218, 146, [1024, 675]),
  post("gainzalgo", "GainzAlgo", "Ad", 176, 176, [1080, 1080]),
  post("aries-unsold", "Aries, unsold tokens", "Ad", 160, 198, [820, 1024]),
  post("create", "Create Anyway", "Poster", 170, 170, [1080, 1080]),
  post("bennu", "Bennu", "Ad", 178, 178, [1024, 1024]),
  post("shade", "Shade", "Post", 150, 192, [794, 1024]),
  post("tradyn", "Tradyn", "Milestone post", 164, 164, [1024, 1024]),
  post("raydium", "Raydium", "Post", 168, 168, [1024, 1024]),
  post("aries-sell", "Aries, sell orders", "Ad", 150, 186, [820, 1024]),

  thing("card", "Bennu card", 210, 129, [912, 560], "Card design"),
  thing("medal", "Zerra medal", 170, 130, [1027, 791]),
  thing("usdc", "USDC coin", 128, 128, [760, 760]),
  thing("rocket", "Rocket", 92, 189, [470, 966]),
  thing("figma", "Figma charm", 82, 190, [388, 900]),
  thing("sun", "Sun charm", 84, 192, [393, 900]),
  thing("keys", "Keys charm", 46, 206, [201, 900]),
  thing("cursor", "Cursor charm", 70, 200, [315, 900]),
  thing("person", "Person charm", 66, 200, [297, 900]),
];

/** Wide things land first and small ones on top of them, so the pile holds and nothing gets buried. */
export const DROP_ORDER = [
  "goichi", "rethinkk", "raydium", "atlus", "aries-sell", "blackbull", "adulthood", "o-card", "lively", "before", "tradyn", "shade", "o-usdc",
  "create", "ai-job", "gainzalgo", "aries-unsold", "o-figma", "bennu", "o-rocket", "o-keys", "o-sun", "o-medal", "o-cursor", "o-person", "numen",
];
