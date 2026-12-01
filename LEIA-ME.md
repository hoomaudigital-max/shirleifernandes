# Espaço Shirlei Fernandes — prévia do redesign

Site estático (HTML + CSS + JS puro, sem dependências). Para publicar na Vercel, basta subir esta pasta como projeto estático.

## Estrutura
- `index.html` — página única
- `styles/style.css` — direção de arte, responsivo e animações
- `scripts/app.js` — revelações no scroll, frase que "acende", caminhos SVG desenhados pelo scroll, abas de temas (clique/toque/teclado), processo fixado no desktop, FAQ, menu mobile, diálogos
- `assets/img/` — fotos originais recortadas e otimizadas (WebP + JPG, 2 tamanhos)
- `assets/fonts/` — Playfair Display e Montserrat auto-hospedadas (sem requisições ao Google)
- `robots.txt` + `<meta robots>` + cabeçalho `X-Robots-Tag` (vercel.json) — indexação bloqueada
- `vercel.json` — cabeçalhos de segurança (CSP, nosniff, frame DENY, referrer, permissions) e cache dos assets

## Pendências antes da produção
- Vídeo de apresentação (45–60 s) da seção 3 — hoje há um espaço reservado
- Avaliações reais do Google (seção 4) — cards reservados, nenhuma avaliação foi inventada
- Link do Instagram profissional e os 3 vídeos (Ansiedade | Autoestima | TCC) — definir `INSTAGRAM_URL` em `scripts/app.js`
- Revisão da política de privacidade pela profissional
- Etapa de produção do protocolo Ho'omau: SEO técnico, OG image, liberar indexação (remover noindex/robots/X-Robots-Tag), domínio
- Se alterar o script inline do `<head>`, atualizar o hash `sha256` do CSP em `vercel.json`
