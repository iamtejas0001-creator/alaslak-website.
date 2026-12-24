// "Life in Dubai": a scroll story about what Dubai's heat, sand, small flats and yearly moves do to
// furniture, and what the workshop does about it. Shown on #life-in-dubai (route() in public/legacy.js).
// The AI photos in img/life/ show residents' problems only; anything we built is a real job photo.
import { useEffect, useRef } from 'react';
import { motion, useInView, useMotionValue, useScroll, useTransform } from 'framer-motion';
import '../life.css';

const HI = 'नमस्ते, मैंने आपकी वेबसाइट देखी। जिस चीज़ की मरम्मत करनी है, उसकी फोटो भेज रहे हैं।';
const wa = (msg) => `https://wa.me/971507886019?text=${encodeURIComponent(`${msg}\n\n${HI}`)}`;
const WA_EN = wa('Hello, I saw your website. Here is a photo of what needs fixing:');
const WA_AR = wa('مرحباً، شاهدت موقعكم. هذه صورة لما يحتاج إلى إصلاح:');

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const PIN = { offset: ['start start', 'end end'] };

function T({ en, ar }) {
  return (
    <>
      <span lang="en">{en}</span>
      <span lang="ar">{ar}</span>
    </>
  );
}

function Shot({ name, alt, sizes = '100vw', className = 'lf-img', style }) {
  return (
    <motion.img
      className={className}
      style={style}
      data-m=""
      loading="lazy"
      decoding="async"
      width="1536"
      height="1024"
      alt={alt}
      sizes={sizes}
      srcSet={`img/life/${name}-800.jpg 800w, img/life/${name}-1536.jpg 1536w`}
      src={`img/life/${name}-1536.jpg`}
    />
  );
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" />
    </svg>
  );
}

function Actions({ light }) {
  return (
    <div className="lf-acts">
      <a className="btn btn-wa" href={WA_EN} target="_blank" rel="noopener" lang="en"><WaIcon />Send a photo on WhatsApp</a>
      <a className="btn btn-wa" href={WA_AR} target="_blank" rel="noopener" lang="ar"><WaIcon />أرسل صورة على واتساب</a>
      <a className={`btn ${light ? 'btn-line' : 'lf-call'}`} href="tel:+971507886019"><T en="Call 050 788 6019" ar="اتصل 050 788 6019" /></a>
    </div>
  );
}

// Fix lines carry a drawn check beside them, never above.
function Fix({ en, ar }) {
  return (
    <p className="lf-fix">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
      <span><T en={en} ar={ar} /></span>
    </p>
  );
}

// 1 on a phone-width screen, 0 otherwise, as a motion value so scroll transforms can read it.
function useNarrow() {
  const narrow = useMotionValue(0);
  useEffect(() => {
    const mq = matchMedia('(max-width: 760px)');
    const set = () => narrow.set(mq.matches ? 1 : 0);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, [narrow]);
  return narrow;
}

// 1 for English (left to right), -1 for Arabic; follows the site's language toggle on #app.
function useDir() {
  const dir = useMotionValue(1);
  useEffect(() => {
    const app = document.getElementById('app');
    if (!app) return;
    const set = () => dir.set(app.dataset.lang === 'ar' ? -1 : 1);
    set();
    const mo = new MutationObserver(set);
    mo.observe(app, { attributes: true, attributeFilter: ['data-lang'] });
    return () => mo.disconnect();
  }, [dir]);
  return dir;
}

// Opacity and lift for step i of n, sharing one pinned stage: each step owns an equal slice of the scroll.
function stepRange(i, n) {
  const a = i / n, b = (i + 1) / n, f = 0.07;
  const input = [], opacity = [], y = [];
  if (i === 0) { input.push(0); opacity.push(1); y.push(0); }
  else { input.push(a - f, a + f); opacity.push(0, 1); y.push(28, 0); }
  if (i === n - 1) { input.push(1); opacity.push(1); y.push(0); }
  else { input.push(b - f, b + f); opacity.push(1, 0); y.push(0, -28); }
  return { input, opacity, y };
}

function Step({ p, i, n, children }) {
  const r = stepRange(i, n);
  const opacity = useTransform(p, r.input, r.opacity);
  const y = useTransform(p, r.input, r.y);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? 'auto' : 'none'));
  return <motion.div className="lf-step" data-m="" style={{ opacity, y, pointerEvents }}>{children}</motion.div>;
}

/* ---------- 1. Opening: the room opens from an inset frame to full-bleed ---------- */
function Opening() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, ...PIN });
  const narrow = useNarrow();
  const clipPath = useTransform([p, narrow], ([v, n]) => {
    const e = 1 - easeOut(clamp01(v / 0.55));
    const top = (n ? 44 : 38) * e, side = (n ? 5 : 11) * e, bottom = (n ? 14 : 6) * e;
    return `inset(${top}% ${side}% ${bottom}% ${side}% round ${18 * e}px)`;
  });
  const scale = useTransform(p, [0, 0.55], [1.16, 1]);
  const headOpacity = useTransform(p, [0.1, 0.36], [1, 0]);
  const headY = useTransform(p, [0, 0.36], [0, -56]);
  const shade = useTransform(p, [0.4, 0.66], [0, 1]);
  const subOpacity = useTransform(p, [0.56, 0.78], [0, 1]);
  const subY = useTransform(p, [0.56, 0.78], [32, 0]);
  const subEvents = useTransform(subOpacity, (o) => (o > 0.5 ? 'auto' : 'none'));
  const cue = useTransform(p, [0, 0.08], [1, 0]);

  return (
    <section className="lf-open" ref={ref} aria-labelledby="lf-title">
      <div className="lf-stage">
        <motion.div className="lf-frame" data-m="" style={{ clipPath }}>
          <Shot name="hero" className="lf-img lf-hero" alt="A Dubai living room with wooden furniture in strong afternoon sun" style={{ scale }} />
          <motion.div className="lf-shade" data-m="" style={{ opacity: shade }} aria-hidden="true" />
        </motion.div>
        <motion.div className="lf-open-head" data-m="" style={{ opacity: headOpacity, y: headY }}>
          <h1 id="lf-title" className="lf-h1"><T en="Dubai is hard on furniture." ar="الحياة في دبي قاسية على الأثاث." /></h1>
        </motion.div>
        <motion.div className="lf-open-sub" data-m="" style={{ opacity: subOpacity, y: subY, pointerEvents: subEvents }}>
          <p className="lf-lead"><T en="Heat, sand, small flats and a move every year or two. Here is what goes wrong in Dubai homes, and how we put it right." ar="حرارة ورمال وشقق صغيرة وانتقال كل سنة أو سنتين. إليك ما يتلف في بيوت دبي، وكيف نصلحه." /></p>
          <Actions />
        </motion.div>
        <motion.p className="lf-cue" data-m="" style={{ opacity: cue }} aria-hidden="true">
          <T en="Scroll" ar="مرّر" />
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </motion.p>
      </div>
    </section>
  );
}

/* ---------- Split: a pinned photo beside a text column that changes from problem to fix ---------- */
function Split({ name, alt, flip, steps }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, ...PIN });
  const scale = useTransform(p, [0, 1], [1.14, 1]);
  return (
    <section className={`lf-split${flip ? ' lf-flip' : ''}`} ref={ref}>
      <div className="lf-stage lf-split-stage">
        <figure className="lf-split-pic"><Shot name={name} alt={alt} sizes="(min-width: 761px) 55vw, 100vw" style={{ scale }} /></figure>
        <div className="lf-split-text">
          {steps.map((s, i) => <Step key={i} p={p} i={i} n={steps.length}>{s}</Step>)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Bleed: a full-screen photo that settles while its text rises in ---------- */
function Bleed({ name, alt, from = 1.32, to = 1, children }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, ...PIN });
  const scale = useTransform(p, [0, 1], [from, to]);
  const shade = useTransform(p, [0.2, 0.45], [0, 1]);
  const opacity = useTransform(p, [0.3, 0.5], [0, 1]);
  const y = useTransform(p, [0.3, 0.5], [40, 0]);
  return (
    <section className="lf-bleed" ref={ref}>
      <div className="lf-stage">
        <Shot name={name} alt={alt} style={{ scale }} />
        <motion.div className="lf-shade lf-shade-low" data-m="" style={{ opacity: shade }} aria-hidden="true" />
        <motion.div className="lf-bleed-text" data-m="" style={{ opacity, y }}>{children}</motion.div>
      </div>
    </section>
  );
}

/* ---------- Strip: the yearly move, as a sideways film strip ---------- */
const FRAMES = [
  { img: 'img/life/move-1536.jpg', set: 'img/life/move-800.jpg 800w, img/life/move-1536.jpg 1536w', alt: 'A flat-pack wardrobe taken apart on moving day, one panel cracked at the screw holes',
    h: ['Flat-pack is not made to travel.', 'الأثاث الجاهز لا يتحمل النقل.'],
    t: ['Screws strip and particleboard cracks when a wardrobe is taken apart and carried to a new place.', 'تتلف البراغي ويتشقق الخشب المضغوط عند فك الخزانة ونقلها.'] },
  { img: 'img/life/moveout-1536.jpg', set: 'img/life/moveout-800.jpg 800w, img/life/moveout-1536.jpg 1536w', alt: 'Drill holes left in a white wall where a TV bracket was removed, keys in a hand',
    h: ['Move-out day decides your deposit.', 'يوم تسليم الشقة يحدد مبلغ التأمين.'],
    t: ['Holes from TV brackets and shelves, a broken hinge, a door that will not close: each one can come out of the deposit.', 'ثقوب حوامل التلفزيون والرفوف، ومفصلة مكسورة، وباب لا يُغلق: كل ذلك قد يُخصم من التأمين.'] },
  { img: 'img/jobs/wardrobe-fitting.jpg', set: null, alt: 'Our carpenter fitting white wardrobes in a Dubai bedroom', real: true,
    h: ['In the new flat, it all goes back up.', 'وفي الشقة الجديدة يعود كل شيء إلى مكانه.'],
    t: ['We take furniture apart, rebuild it in the new place, fix tall units to the wall and do the move-out repairs before the inspection.', 'نفك الأثاث ونركّبه في المكان الجديد ونثبت القطع الطويلة على الجدار، ونصلح ما يلزم قبل فحص التسليم.'] },
];

function Strip() {
  const ref = useRef(null);
  const track = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, ...PIN });
  const dist = useMotionValue(0);
  const dir = useDir();
  // Frames waiting off to the side are clipped, so lazy loading would fetch them only as they slide in.
  const near = useInView(ref, { once: true, margin: '100% 0px' });
  useEffect(() => {
    const t = track.current;
    const set = () => dist.set(Math.max(0, t.scrollWidth - t.clientWidth));
    set();
    const ro = new ResizeObserver(set);
    ro.observe(t);
    ro.observe(t.firstElementChild);
    return () => ro.disconnect();
  }, [dist]);
  const x = useTransform([p, dist, dir], ([v, d, s]) => -s * d * easeOut(clamp01((v - 0.06) / 0.86)));
  return (
    <section className="lf-strip" ref={ref} aria-labelledby="lf-move">
      <div className="lf-stage lf-strip-stage">
        <div className="lf-strip-head wrap">
          <h2 id="lf-move" className="lf-h2"><T en="Then there is the yearly move." ar="ثم يأتي الانتقال السنوي." /></h2>
        </div>
        <div className="lf-track" ref={track}>
          <motion.ol className="lf-reel" data-m="" style={{ x }}>
            {FRAMES.map((f) => (
              <li className="lf-cell" key={f.img}>
                <figure>
                  <img loading={near ? 'eager' : 'lazy'} decoding="async" width="1536" height="1024" alt={f.alt} sizes="(min-width: 761px) 60vw, 84vw" srcSet={f.set || undefined} src={f.img} />
                  {f.real && <figcaption><T en="Real job: wardrobes being fitted" ar="عمل حقيقي: تركيب خزائن" /></figcaption>}
                </figure>
                <h3><T en={f.h[0]} ar={f.h[1]} /></h3>
                <p><T en={f.t[0]} ar={f.t[1]} /></p>
              </li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Reveal: from the overstuffed studio to a real walk-in closet ---------- */
function Reveal() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, ...PIN });
  const narrow = useNarrow();
  const dir = useDir();
  const clipPath = useTransform([p, narrow, dir], ([v, n, s]) => {
    const e = easeOut(clamp01((v - 0.3) / 0.4));
    const start = n ? [36, 30, 36, 30] : [34, 41, 34, 41];
    const end = n ? [3, 5, 47, 5] : s === 1 ? [6, 6, 6, 50] : [6, 50, 6, 6];
    const c = start.map((a, i) => a + (end[i] - a) * e);
    return `inset(${c[0]}% ${c[1]}% ${c[2]}% ${c[3]}% round 18px)`;
  });
  const realOpacity = useTransform(p, [0.24, 0.32], [0, 1]);
  const realScale = useTransform(p, [0.3, 0.75], [1.3, 1]);
  const dim = useTransform(p, [0.24, 0.6], [0, 1]);
  const one = useTransform(p, [0, 0.2, 0.3], [1, 1, 0]);
  const two = useTransform(p, [0.62, 0.78], [0, 1]);
  const twoY = useTransform(p, [0.62, 0.78], [32, 0]);
  const twoEvents = useTransform(two, (o) => (o > 0.5 ? 'auto' : 'none'));
  return (
    <section className="lf-reveal" ref={ref}>
      <div className="lf-stage">
        <Shot name="space" alt="A small studio with an overstuffed wardrobe and clothes piled on a chair and the bed" />
        <motion.div className="lf-shade lf-shade-low" data-m="" style={{ opacity: one }} aria-hidden="true" />
        <motion.div className="lf-shade lf-shade-flat" data-m="" style={{ opacity: dim }} aria-hidden="true" />
        <motion.div className="lf-bleed-text" data-m="" style={{ opacity: one }}>
          <h2 className="lf-h2"><T en="Never enough storage." ar="المساحة لا تكفي أبداً." /></h2>
          <p><T en="Many flats come with one small wardrobe, or none. Clothes end up on chairs, beds and in suitcases." ar="كثير من الشقق تأتي بخزانة صغيرة واحدة أو بلا خزانة. فتنتهي الملابس على الكراسي والأسرّة وفي الحقائب." /></p>
        </motion.div>
        <motion.figure className="lf-real" data-m="" style={{ clipPath, opacity: realOpacity }}>
          <motion.img style={{ scale: realScale }} data-m="" loading="lazy" decoding="async" width="750" height="1000" alt="A walk-in closet with smoked glass doors built by our team in Dubai" src="img/jobs/walkin-smoked-glass.jpg" />
        </motion.figure>
        <motion.div className="lf-reveal-text" data-m="" style={{ opacity: two, y: twoY, pointerEvents: twoEvents }}>
          <h2 className="lf-h2"><T en="So we build to the wall you have." ar="لذلك نبني على مقاس جدارك." /></h2>
          <p><T en="Wardrobes and walk-in closets, measured on site and made in our own workshop in Al Twar." ar="خزائن وغرف ملابس، نأخذ مقاساتها في موقعك ونصنعها في ورشتنا في الطوار." /></p>
          <p className="lf-note"><T en="Photo: a real walk-in closet we built in Dubai." ar="الصورة: غرفة ملابس حقيقية من تنفيذنا في دبي." /></p>
          <a className="btn lf-call" href="#gallery"><T en="See 112 numbered designs" ar="شاهد 112 تصاميم مرقّمة" /></a>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Promises: the workshop's confirmed facts light up one by one ---------- */
const PROMISES = [
  ['A free written quote on WhatsApp, before any work starts.', 'عرض سعر مكتوب ومجاني على واتساب قبل بدء أي عمل.'],
  ['AED 200 minimum per visit, said upfront.', 'الحد الأدنى 200 درهم للزيارة، نقولها من البداية.'],
  ['Same-day visits. Most of Dubai in about two hours.', 'زيارة في اليوم نفسه. نصل إلى معظم دبي خلال ساعتين تقريباً.'],
  ['Branded fittings from Hettich, Blum and Häfele.', 'قطع أصلية من Hettich و Blum و Häfele.'],
  ['A workmanship warranty on the job.', 'ضمان على جودة العمل.'],
  ['Our own workshop in Al Twar, led by a Master Carpenter with 30+ years at the bench.', 'ورشتنا الخاصة في الطوار، يقودها معلّم نجارة بخبرة تزيد على 30 عاماً.'],
];

function Pledge({ p, i, n, en, ar }) {
  const a = 0.05 + (i / n) * 0.8;
  const opacity = useTransform(p, [a, a + 0.1], [0.2, 1]);
  return <motion.li data-m="" style={{ opacity }}><T en={en} ar={ar} /></motion.li>;
}

function Promises() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, ...PIN });
  return (
    <section className="lf-prom" ref={ref} aria-labelledby="lf-prom-h">
      <div className="lf-stage lf-prom-stage">
        <div className="wrap">
          <h2 id="lf-prom-h" className="lf-h2"><T en="What we promise instead." ar="وهذا ما نعدك به بدلاً من ذلك." /></h2>
          <ul className="lf-prom-list">
            {PROMISES.map(([en, ar], i) => <Pledge key={i} p={p} i={i} n={PROMISES.length} en={en} ar={ar} />)}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- Close ---------- */
const REAL = [
  ['fluted-entrance', 'A fluted wooden entrance wall', 'Fluted entrance wall', 'جدار مدخل مضلّع'],
  ['marble-tv-wall', 'A TV wall with marble and wood', 'TV wall with marble', 'جدار تلفزيون مع رخام'],
  ['floating-vanity', 'A floating bathroom vanity', 'Floating vanity', 'وحدة مغسلة معلّقة'],
];

function Close() {
  return (
    <section className="lf-close" aria-labelledby="lf-close-h">
      <div className="wrap lf-close-wrap">
        <div className="lf-close-text">
          <h2 id="lf-close-h" className="lf-h2"><T en="Send a photo. We'll tell you what it takes." ar="أرسل صورة، ونخبرك بما يلزم." /></h2>
          <p><T en="WhatsApp a photo of the problem and your area. We reply with a free written quote, in English or Arabic." ar="أرسل على واتساب صورة المشكلة ومنطقتك، ونرد بعرض سعر مكتوب ومجاني بالعربية أو الإنجليزية." /></p>
          <Actions light />
          <a className="lf-back" href="#top"><T en="Back to home" ar="العودة للرئيسية" /></a>
        </div>
        <ul className="lf-jobs">
          {REAL.map(([f, alt, en, ar]) => (
            <li key={f}>
              <figure>
                <img loading="lazy" decoding="async" width="750" height="1000" alt={alt} src={`img/jobs/${f}.jpg`} />
                <figcaption><T en={`Real job: ${en.toLowerCase()}`} ar={`عمل حقيقي: ${ar}`} /></figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function B14Life() {
  // Pinned stages sit right under the sticky header, whatever height it has on this screen.
  useEffect(() => {
    const header = document.querySelector('header');
    const page = document.getElementById('lifepage');
    if (!header || !page) return;
    const set = () => page.style.setProperty('--lf-top', `${header.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  return (
    <main id="lifepage" className="lf" hidden={true}>
      <Opening />
      <Split
        name="heat"
        alt="A hand pushing a bedroom door that has swollen and sticks in its frame"
        steps={[
          <>
            <h2 className="lf-h2"><T en="In summer, doors swell." ar="في الصيف، تنتفخ الأبواب." /></h2>
            <p><T en="Outside it passes 45°C with sticky humidity; inside the AC runs day and night. Wood takes in moisture and moves, so doors stick, drawers jam and veneer starts to lift." ar="في الخارج تتجاوز الحرارة 45 درجة مع رطوبة عالية، وفي الداخل يعمل المكيّف ليلاً ونهاراً. يمتص الخشب الرطوبة ويتحرك، فتعلق الأبواب وتتعطل الأدراج ويبدأ القشر بالانفصال." /></p>
          </>,
          <>
            <h2 className="lf-h2"><T en="We plane it, rehang it and seal it." ar="نسوّيه ونعيد تركيبه ونعزله." /></h2>
            <Fix en="Take the swelling off the edge so it closes again." ar="نزيل الانتفاخ من الحافة ليُغلق الباب من جديد." />
            <Fix en="Reset the hinges so the gap is even all round." ar="نضبط المفصلات ليصبح الفراغ متساوياً من كل الجهات." />
            <Fix en="Seal the bare wood so it moves less next summer." ar="نعزل الخشب المكشوف ليقل تمدده في الصيف القادم." />
          </>,
        ]}
      />
      <Bleed name="sand" alt="Fine sand packed into the track of a sliding wardrobe door, jamming a roller">
        <h2 className="lf-h2"><T en="Fine sand gets into everything." ar="الرمل الناعم يدخل في كل شيء." /></h2>
        <p><T en="It grinds in sliding wardrobe tracks and drawer runners until doors stick or jump off." ar="يحتك في مجاري الخزائن المنزلقة وسكك الأدراج حتى تعلق الأبواب أو تخرج من مكانها." /></p>
        <Fix en="We clean or replace the tracks and fit soft-close runners from Blum, Hettich and Häfele." ar="ننظف المجاري أو نستبدلها ونركّب سككاً بإغلاق هادئ من Blum و Hettich و Häfele." />
      </Bleed>
      <Strip />
      <Reveal />
      <Split
        name="sun"
        flip
        alt="A sun-bleached wooden pergola with cracked slats in a villa garden"
        steps={[
          <>
            <h2 className="lf-h2"><T en="The sun is hard on outdoor wood." ar="الشمس قاسية على الخشب في الخارج." /></h2>
            <p><T en="After a few summers, pergolas and fences turn grey, split and work loose." ar="بعد بضعة مواسم صيف، تبهت المظلات والأسوار وتتشقق وترتخي." /></p>
          </>,
          <>
            <h2 className="lf-h2"><T en="Repaired, refinished or built new." ar="نصلحها أو نجدد طلاءها أو نبنيها من جديد." /></h2>
            <Fix en="Loose beams re-fixed and split slats replaced." ar="نعيد تثبيت العوارض المرتخية ونستبدل الألواح المتشققة." />
            <Fix en="Sanded and sealed against the sun." ar="نصنفرها ونعزلها ضد الشمس." />
            <Fix en="New pergolas and fences in wood, aluminium or composite." ar="مظلات وأسوار جديدة من الخشب أو الألمنيوم أو الخشب المركّب." />
          </>,
        ]}
      />
      <Bleed name="wait" alt="A resident waiting on their phone in the evening beside a kitchen cabinet door hanging off its hinge" from={1} to={1.1}>
        <h2 className="lf-h2"><T en="And the carpenter who never came." ar="والنجار الذي لم يأتِ أبداً." /></h2>
        <p><T en="No-shows, vague prices and a different person every time." ar="مواعيد لا يلتزم بها أحد، وأسعار غير واضحة، وشخص مختلف في كل مرة." /></p>
      </Bleed>
      <Promises />
      <Close />
    </main>
  );
}
