// İletişim sayfası ("/iletisim/"). Tasarımı yok; ortak iletişim paneli, saatler ve üç tesis kartından kurulur.
export default function contact({ data, layout, components: c }) {
  const { site, routes } = data;

  const html = `
<section class="section section--crumb">
${c.pageHero({
  crumbs: [{ label: 'Ana sayfa', path: routes.home }, { label: 'İletişim' }],
  title: 'Yaz ya da ara.',
  lead: 'En hızlısı WhatsApp. İstersen ara, istersen sana yakın tesise yol tarifi al.',
})}
</section>

<section class="section section--tight" id="yaz">
<div class="container container--panel">
${c.contactBlock({ heading: false })}
</div>
</section>

<section class="section" id="tesisler">
<div class="container stack">
${c.sectionHead({ eyebrow: 'Üç tesis', title: 'Hangi havuzda buluşalım?', lead: data.copy.venuesLead, split: true })}
${c.venueGrid()}
</div>
</section>
`;

  return {
    path: routes.iletisim,
    section: 'iletisim',
    title: layout.pageTitle('İletişim'),
    description: `${site.name} iletişim: WhatsApp ve telefon ${site.phoneDisplay}, saatler ve Ankara’daki üç tesisin adresleri.`,
    html,
  };
}
