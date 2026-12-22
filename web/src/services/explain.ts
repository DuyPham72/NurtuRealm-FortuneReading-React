// "Cái này nghĩa là gì?": one plain line for each thing a first-time reader meets in the tables and charts.
// Shown right where the item stands (the folded guides in guides.ts explain the ideas behind a whole chart).
import { t } from './i18n';

/** The seven chakras, crown to root (the order of the matrix table), then the table's total row. */
export const CHAKRA_ABOUT: { name: string; about: string; word?: string }[] = [
  { name: t('Đỉnh đầu', 'Crown'), about: t('Ý nghĩa sống: điều bạn tin, và cảm giác mình thuộc về một điều lớn hơn.', 'Meaning: what you believe in, and the feeling of being part of something bigger.'), word: t('nghìn cánh sen', 'thousand petals') },
  { name: t('Con mắt thứ ba', 'Third eye'), about: t('Cái nhìn bên trong: trực giác, trí tưởng tượng và khả năng thấy bức tranh chung.', 'Inner sight: intuition, imagination and seeing the big picture.'), word: t('mệnh lệnh, lời chỉ dạy của người thầy', 'command, the word of the teacher') },
  { name: t('Cổ họng', 'Throat'), about: t('Tiếng nói: cách bạn nói ra điều mình nghĩ, lắng nghe và thể hiện bản thân.', 'Your voice: how you say what you think, listen and express yourself.'), word: t('thanh khiết', 'very pure') },
  { name: t('Trái tim', 'Heart'), about: t('Yêu thương: cách bạn cho đi, đón nhận và đồng cảm với người khác.', 'Love: how you give, receive and feel for others.'), word: t('âm thanh không do va chạm mà có', 'sound made without striking') },
  { name: t('Bụng trên', 'Solar plexus'), about: t('Ý chí: sự tự tin, khả năng quyết định và đi đến cùng một việc. Hai số đầu của hàng này luôn bằng nhau, vì đây là chỗ hai trục của ma trận cắt nhau.', 'Will: confidence, making decisions and finishing what you start. The first two numbers of this row are always the same, because the two axes of the matrix cross here.'), word: t('thành phố ngọc', 'city of jewels') },
  { name: t('Bụng dưới', 'Sacral'), about: t('Niềm vui: cảm xúc, sự sáng tạo và những điều khiến bạn thấy sống động.', 'Joy: feelings, creativity and the things that make you feel alive.'), word: t('nơi ở của chính mình', 'one’s own place') },
  { name: t('Gốc', 'Root'), about: t('Nền móng: cảm giác an toàn, sự vững vàng và niềm tin rằng mình có chỗ dựa.', 'Foundation: feeling safe, being steady and trusting that you have solid ground under you.'), word: t('gốc rễ nâng đỡ', 'root support') },
  { name: t('Tổng (rút gọn)', 'Total (reduced)'), about: t('Cộng riêng từng cột rồi rút về số từ 1 đến 22. Ba số này tóm tắt chung cả bảy hàng.', 'Each column is added up on its own and reduced to 1–22. These three numbers sum up all seven rows.') },
];
/** The three columns of the chakra table. */
export const CHAKRA_COLS = {
  physics: t('mặt bên ngoài, gồm cơ thể và những việc bạn làm', 'the outer side: your body and what you do'),
  energy: t('mặt bên trong, gồm niềm tin, suy nghĩ và điều tiếp sức cho bạn', 'the inner side: your beliefs, your thoughts and what gives you strength'),
  emotions: t('cảm xúc khi hai mặt trên gặp nhau (tổng của hai số)', 'the feeling when the two meet (the sum of both numbers)'),
};

/** Where the chakras, their meanings and the three columns come from (sources: README, "Where the Chakra Table Comes From"). */
export const CHAKRA_ORIGIN: [string, string][] = [
  [t('Luân xa', 'The chakras'), t('Tiếng Phạn là cakra, nghĩa là bánh xe. Luân xa bắt nguồn từ Mật tông và yoga Ấn Độ, dùng khi thiền và tụng chú. Sách cổ đếm bốn, năm, sáu hay nhiều hơn, tuỳ truyền thống; bộ bảy là bộ được biết đến nhiều nhất.', 'The Sanskrit word cakra means wheel. Chakras come from Indian tantra and yoga, where they were used in meditation and chanting. Old texts count four, five, six or more, depending on the tradition; the set of seven is the best known.')],
  [t('Ý nghĩa của từng luân xa', 'The meaning of each one'), t('Sách cổ cũng gắn phẩm chất cho luân xa, nhưng khác bây giờ. Những chủ đề như an toàn, yêu thương, tiếng nói chủ yếu hình thành ở phương Tây vào thế kỷ 20, có phần đóng góp của các bậc thầy Ấn Độ.', 'Old texts also link qualities to the chakras, but not the ones used now. Themes such as safety, love and voice were put together mostly in the West in the 20th century, partly from Indian teachers.')],
  [t('Ba cột số', 'The three columns'), t('Đây là phần riêng của Ma Trận Định Mệnh, một phương pháp hiện đại từ nước Nga, không có trong sách cổ về luân xa. Các trường phái giải thích ba cột hơi khác nhau; NurtuRealm chọn cách hiểu chung nhất.', 'They belong to the Destiny Matrix, a modern method from Russia, and are not in the old chakra texts. Schools explain the columns a little differently; NurtuRealm uses the reading most of them share.')],
];

/** What each row of the matrix points table and of the love/money table stands for. */
export const MATRIX_POINT_ABOUT = {
  A: t('Cách bạn nhìn chính mình.', 'How you see yourself.'),
  B: t('Cách người khác thấy bạn, và năng khiếu, trực giác của bạn.', 'How others see you, and your gifts and intuition.'),
  C: t('Bài học về vật chất: thái độ của bạn với tiền bạc và tài sản.', 'The lesson of practical life: your attitude to money and belongings.'),
  D: t('Bài học chính bạn rèn dần theo năm tháng.', 'The main lesson you work on over the years.'),
  E: t('Con người cốt lõi, nơi mọi phần khác gặp nhau.', 'Your core, where every other part meets.'),
  tail: t('Ba số ở cánh dưới, đọc từ ngoài vào: thói quen cũ nên nhận ra và đổi dần.', 'Three numbers on the lower arm, read from the outside in: old habits to notice and slowly change.'),
  personal: t('Điều bạn tìm kiếm cho chính mình.', 'What you look for, for yourself.'),
  social: t('Điều bạn mang lại cho gia đình và mọi người.', 'What you bring to your family and to others.'),
  spiritual: t('Hướng đi lâu dài, khi hai mục đích trên hoà làm một.', 'The long road, when the two purposes above join.'),
  lovePast: t('Cách bạn bước vào một mối quan hệ, và kiểu quan hệ hay lặp lại.', 'How you enter a relationship, and the pattern that tends to repeat.'),
  loveNow: t('Phẩm chất của người hợp với bạn (dưới dấu ♥).', 'The qualities of someone who suits you (under the ♥).'),
  loveFuture: t('Điểm trái tim: nơi tình yêu và tiền bạc gặp nhau.', 'The heart point: where love and money meet.'),
  moneyBase: t('Thái độ sẵn có của bạn với công việc và tiền bạc.', 'Your natural attitude to work and money.'),
  moneyChannel: t('Cách kiếm tiền khiến bạn thấy trôi chảy nhất.', 'The way of earning that flows best for you.'),
  moneyFlow: t('Thói quen chi tiêu của bạn.', 'Your spending habits.'),
  moneyBlock: t('Cũng là điểm trái tim: chỗ dễ vướng khi cân giữa tiền bạc và tình cảm.', 'Also the heart point: where you may get stuck between money and love.'),
  moneyGrowth: t('Quan điểm về tiền bạc và nghề nghiệp chính (dưới dấu $).', 'Your views on money and your main work (under the $).'),
};

/** The twelve houses of the Western chart, house 1 first. */
export const HOUSES = [
  t('bản thân, vẻ ngoài', 'yourself, how you come across'), t('nguồn lực, điều bạn coi trọng', 'resources, what you value'), t('trò chuyện, học hỏi, anh chị em', 'talking, learning, brothers and sisters'),
  t('gia đình, nhà cửa, gốc rễ', 'family, home, roots'), t('niềm vui, sáng tạo, con cái', 'fun, creativity, children'), t('việc hằng ngày, thói quen', 'daily work, habits'),
  t('người bạn đời, đối tác', 'your partner, partnerships'), t('điều dùng chung, thay đổi sâu', 'shared things, deep change'), t('học rộng, đi xa, niềm tin', 'wider learning, far travel, beliefs'),
  t('sự nghiệp, hình ảnh xã hội', 'career, public image'), t('bạn bè, cộng đồng, ước mơ', 'friends, community, hopes'), t('thế giới bên trong, sự riêng tư', 'your inner world, privacy'),
];

/** What each aspect means for the two parts it joins. */
export const ASPECT_ABOUT: Record<string, string> = {
  conjunction: t('hai phần hoà làm một, luôn lên tiếng cùng nhau', 'the two parts act as one'),
  opposition: t('hai phần ở hai đầu, cần tìm điểm cân bằng', 'the two parts sit at opposite ends and need balance'),
  trine: t('hai phần phối hợp tự nhiên, như năng khiếu sẵn có', 'the two parts work together naturally, like a gift'),
  square: t('hai phần va nhau, thúc bạn thay đổi và hành động', 'the two parts rub against each other and push you to act'),
  sextile: t('hai phần hợp tác tốt khi bạn chủ động', 'the two parts help each other when you take the first step'),
  quincunx: t('hai phần khó hiểu nhau, cần điều chỉnh dần', 'the two parts do not understand each other well and adjust slowly'),
  semisextile: t('hai phần hỗ trợ nhau nhẹ nhàng', 'the two parts support each other lightly'),
};

/** What each of the five elements stands for in BaZi. */
export const ELEMENT_ABOUT: Record<string, string> = {
  Mộc: t('phát triển, học hỏi, lên kế hoạch', 'growth, learning, planning'), Hỏa: t('nhiệt huyết, niềm vui, kết nối', 'enthusiasm, joy, connection'), Thổ: t('ổn định, đáng tin cậy', 'stability, being reliable'),
  Kim: t('nguyên tắc, dứt khoát, gọn gàng', 'principles, clear decisions, order'), Thủy: t('hiểu biết, linh hoạt, lắng nghe', 'wisdom, flexibility, listening'),
};

/** What each kind of BaZi relation means. */
export const RELATION_ABOUT: Record<string, string> = {
  'Thiên can ngũ hợp': t('Hai can hút nhau và hỗ trợ nhau.', 'Two stems attract and support each other.'), 'Lục hợp': t('Hai chi gắn bó thành đôi, dễ hoà hợp.', 'Two branches form a pair and get on well.'),
  'Tam hợp': t('Ba chi cùng chung một hướng, tạo sức mạnh lớn.', 'Three branches share one direction and make a strong team.'), 'Bán hợp': t('Hai trong ba chi của một nhóm: có chung hướng, sức vừa phải.', 'Two of a group of three: a shared direction, with medium strength.'),
  'Tam hội': t('Ba chi cùng một mùa, làm hành ấy mạnh hẳn lên.', 'Three branches of one season make that element much stronger.'),
  'Thiên can tương xung': t('Hai can kéo về hai phía, cần dung hoà.', 'Two stems pull in different directions and need a middle way.'), 'Lục xung': t('Hai chi đối nhau: nhiều chuyển động, dễ có thay đổi.', 'Two opposite branches: a lot of movement and change.'),
  'Tương hình': t('Hai chi cọ xát, nhắc bạn kiên nhẫn và nói rõ với nhau.', 'Two branches rub against each other: be patient and speak clearly.'), 'Tam hình': t('Ba chi cọ xát lẫn nhau, nhắc bạn kiên nhẫn hơn.', 'Three branches rub against each other: a reminder to be patient.'),
  'Tự hình': t('Cùng một chi lặp lại: dễ tự khó với chính mình.', 'The same branch twice: you may be hard on yourself.'), 'Lục hại': t('Hai chi khó hiểu ý nhau, nên hỏi lại cho rõ.', 'Two branches misread each other: it helps to ask again.'),
  'Tương phá': t('Hai chi làm lỏng nhau, việc nên được giữ đều tay.', 'Two branches loosen each other: keep a steady hand.'),
};
export const PILLAR_AREA: Record<string, string> = { year: t('gốc gác, gia đình lớn', 'roots and wider family'), month: t('cha mẹ, học tập, công việc', 'parents, study and work'), day: t('chính bạn và bạn đời', 'you and your partner'), hour: t('con cái, ước mơ', 'children and dreams') };

/** Nạp âm names in everyday words (Vietnamese only; the English chart already shows the meaning as the name). */
export const NAYIN_ABOUT: Record<string, string> = {
  'Hải Trung Kim': 'vàng trong biển', 'Lư Trung Hỏa': 'lửa trong lò', 'Đại Lâm Mộc': 'cây rừng lớn', 'Lộ Bàng Thổ': 'đất ven đường', 'Kiếm Phong Kim': 'vàng mũi kiếm', 'Sơn Đầu Hỏa': 'lửa trên núi',
  'Giản Hạ Thủy': 'nước khe suối', 'Thành Đầu Thổ': 'đất trên thành', 'Bạch Lạp Kim': 'vàng trong sáp', 'Dương Liễu Mộc': 'gỗ cây liễu', 'Tuyền Trung Thủy': 'nước trong suối', 'Ốc Thượng Thổ': 'đất mái nhà',
  'Tích Lịch Hỏa': 'lửa sấm sét', 'Tùng Bách Mộc': 'gỗ cây tùng', 'Trường Lưu Thủy': 'nước sông dài', 'Sa Trung Kim': 'vàng trong cát', 'Sơn Hạ Hỏa': 'lửa dưới núi', 'Bình Địa Mộc': 'cây đồng bằng',
  'Bích Thượng Thổ': 'đất trên vách', 'Kim Bạch Kim': 'vàng lá', 'Phú Đăng Hỏa': 'lửa đèn dầu', 'Thiên Hà Thủy': 'nước trên trời', 'Đại Trạch Thổ': 'đất đường lớn', 'Thoa Xuyến Kim': 'vàng trang sức',
  'Tang Đố Mộc': 'gỗ cây dâu', 'Đại Khê Thủy': 'nước khe lớn', 'Sa Trung Thổ': 'đất pha cát', 'Thiên Thượng Hỏa': 'lửa trên trời', 'Thạch Lựu Mộc': 'gỗ cây lựu', 'Đại Hải Thủy': 'nước biển lớn',
};
