import {
  DM_Sans,
  Geist,
  Geist_Mono,
  Inter,
  JetBrains_Mono,
  Lora,
  Poppins,
  Roboto,
} from "next/font/google";

// App fonts.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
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
