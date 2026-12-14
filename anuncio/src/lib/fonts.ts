import { loadFont as inter } from "@remotion/google-fonts/Inter";
import { loadFont as interTight } from "@remotion/google-fonts/InterTight";
import { loadFont as newsreader } from "@remotion/google-fonts/Newsreader";
import { loadFont as manrope } from "@remotion/google-fonts/Manrope";
import { loadFont as bricolage } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as dmSans } from "@remotion/google-fonts/DMSans";
import { loadFont as cormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as jost } from "@remotion/google-fonts/Jost";
import { loadFont as gloock } from "@remotion/google-fonts/Gloock";
import { loadFont as karla } from "@remotion/google-fonts/Karla";
import { loadFont as dmSerif } from "@remotion/google-fonts/DMSerifDisplay";
import { loadFont as spaceMono } from "@remotion/google-fonts/SpaceMono";
import { loadFont as unbounded } from "@remotion/google-fonts/Unbounded";
import { loadFont as jetbrains } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as bodoni } from "@remotion/google-fonts/BodoniModa";
import { loadFont as anton } from "@remotion/google-fonts/Anton";
import { loadFont as barlowC } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as sora } from "@remotion/google-fonts/Sora";
import { loadFont as figtree } from "@remotion/google-fonts/Figtree";
import { loadFont as prata } from "@remotion/google-fonts/Prata";
import { loadFont as mulish } from "@remotion/google-fonts/Mulish";
import { loadFont as tenor } from "@remotion/google-fonts/TenorSans";
import { loadFont as bellefair } from "@remotion/google-fonts/Bellefair";
import { loadFont as youngSerif } from "@remotion/google-fonts/YoungSerif";
import { loadFont as jakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as fraktur } from "@remotion/google-fonts/UnifrakturMaguntia";
import { loadFont as spaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as martian } from "@remotion/google-fonts/MartianMono";
import { loadFont as syne } from "@remotion/google-fonts/Syne";
import { loadFont as outfit } from "@remotion/google-fonts/Outfit";
import { loadFont as oswald } from "@remotion/google-fonts/Oswald";
import { loadFont as archivo } from "@remotion/google-fonts/Archivo";
import { loadFont as italiana } from "@remotion/google-fonts/Italiana";
import { loadFont as josefin } from "@remotion/google-fonts/JosefinSans";
import { loadFont as loadLocal } from "@remotion/fonts";
import { staticFile } from "remotion";

const L = { subsets: ["latin" as const] };

export const F = {
  ui: inter("normal", { weights: ["400", "500", "600", "700", "800"], ...L }).fontFamily,
  tight: interTight("normal", { weights: ["400", "500", "600", "700"], ...L }).fontFamily,
  newsreader: newsreader("normal", { weights: ["300", "400"], ...L }).fontFamily,
  manrope: manrope("normal", { weights: ["400", "500", "600", "700"], ...L }).fontFamily,
  bricolage: bricolage("normal", { weights: ["500", "600", "700", "800"], ...L }).fontFamily,
  dmSans: dmSans("normal", { weights: ["400", "500", "700"], ...L }).fontFamily,
  cormorant: cormorant("normal", { weights: ["300", "400", "500"], ...L }).fontFamily,
  jost: jost("normal", { weights: ["300", "400", "500"], ...L }).fontFamily,
  gloock: gloock("normal", { weights: ["400"], ...L }).fontFamily,
  karla: karla("normal", { weights: ["400", "500", "700"], ...L }).fontFamily,
  dmSerif: dmSerif("normal", { weights: ["400"], ...L }).fontFamily,
  mono: spaceMono("normal", { weights: ["400", "700"], ...L }).fontFamily,
  unbounded: unbounded("normal", { weights: ["400", "500", "700", "800"], ...L }).fontFamily,
  jet: jetbrains("normal", { weights: ["400", "500"], ...L }).fontFamily,
  bodoni: bodoni("normal", { weights: ["400", "500", "600"], ...L }).fontFamily,
  anton: anton("normal", { weights: ["400"], ...L }).fontFamily,
  barlow: barlowC("normal", { weights: ["500", "600", "700"], ...L }).fontFamily,
  sora: sora("normal", { weights: ["400", "500", "600", "700"], ...L }).fontFamily,
  figtree: figtree("normal", { weights: ["400", "500", "600", "700"], ...L }).fontFamily,
  prata: prata("normal", { weights: ["400"], ...L }).fontFamily,
  mulish: mulish("normal", { weights: ["400", "500", "600", "700"], ...L }).fontFamily,
  tenor: tenor("normal", { weights: ["400"], ...L }).fontFamily,
  bellefair: bellefair("normal", { weights: ["400"], ...L }).fontFamily,
  youngSerif: youngSerif("normal", { weights: ["400"], ...L }).fontFamily,
  jakarta: jakarta("normal", { weights: ["400", "500", "600", "700"], ...L }).fontFamily,
  fraktur: fraktur("normal", { weights: ["400"], ...L }).fontFamily,
  spaceG: spaceGrotesk("normal", { weights: ["400", "500", "700"], ...L }).fontFamily,
  martian: martian("normal", { weights: ["400", "500"], ...L }).fontFamily,
  syne: syne("normal", { weights: ["600", "700", "800"], ...L }).fontFamily,
  outfit: outfit("normal", { weights: ["400", "500", "600", "700"], ...L }).fontFamily,
  oswald: oswald("normal", { weights: ["500", "600", "700"], ...L }).fontFamily,
  archivo: archivo("normal", { weights: ["400", "500", "600"], ...L }).fontFamily,
  italiana: italiana("normal", { weights: ["400"], ...L }).fontFamily,
  josefin: josefin("normal", { weights: ["300", "400", "600"], ...L }).fontFamily,
  brand: "Cabinet Grotesk",
};

// italics
newsreader("italic", { weights: ["300", "400"], ...L });
cormorant("italic", { weights: ["300", "400", "500"], ...L });
dmSerif("italic", { weights: ["400"], ...L });
bodoni("italic", { weights: ["400", "500"], ...L });

loadLocal({ family: "Cabinet Grotesk", url: staticFile("fonts/CabinetGrotesk-Variable.woff2"), weight: "100 900" });
