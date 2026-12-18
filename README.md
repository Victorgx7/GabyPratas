# GabyPratas — NOIRÉ Joias (Dark Luxury)

Vitrine e base de e-commerce minimalista para joias em **Prata 925** e **Banho de Ouro 18k**, construída com **Next.js (App Router)**, **JavaScript** e **Tailwind CSS**.

## Identidade Visual (Dark Luxury)

- **Fundo principal (preto ônix):** `#0A0A0A`
- **Cards / Header / Sacola (grafite escuro):** `#141414`
- **Bordas finas:** `#2A2A2A`
- **Destaques em prata:** `#C0C0C0` / `#E5E5E5`
- **Textos:** `#F2F2F2` (principal) e `#9E9E9E` (secundário)
- **Acento dourado champanhe:** `#D4AF37` (exclusivo nas badges de peças com Banho de Ouro 18k)
- **Tipografia:** `Playfair Display` (títulos) e `Montserrat` (textos, preços e botões)

## Funcionalidades

- Header fixo com efeito blur, menu de categorias, busca em tempo real e badge da sacola.
- Banner Hero editorial com acesso rápido à coleção.
- Filtros rápidos por material e categoria (`Todos`, `Prata 925`, `Banho de Ouro 18k`, `Anéis`, `Colares`, `Brincos`, `Pulseiras`).
- Cards de produto com efeito hover de imagem (`imagem` e `imagemHover`), badge de material, parcelamento e botão de adição rápida.
- Sacola lateral (`CartDrawer`) com persistência em `localStorage`, controle de quantidade, subtotal automático e finalização formatada pelo WhatsApp (`https://wa.me/...`).
- Seção de diferenciais e garantia (Prata 925 Legítima, Banho de Ouro 18k, Hipoalergênico / Níquel Free e Envio Seguro).
- Layout *mobile-first*.

## Estrutura Principal

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── components/
│   ├── CartDrawer.js
│   ├── FilterBar.js
│   ├── Footer.js
│   ├── Header.js
│   ├── HeroBanner.js
│   ├── ProductCard.js
│   ├── ShowcaseClient.js
│   └── TrustSection.js
├── context/
│   └── CartContext.js
├── data/
│   └── products.json
└── lib/
    └── format.js
```

## Como executar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Build de produção

```bash
npm run build
npm run start
```
