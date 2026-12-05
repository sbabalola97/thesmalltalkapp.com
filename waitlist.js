// The waitlist forms on the home page.
// Sends to the join_waitlist function on our Supabase project (URL and publishable key in the
// page's st-waitlist-* meta tags). With either left empty, the form runs in preview mode and
// sends nothing, but only on this computer (localhost or a file): on the real site it says the
// sign-up didn't go through, never that it did. No cookies, no analytics, no third-party scripts.
(function () {
  'use strict';

  var COUNTRIES = 'US CA GB IE AU NZ AF AL DZ AD AO AG AR AM AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE UY UZ VU VA VE VN YE ZM ZW GU VI AS MP BM KY JE GG IM GI AW CW SX RE MQ GP GF NC PF TC VG XK'.split(' ');
  var NYC = ['new york', 'new york city', 'nyc', 'ny', 'manhattan', 'brooklyn', 'queens', 'bronx', 'the bronx', 'staten island', 'harlem', 'long island city'];

  function meta(name) {
    var m = document.querySelector('meta[name="' + name + '"]');
    return m ? (m.getAttribute('content') || '').trim() : '';
  }
  var API = meta('st-waitlist-url').replace(/\/+$/, '');
  var KEY = meta('st-waitlist-key');
  var LOCAL = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var PREVIEW = (!API || !KEY) && LOCAL;
  var READY = !!(API && KEY);

  function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  function lang() { return (navigator.language || '').slice(0, 35); }
  // The time zone first: a New Yorker whose browser speaks English (UK) or Spanish (Dominican Republic) is
  // still in the US. The language's region only when the zone says nothing.
  function guessCountry() {
    var z = tz();
    if (/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Yakutat|Metlakatla|Adak|Menominee|Indiana\/|Kentucky\/|North_Dakota\/)|Pacific\/Honolulu|US\/)/.test(z)) return 'US';
    if (/^Europe\/London$/.test(z)) return 'GB';
    var m = /[-_]([A-Za-z]{2})$/.exec(lang());
    if (m) return m[1].toUpperCase();
    return 'US';
  }
  function countryName(code) {
    try { return new Intl.DisplayNames([lang() || 'en', 'en'], { type: 'region' }).of(code) || code; } catch (e) { return code; }
  }
  function fillCountries(sel) {
    var picked = guessCountry();
    // The United States first, then every other country alphabetically.
    var rest = COUNTRIES.filter(function (c) { return c !== 'US'; })
      .map(function (c) { return [c, countryName(c)]; })
      .sort(function (a, b) { return a[1].localeCompare(b[1]); });
    var all = [['US', countryName('US')]].concat(rest);
    all.forEach(function (p) {
      var o = document.createElement('option');
      o.value = p[0]; o.textContent = p[1];
      // Also the default, so "Add someone else" (a reset) comes back to it.
      if (p[0] === picked) { o.selected = true; o.defaultSelected = true; }
      sel.appendChild(o);
    });
    if (!sel.value) sel.value = 'US';
  }

  // Where the visit came from: campaign tags and the referring site's host, never the full address.
  var params = new URLSearchParams(location.search);
  function tag(k) { return (params.get(k) || '').slice(0, 80) || null; }
  var refHost = null;
  try { if (document.referrer) { var h = new URL(document.referrer).hostname; if (h && h !== location.hostname) refHost = h.slice(0, 120); } } catch (e) {}

  function clean(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  // Preview only. On the real site the server says who is in New York (join_waitlist's new_york), and the page
  // shows that.
  function isNYC(city, country) { return country === 'US' && NYC.indexOf(city.toLowerCase().replace(/[.,]/g, '').replace(/\s+ny$/, '').trim()) >= 0; }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  function done(form, city, ny, quiet) {
    var box = form.nextElementSibling;
    var place = esc(city);
    var request = form.getAttribute('data-kind') === 'request';
    box.innerHTML = ny
      ? '<h2>You’re on the list.</h2><p>We open in New York on January 15, and you’ll hear from us first. Until then, tell a friend who’d rather hear someone than swipe on a photo.</p><button class="btn" type="button" data-share>Share Small Talk</button>'
      : request
        ? '<h2>' + place + ' is on the list.</h2><p>Every request from ' + place + ' moves it up. The more people who ask, the sooner we get there, and you’ll be the first to know.</p><button class="btn" type="button" data-share>Get friends in ' + place + ' to ask</button>'
        : '<h2>You’re on the list.</h2><p>New York is first. Every person waiting in ' + place + ' moves it up our list, and you’ll be the first to know when we get there.</p><button class="btn" type="button" data-share>Bring your friends in ' + place + '</button>';
    // A phone or tablet passed around (an event, a couple, a family) can sign up the next person.
    box.innerHTML += '<button class="again" type="button" data-again>Add someone else</button>';
    form.hidden = true;
    box.classList.add('on');
    if (!quiet) box.focus();
    var b = box.querySelector('[data-share]');
    b.addEventListener('click', function () {
      var url = 'https://thesmalltalkapp.com/?utm_source=friend';
      var text = 'Small Talk: hear someone before you see them. Join the waitlist.';
      if (navigator.share) { navigator.share({ title: 'Small Talk', text: text, url: url }).catch(function () {}); return; }
      try { navigator.clipboard.writeText(url).then(function () { b.textContent = 'Link copied'; }); } catch (e) { b.textContent = url; }
    });
    box.querySelector('[data-again]').addEventListener('click', function () {
      try { localStorage.removeItem('st-waitlist'); } catch (e) {}
      document.querySelectorAll('form[data-waitlist]').forEach(function (f) {
        f.reset();
        f.hidden = false;
        var other = f.nextElementSibling;
        other.classList.remove('on');
        other.innerHTML = '';
      });
      form.elements.email.focus();
    });
  }

  function send(payload) {
    if (PREVIEW) {
      if (window.console) console.info('[waitlist preview] would send', payload);
      return new Promise(function (r) { setTimeout(function () { r({ ok: true, new_york: isNYC(payload.p_city, payload.p_country) }); }, 500); });
    }
    if (!READY) return Promise.reject(new Error('not configured'));
    // The publishable key goes on apikey only: it is not a token, and Supabase asks that it not be sent as one.
    return fetch(API + '/rest/v1/rpc/join_waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': KEY },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok) { var e = new Error((body && body.message) || 'request failed'); e.status = res.status; throw e; }
        return body;
      });
    });
  }

  function wire(form) {
    var err = form.querySelector('.err');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      // One sign-up at a time: Enter in a field while the first is on its way sends nothing more.
      if (form.getAttribute('aria-busy') === 'true') return;
      err.textContent = '';
      var f = form.elements;
      // A bot filled the hidden field. Its name is one no browser's autofill knows, and the input asks password
      // managers to leave it alone (index.html). If something fills it anyway, the person sees the usual line with
      // our address, never a button that does nothing.
      if (f.st_trap && f.st_trap.value) { err.textContent = 'That didn’t go through. Try again in a moment, or email team@thesmalltalkapp.com.'; return; }
      var email = clean(f.email.value).toLowerCase();
      var city = clean(f.city.value);
      var country = f.country.value;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'Add an email we can reach you at.'; f.email.focus(); return; }
      if (!city) { err.textContent = 'Tell us your city.'; f.city.focus(); return; }
      if (!country) { err.textContent = 'Pick your country.'; f.country.focus(); return; }
      if (!f.adult.checked) { err.textContent = 'Small Talk is for adults. Please confirm you’re 18 or older.'; f.adult.focus(); return; }
      form.setAttribute('aria-busy', 'true');
      send({
        p_email: email, p_city: city, p_country: country, p_adult: true,
        p_time_zone: tz() || null, p_locale: lang() || null,
        p_source: tag('utm_source'), p_medium: tag('utm_medium'), p_campaign: tag('utm_campaign'),
        p_referrer_host: refHost, p_form: form.getAttribute('data-kind') === 'request' ? 'footer' : 'hero'
      }).then(function (body) {
        var ny = !!(body && body.new_york);
        // Preview keeps nothing, so a test on this computer never hides the form later.
        if (!PREVIEW) { try { localStorage.setItem('st-waitlist', JSON.stringify({ city: city, country: country, ny: ny })); } catch (e) {} }
        done(form, city, ny);
      }).catch(function () {
        err.textContent = 'That didn’t go through. Try again in a moment, or email team@thesmalltalkapp.com.';
      }).then(function () { form.removeAttribute('aria-busy'); });
    });
  }

  document.querySelectorAll('[data-countries]').forEach(fillCountries);
  document.querySelectorAll('form[data-waitlist]').forEach(wire);

  // Someone who already joined on this browser sees the thank-you instead of the form.
  try {
    var seen = JSON.parse(localStorage.getItem('st-waitlist') || 'null');
    if (seen && seen.city) document.querySelectorAll('form[data-waitlist]').forEach(function (f) { done(f, seen.city, !!seen.ny, true); });
  } catch (e) {}
})();
