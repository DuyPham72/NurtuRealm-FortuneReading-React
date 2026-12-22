import type { ReactNode } from 'react';
import { t } from '../services/i18n';
import { Picto } from '../components/Pictos';
import { Fold } from '../components/Readings';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** The five studies as "what people met → what the study saw", each with its limit in view.
 *  `link`: only an association was found, so the boxes are joined by the words “goes with”, never by an arrow. */
const STUDIES: { icon: string; from: string; to: string; limit: string; link?: boolean }[] = [
  { icon: 'loi', from: t('Chỉ nghe nói một tín hiệu có thể đi kèm điện giật', 'Only told that a signal might come with an electric shock'), to: t('Có phản ứng sợ đo được', 'A measurable fear response'), limit: t('Tác động ngắn hạn của lời nói, không phải bằng chứng chiêm tinh đúng.', 'A short-term effect of words, not evidence that astrology works.') },
  { icon: 'gio', from: t('Chờ điều khó chịu mà không biết khi nào nó đến', 'Waiting for something unpleasant without knowing when'), to: t('Căng thẳng hơn khi có đồng hồ đếm ngược', 'More stress than with a countdown'), limit: t('Một thí nghiệm với 99 người trẻ.', 'One experiment with 99 young adults.') },
  { icon: 'loi', from: t('Được báo rằng viên thuốc sẽ làm đau hơn', 'Told that a pill would make pain worse'), to: t('Thấy đau hơn, dù thuốc không có hoạt chất', 'Felt more pain, though the pill had no active ingredient'), limit: t('Thí nghiệm nhỏ về cơn đau ngắn hạn; không có nghĩa là lời đoán xấu làm bạn mắc bệnh.', 'A small study of short-term pain; it does not mean a bad prediction can make you ill.') },
  { icon: 'lich', link: true, from: t('Đang trong “năm tuổi”, năm bị coi là xui', 'In their own zodiac year, thought to be unlucky'), to: t('Chi tiêu ít hơn, bi quan hơn', 'Spent less, were more pessimistic'), limit: t('Nghiên cứu ở Trung Quốc. Đây là mối liên hệ, chưa chắc là nguyên nhân.', 'Studies in China. This is a link, not proof of cause.') },
  { icon: 'loi', from: t('Lời đoán không nói rõ thời điểm', 'A prediction that gives no time'), to: t('Nhớ những lần khớp nhiều hơn lần không khớp', 'The hits are remembered better than the misses'), limit: t('Vì vậy cảm giác “linh” không phải là bằng chứng.', 'So the feeling that “it came true” is not evidence.') },
];
export function Study({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  const s = STUDIES[n - 1]!;
  return (
    <section className="card study">
      <h3>{n}. {title}</h3>
      <div className="study-pair">
        <p><Picto name={s.icon} />{s.from}</p>
        {s.link ? <span className="study-link" aria-hidden="true">{t('đi cùng', 'goes with')}</span> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M14 6l6 6-6 6" {...line} /></svg>}
        <p><span className="visually-hidden">{s.link ? t('đi cùng với: ', 'went along with: ') : t('thì thấy: ', 'was followed by: ')}</span><b>{s.to}</b></p>
      </div>
      <p className="study-limit">{s.limit}</p>
      <Fold title={t('Đọc kỹ', 'Read in full')}>{children}</Fold>
    </section>
  );
}

/** One rule of the app: a "no" or a "still" mark, the rule itself, and its reason on demand. `keep` stays in view. */
export function Rule({ no = false, title, keep, children }: { no?: boolean; title: string; keep?: string; children: ReactNode }) {
  return (
    <li>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={`M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z${no ? 'M5.6 5.6l12.8 12.8' : 'M8 12.4l2.8 2.8L16 9.6'}`} {...line} /></svg>
      <div><Fold title={title}><p>{children}</p></Fold>{keep && <p className="study-limit">{keep}</p>}</div>
    </li>
  );
}

/** What each engine was compared with. Plain numbers on purpose: bars would read as a ranking of reliability. */
export function CheckTable() {
  const rows: [string, string, string][] = [
    [t('Bản đồ sao', 'Natal chart'), t('Swiss Ephemeris (phần mềm thiên văn)', 'Swiss Ephemeris (astronomy software)'), '17'],
    [t('Tử Vi: từng sao', 'Purple Star: every star'), 'tuvi.cohoc.net', '40'],
    [t('Tử Vi: can cung, lưu niên', 'Purple Star: stems, annual chart'), 'iztro', '399'],
    [t('Bát Tự', 'BaZi'), 'lunar-javascript, tyme4py', t('1.320', '1,320')],
    [t('Ma Trận Định Mệnh', 'Destiny Matrix'), 'bandosao.me', '13'],
    [t('Thần số học', 'Numerology'), t('Mỗi chỉ số hiện đủ các bước cộng để bạn tự kiểm tra', 'Every number shows its steps, so you can check it yourself'), '–'],
  ];
  return (
    <>
      <table className="data">
        <caption className="visually-hidden">{t('Nguồn đối chiếu và số lá số đã so cho từng hệ thống', 'Reference source and number of charts compared for each system')}</caption>
        <thead><tr><th scope="col">{t('Hệ thống', 'System')}</th><th scope="col">{t('Đối chiếu với', 'Checked against')}</th><th scope="col" className="num">{t('Đã so', 'Compared')}</th></tr></thead>
        <tbody>{rows.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td className="num">{c}</td></tr>)}</tbody>
      </table>
      <p>{t('Cột cuối là số lá số đã so. Tử Vi, Bát Tự và Ma Trận khớp ở mọi lá số; vị trí hành tinh lệch chưa tới 0,3 phút góc (một độ có 60 phút góc).', 'The last column is the number of charts compared. Purple Star, BaZi and the Destiny Matrix matched on every one; planet positions differed by less than 0.3 arcminutes (a degree has 60).')}</p>
      <p>{t('Đây là kiểm tra phép tính có đúng quy tắc, không phải kiểm tra lời đoán đúng hay sai.', 'This checks that the calculation follows the rules, not whether any prediction is right.')}</p>
    </>
  );
}
