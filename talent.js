/* Phoenix Talent Radar — PWA ekranı (deneme modu).
   Kayıt alınmaz: gözlemler yalnızca bu sayfanın belleğinde durur, sunucuya ya da
   localStorage'a yazılmaz, sporcu adı sorulmaz. Karar kuralları talent-core.js içindedir. */
const TALENT_EXPOSURES = [["NONE", "Daha önce ders yok"], ["1_2", "1–2 ders"], ["3_10", "3–10 ders"], ["11_PLUS", "11+ ders"], ["UNKNOWN", "Bilinmiyor"]];
const TALENT_CONTEXTS = [["READY", "Rahat ve gönüllü"], ["HESITANT", "Tereddütlü / koşullar etkiliyor"], ["STOPPED", "İstemedi / durduruldu"]];
const TALENT_PRACTICES = [["NONE", "Yok"], ["SOME", "Var"], ["UNKNOWN", "Bilinmiyor"]];
const TALENT_PHASES = {
  before: "Önce · gösterim öncesi",
  after: "Sonra · üç öğretim denemesi sonrası",
  retention: "Hatırlama · yeni gösterim olmadan",
  transfer: "Aktarım · küçük güvenli değişiklik"
};

let talentSessions = [];

function talentToday() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function talentEsc(v) {
  return String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function talentShow(v) { return v === null || v === undefined ? "—" : String(v); }
function talentPhases(lesson) {
  return lesson === 1 ? ["before", "after"] : lesson === 2 ? ["retention", "transfer"] : ["retention"];
}
function talentOptions(pairs, value) {
  return pairs.map(([id, label]) => `<option value="${id}"${id === value ? " selected" : ""}>${talentEsc(label)}</option>`).join("");
}
function talentRating(id, label) {
  return `<label class="tr-field"><span>${talentEsc(label)}</span>
    <select data-rating="${id}">
      <option value="">Gözlenmedi / uygun değil</option>
      ${LEVELS.map(l => `<option value="${l.value}">${l.value} · ${talentEsc(l.label)}</option>`).join("")}
    </select></label>`;
}

function talentSummaryHtml(s) {
  const rows = [
    ["Gözlenen beceriler", s.skillsObserved + "/" + SKILLS.length],
    ["Tutarlı görülen beceriler", s.skillsObserved ? s.skillsConsistent + "/" + s.skillsObserved : "—"],
    ["Karşılaştırılabilir görev dizisi", s.pairCount + "/" + TASKS.length],
    ["İlerleme / koruma / aktarım", s.gain + " / " + s.retained + " / " + s.transferred]
  ].concat(s.probeResults.map(p => [p.name, [p.before, p.after, p.retention, p.transfer].map(talentShow).join(" → ")]));
  if (s.trend.matched > 0) rows.push(["Son iki ölçüm · gelişen / aynı / yeniden gözle", s.trend.improved + " / " + s.trend.unchanged + " / " + s.trend.needsObservation]);
  if (s.nextLesson !== null) rows.push(["Sonraki kontrol", s.nextLesson + ". ders"]);
  return `
    <div class="card" aria-live="polite">
      <h2>Gözlem sonucu</h2>
      <div class="nm" id="talentState">${talentEsc(s.state)}</div>
      <p>${talentEsc(s.detail)}</p>
      <div class="liste">${rows.map(([k, v]) => `<div class="row"><span class="mut">${talentEsc(k)}</span><b>${talentEsc(v)}</b></div>`).join("")}</div>
      <h2>Sonraki eğitim planı</h2>
      <ul class="tr-list">${s.plan.concat(s.targets).map(t => `<li>${talentEsc(t)}</li>`).join("")}</ul>
      <p class="mut">Her sonuç geçici antrenör gözlemidir. Puan bir şampiyonluk olasılığı, tanı, yaş normu veya eleme gerekçesi değildir.</p>
    </div>`;
}

function talentHistoryHtml() {
  if (!talentSessions.length) return "";
  return `
    <div class="card">
      <h2>Bu oturumdaki gözlemler</h2>
      <div class="liste">${talentSessions.map(s => `
        <div class="row">
          <div><b>${s.lesson}. ders</b> · ${talentEsc(s.observedOn)}<br><span class="mut">${s.ageMonths} ay · ${talentEsc((TALENT_CONTEXTS.find(c => c[0] === s.context) || [])[1] || "")}</span></div>
          <span class="mut">${SKILLS.filter(k => Number.isInteger(s.skills[k.id])).length}/${SKILLS.length} beceri</span>
        </div>`).join("")}
      </div>
      <button class="btn ghost" id="talentReset">Gözlemleri sil ve baştan başla</button>
    </div>`;
}

function talentFormHtml(next) {
  const last = talentSessions[talentSessions.length - 1];
  const phases = talentPhases(next);
  return `
    <form class="card" id="talentForm" novalidate>
      <h2>${next}. ders · gözlem girişi</h2>
      <p class="mut">Oyun içinde, en çok 8–12 dakika; kesintisiz yakın yetişkin gözetimi. Zorunlu dalma, nefes tutma, su altında mesafe, maksimum güç ya da desteksiz yüzmeye zorlamak yok. Çocuk istemediğinde durdur ve "gözlenmedi" seç.</p>
      <label class="tr-field"><span>Gözlem tarihi</span><input type="date" id="trDate" value="${talentToday()}" max="${talentToday()}" required></label>
      <label class="tr-field"><span>Yaş (ay) · ilk tarama 60–83</span><input type="number" id="trAge" inputmode="numeric" min="60" max="${last ? 95 : 83}" value="${last ? last.ageMonths : ""}" placeholder="örn. 65" required></label>
      <label class="tr-field"><span>İlk tarama öncesindeki ders deneyimi</span><select id="trExposure">${talentOptions(TALENT_EXPOSURES, last ? last.exposure : "UNKNOWN")}</select></label>
      <label class="tr-field"><span>Bugünkü koşullar</span><select id="trContext"><option value="">Seç</option>${talentOptions(TALENT_CONTEXTS, "")}</select></label>
      ${next !== 1 ? `<label class="tr-field"><span>İki ölçüm arasında aynı görev için ekstra pratik oldu mu?</span><select id="trPractice">${talentOptions(TALENT_PRACTICES, "UNKNOWN")}</select></label>` : ""}
      <label class="tr-check"><input type="checkbox" id="trComparable"><span>Aynı standart koşullar doğrulandı (destek biçimi, ortam ve görev aynı)</span></label>
      <p class="mut">İkinci ders en erken ertesi gün, tercihen 1–14 gün içinde.</p>
      <div id="trRatings">
        <h2>Su becerileri · mevcut durum</h2>
        ${SKILLS.map(k => `<details class="tr-item"><summary>${talentEsc(k.name)}</summary><p class="mut">${talentEsc(k.test)}</p>${talentRating("skill:" + k.id, "Puan")}</details>`).join("")}
        <h2>Öğrenme probları · aynı üç görev</h2>
        <p class="mut">Her puan aynı görev, aynı destek ve iki kısa gönüllü denemedeki gözlemi anlatır. ${next === 1 ? "Önce iki denemeyi izle; bir gösterim ve üç rahat öğretim denemesinden sonra yine iki kısa deneme." : "Önceden ipucu vermeden hatırlamayı" + (next === 2 ? ", ardından küçük güvenli değişikliği" : "") + " gözle."} Uygun olmayan görev boş kalır.</p>
        ${TASKS.map(t => `<details class="tr-item"><summary>${talentEsc(t.name)}</summary><p class="mut">${talentEsc(t.test)}</p>${phases.map(p => talentRating("probe:" + t.id + ":" + p, TALENT_PHASES[p])).join("")}</details>`).join("")}
      </div>
      <p class="tr-error" id="trError" role="alert" hidden></p>
      <button class="btn" type="submit">Gözlemi değerlendir</button>
    </form>`;
}

function talentRead(next) {
  const val = id => document.getElementById(id);
  const context = val("trContext").value;
  const skills = {}, probes = {};
  if (context !== "STOPPED") {
    document.querySelectorAll("#trRatings select[data-rating]").forEach(sel => {
      if (sel.value === "") return;
      const [kind, id, phase] = sel.dataset.rating.split(":");
      if (kind === "skill") skills[id] = Number(sel.value);
      else (probes[id] = probes[id] || {})[phase] = Number(sel.value);
    });
  }
  return {
    athleteId: "yerel", // kayıt yok; çekirdeğin beklediği alan
    revision: talentSessions.length,
    lesson: next,
    observedOn: val("trDate").value,
    ageMonths: Number(val("trAge").value),
    exposure: val("trExposure").value,
    context,
    comparable: val("trComparable").checked,
    betweenPractice: next === 1 ? "UNKNOWN" : val("trPractice").value,
    permissionConfirmed: true, // bu modda hiçbir şey kaydedilmediği için izin adımı yok
    skills, probes, note: ""
  };
}

function renderTalent(main, user, onBack) {
  if (!user || user.role !== "yonetici") {
    main.innerHTML = `<div class="card"><h2>Phoenix Talent Radar</h2><p>Bu ekran yalnız yönetici hesabına açıktır.</p></div>`;
    return;
  }
  const summary = summarizeTalent(talentSessions);
  const next = summary.nextLesson;
  main.innerHTML = `
    <div class="card">
      <p class="mut">5–6 yaş · araştırma pilotu</p>
      <div class="nm">Phoenix Talent Radar</div>
      <p>İlk iki derste öğrenme hızını, kalıcılığı ve aktarımı; 4, 8 ve 12. derste gelişimi gözlemek için.</p>
      <p class="tr-note"><b>Deneme modu.</b> Kayıt alınmaz ve isim sorulmaz: girdiğin gözlemler yalnızca bu ekranda durur, sayfa kapanınca ya da çıkış yapınca silinir.</p>
      <button class="btn ghost" id="talentBack">Ana ekrana dön</button>
    </div>
    ${talentSummaryHtml(summary)}
    ${talentHistoryHtml()}
    ${next !== null ? talentFormHtml(next) : `<div class="card"><p>Beş kontrol noktası (1, 2, 4, 8 ve 12. ders) tamamlandı.</p></div>`}
  `;
  document.getElementById("talentBack").onclick = onBack;
  const reset = document.getElementById("talentReset");
  if (reset) reset.onclick = () => {
    if (!confirm("Bu oturumdaki gözlemler silinsin mi?")) return;
    talentSessions = [];
    renderTalent(main, user, onBack);
  };
  const form = document.getElementById("talentForm");
  if (!form) return;
  const ctx = document.getElementById("trContext");
  ctx.onchange = () => { document.getElementById("trRatings").hidden = ctx.value === "STOPPED"; };
  form.onsubmit = e => {
    e.preventDefault();
    const err = document.getElementById("trError");
    err.hidden = true;
    if (!ctx.value) { err.textContent = "Bugünkü koşulları seç."; err.hidden = false; ctx.focus(); return; }
    try {
      talentSessions = talentSessions.concat([validateTalent(talentRead(next), talentSessions, talentToday())]);
    } catch (ex) {
      const last = talentSessions[talentSessions.length - 1];
      err.textContent = "Girişleri kontrol et: tarih bugünden ileri olamaz" + (last ? " ve " + last.observedOn + " tarihinden sonra olmalı" : "") + "; yaş " + (last ? last.ageMonths + "–95" : "60–83") + " ay arasında tam sayı olmalı.";
      err.hidden = false;
      return;
    }
    renderTalent(main, user, onBack);
    window.scrollTo(0, 0);
  };
}

function talentClear() { talentSessions = []; }
