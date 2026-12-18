import { CartProvider } from "@/context/CartContext";
import "./globals.css";

export const metadata = {
  title: "NOIRÉ | Joias em Prata 925 & Banho de Ouro 18k",
  description:
    "Vitrine editorial de joias contemporâneas em Prata 925 legítima e Banho de Ouro 18k hipoalergênico. Sofisticação minimalista em cada detalhe.",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-onyx font-sans text-ink-primary antialiased selection:bg-silver-light/20 selection:text-ink-primary">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
