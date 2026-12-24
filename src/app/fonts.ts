import {
  Archivo,
  DM_Sans,
  Geist,
  Geist_Mono,
  Inter,
  JetBrains_Mono,
  Lora,
  Poppins,
  Roboto,
} from "next/font/google";

// Builder font. The width axis gives the wide display cut (see `type-display` in globals.css).
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
// Default font of the previewed table (see `.table-scope` in globals.css).
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// Code: hex values, data keys, exported files.
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Column font options in the builder (see FONT_OPTIONS). Not preloaded —
// the browser only downloads a font once a column actually uses it.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const roboto = Roboto({ variable: "--font-roboto", subsets: ["latin"], preload: false });
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  preload: false,
});
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], preload: false });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], preload: false });
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  preload: false,
});

export const fontVariables = [
  archivo,
  geistSans,
  geistMono,
  inter,
  roboto,
  poppins,
  dmSans,
  lora,
  jetbrainsMono,
]
  .map((font) => font.variable)
  .join(" ");
