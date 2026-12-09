// A slow scrolling band of the shop's own categories (same names and translations as the catalog).
const WORDS = [
  ['Wardrobes & Walk-in Closets', 'خزائن الملابس وغرف الملابس'],
  ['TV Units & Feature Walls', 'وحدات التلفزيون والجدران الديكورية'],
  ['Kitchens', 'المطابخ'],
  ['Vanities, Dressing & Study Units', 'المغاسل والتسريحات ومكاتب الدراسة'],
  ['Wall Paneling & Under-Stair Storage', 'تكسيات الجدران وخزائن تحت الدرج'],
  ['Custom Furniture', 'أثاث حسب الطلب'],
  ['Wood Flooring', 'الأرضيات الخشبية'],
  ['Same-day visits', 'زيارات في نفس اليوم'],
];

function Row({ hidden }) {
  return (
    <div className="xp-mq-row" aria-hidden={hidden || undefined}>
      {WORDS.map(([en, ar]) => (
        <span className="xp-mq-item" key={en}>
          <span lang="en">{en}</span>
          <span lang="ar">{ar}</span>
          <i aria-hidden="true">◆</i>
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <div className="xp-mq" aria-hidden="true">
      <div className="xp-mq-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
