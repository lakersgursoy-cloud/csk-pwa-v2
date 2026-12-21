// 404 sayfası ("/404.html"). Her adresten sunulabildiği için bağlantıları göreli değil kök-mutlak kalır.
export default function notFound({ data, layout, components: c }) {
  const html = `
<section class="section section--first notfound">
<div class="container notfound__inner">
<p class="eyebrow">404</p>
<h1 class="notfound__title">Bu sayfayı bulamadık.</h1>
${c.wave()}
<p class="lead">Adres değişmiş ya da yanlış yazılmış olabilir. Ana sayfadan devam et ya da bize yaz; birlikte bulalım.</p>
<div class="notfound__actions">
${c.waButton({ grow: true })}
${c.button({ href: data.routes.home, label: 'Ana sayfaya dön', variant: 'outline', grow: true })}
</div>
</div>
</section>
`;
  return {
    path: data.routes.notFound,
    section: 'none',
    title: layout.pageTitle('Sayfa bulunamadı'),
    description: 'Aradığın sayfa bulunamadı. Çukurambar Spor Kulübü ana sayfasına dön ya da WhatsApp’tan yaz.',
    html,
    absoluteLinks: true,
    noindex: true,
  };
}
