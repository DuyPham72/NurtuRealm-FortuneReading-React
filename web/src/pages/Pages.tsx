import { LANG } from '../services/i18n';
import { MethodPageEn, ReliabilityPageEn } from './PagesEn';
export { PrivacyPage } from './Privacy';
import { Sources } from './Sources';
import { CheckTable, Rule, Study } from './Figures';
import { Fold } from '../components/Readings';

export const MethodPage = () => (LANG === 'en' ? <MethodPageEn /> : <MethodPageVi />);
export const ReliabilityPage = () => (LANG === 'en' ? <ReliabilityPageEn /> : <ReliabilityPageVi />);

function MethodPageVi() {
  return (
    <main className="page">
      <article className="prose">
        <h1>Phương pháp</h1>
        <p>NurtuRealm tính mọi thứ ngay trên trình duyệt, bằng các quy tắc cố định: cùng một thông tin sinh luôn cho cùng một kết quả. Tab của mỗi hệ thống có hộp “Cách tính” ghi rõ quy tắc đã dùng cho lá số của bạn.</p>

        <h2>Thời gian và âm lịch</h2>
        <p>Âm lịch theo quy tắc của Hồ Ngọc Đức. Giờ sinh theo múi giờ của Việt Nam ở từng thời kỳ.</p>
        <Fold title="Quy tắc chi tiết">
        <ul>
          <li>Âm lịch tính theo quy tắc của Hồ Ngọc Đức: tháng bắt đầu vào ngày có trăng mới; tháng 11 là tháng chứa Đông chí; năm có 13 tháng thì tháng đầu tiên không có trung khí là tháng nhuận. Thời điểm trăng mới và tiết khí lấy từ thư viện thiên văn astronomy-engine, nên đúng cho mọi năm trong khoảng 1800–2300.</li>
          <li>Việt Nam dùng kinh tuyến 105°Đ (UTC+7) từ năm 1968; trước đó, và ở miền Nam đến tháng 6/1975, âm lịch tính theo UTC+8. Vì vậy Tết Mậu Thân 1968 là 29/1 ở miền Bắc và 30/1 ở miền Nam. Bạn có thể tự chọn lịch trong Tuỳ chọn nâng cao.</li>
          <li>Giờ địa phương ở Việt Nam theo cơ sở dữ liệu múi giờ IANA (tzdb): miền Nam dùng UTC+8 từ 1960 đến 13/6/1975; miền Bắc dùng UTC+7 từ tháng 10/1954. Người sinh ở Việt Nam trong 1945–1975 sẽ có cảnh báo để kiểm tra; nếu nơi sinh gần vĩ tuyến 17 (1954–1975), ứng dụng sẽ nhắc bạn chọn miền Bắc hay miền Nam.</li>
          <li>Giờ mặt trời thật (tắt theo mặc định) = giờ địa phương + hiệu chỉnh kinh độ + phương trình thời gian. Giờ 23:00–23:59 mặc định tính sang ngày hôm sau.</li>
        </ul>
        </Fold>

        <h2>Đã đối chiếu với gì</h2>
        <CheckTable />

        <h2>Bản đồ sao</h2>
        <p>Hoàng đạo nhiệt đới; vị trí hành tinh tính bằng astronomy-engine.</p>
        <Fold title="Quy tắc chi tiết">
          <ul>
            <li>Hoàng đạo nhiệt đới, địa tâm, vị trí biểu kiến.</li>
            <li>Hành tinh tính bằng astronomy-engine; khi kiểm thử với Swiss Ephemeris trên 17 lá số, sai lệch lớn nhất dưới 0,3′ (Mặt Trăng 0,06′).</li>
            <li>Cung Mọc, MC và nhà Placidus tính trực tiếp; ở vĩ độ trên khoảng 66° Placidus không xác định nên dùng Whole Sign.</li>
            <li>Vị thế (Miếu, Vượng, Tù, Hãm) theo bảng cổ điển cho bảy hành tinh truyền thống; Thiên Vương, Hải Vương, Diêm Vương chỉ có Miếu và Tù theo chủ tinh hiện đại.</li>
            <li>Chủ tinh các nhà ghi cả chủ cổ điển và hiện đại.</li>
          </ul>
        </Fold>

        <h2>Tử Vi</h2>
        <p>Trường phái Việt Nam, theo dự án mã nguồn mở lasotuvi, có sửa ba chỗ sai so với câu phú.</p>
        <Fold title="Quy tắc chi tiết">
          <ul>
            <li>Trường phái Việt Nam.</li>
            <li>Quy tắc an sao chuyển từ dự án mã nguồn mở lasotuvi (theo cụ Thiên Lương), sửa ba chỗ sai so với câu phú (Thai và Dưỡng, Hỏa Linh năm Tỵ Dậu Sửu, Phá Toái), rồi đối chiếu từng sao với 40 lá số của tuvi.cohoc.net.</li>
            <li>Một số điểm các trường phái khác nhau được để thành tuỳ chọn: Tứ Hóa năm Canh và Nhâm, cách an Khôi Việt, cách tính tháng nhuận.</li>
            <li>Âm lịch đầu vào luôn là âm lịch Việt Nam.</li>
            <li>Can của 12 cung tính theo Ngũ Hổ Độn; lưu niên gồm Lưu Thái Tuế, Lưu Lộc Tồn, Lưu Kình Dương, Lưu Đà La, Lưu Thiên Mã và Lưu Tứ Hóa theo can năm.</li>
            <li>Can cung và lưu niên khớp với iztro trên 399 lá số.</li>
          </ul>
        </Fold>

        <h2>Bát Tự</h2>
        <p>Trường phái Tử Bình. Cách đếm ngũ hành, chấm điểm vượng/nhược và gợi ý hành cân bằng là cách đơn giản hoá của NurtuRealm, không lấy từ một sách cổ cụ thể.</p>
        <Fold title="Quy tắc chi tiết">
          <ul>
            <li>Trường phái Tử Bình (Tứ Trụ).</li>
            <li>Trụ năm đổi tại Lập Xuân, trụ tháng đổi tại các tiết đầu tháng, theo thời điểm thiên văn tuyệt đối tính bằng astronomy-engine.</li>
            <li>Trụ ngày và trụ giờ theo giờ tại nơi sinh.</li>
            <li>Bảng tàng can và cách tính tuổi khởi đại vận (3 ngày = 1 năm) giống thư viện mã nguồn mở lunar-javascript.</li>
            <li>Trên 1.320 lá số (ngẫu nhiên 1901–2099, sát giờ giao tiết và quanh nửa đêm), tứ trụ, thập thần, tàng can và đại vận khớp với lunar-javascript và tyme4py; trụ năm và trụ tháng khớp với vị trí Mặt Trời tính độc lập bằng PyEphem.</li>
            <li>Thập nhị trường sinh, không vong, thiên can ngũ hợp, lục hợp, lục xung và lục hại khớp với tyme4py và lunar-javascript; tam hợp, tam hội, tam hình và tương phá theo bảng cổ điển.</li>
            <li>Cách đếm ngũ hành, chấm điểm vượng/nhược và gợi ý hành cân bằng là cách đơn giản hoá của NurtuRealm, không lấy từ một sách cổ cụ thể, và được ghi rõ trong hộp “Cách tính”; các trường phái chấm điểm khác nhau.</li>
          </ul>
        </Fold>

        <h2>Thần số học</h2>
        <p>Hệ Pythagoras (A=1 … I=9); tên tiếng Việt được bỏ dấu.</p>
        <Fold title="Quy tắc chi tiết">
          <ul>
            <li>Hệ Pythagoras (A=1 … I=9).</li>
            <li>Tên tiếng Việt được bỏ dấu và đổi đ thành d.</li>
            <li>Số Đường đời cộng tất cả chữ số của ngày sinh; nguyên âm theo tiếng Việt (a, ă, â, e, ê, i, o, ô, ơ, u, ư, y; sau khi bỏ dấu là A, E, I, O, U, Y), nên chữ Y luôn là nguyên âm, như trong DUY, NGUYỄN, THÙY; các chữ còn lại là phụ âm.</li>
            <li>Với các số tính từ tên, mỗi phần của tên được cộng và rút về một chữ số, rồi mới cộng các phần với nhau; số Master 11, 22, 33 chỉ giữ ở tổng cuối.</li>
            <li>Số Thái độ là ngày cộng tháng sinh, rút về 1–9; số Trưởng thành là Đường đời cộng Sứ mệnh, mỗi số lấy một chữ số.</li>
            <li>Khi Đường đời, Sứ mệnh, Linh hồn, Nhân cách hoặc Ngày sinh đi qua 13, 14, 16 hoặc 19, NurtuRealm ghi dạng 19/1 và nêu số nợ nghiệp.</li>
            <li>Mỗi chỉ số hiển thị đủ các bước cộng.</li>
            <li>Biểu đồ tên đặt từng chữ cái vào ô theo giá trị của nó; biểu đồ tổng hợp gộp ngày sinh và tên.</li>
            <li>Bốn đỉnh cao: tháng + ngày, ngày + năm, đỉnh 1 + đỉnh 2, tháng + năm (mỗi phần rút về một chữ số); đỉnh 1 kết thúc ở tuổi 36 trừ Đường đời, mỗi đỉnh sau 9 năm; bốn thử thách lấy hiệu của cùng các cặp.</li>
            <li>Số cân bằng cộng các chữ cái đầu; đam mê ẩn là chữ số xuất hiện nhiều nhất trong tên.</li>
            <li>Cách tính Đường đời và chữ Y có thể đổi trong “Tuỳ chọn cho người đã biết”.</li>
          </ul>
        </Fold>

        <h2>Ma Trận Định Mệnh</h2>
        <p>Phương pháp do Natalia Ladini phát triển: mọi điểm suy ra từ ngày, tháng và tổng chữ số năm sinh bằng phép cộng, giá trị lớn hơn 22 được cộng chữ số cho đến khi không quá 22. Mọi điểm, kể cả đường tình cảm, tài chính, bảng luân xa và chu kỳ tuổi, được đối chiếu với 13 lá số của bandosao.me.</p>

        <h2>Luận giải</h2>
        <p>Văn bản luận giải được viết mới cho NurtuRealm, gắn với từng kết quả bằng quy tắc cố định, không dùng trí tuệ nhân tạo khi chạy. Tab “Tổng hợp” đánh dấu các hệ thống “cùng hướng” khi ít nhất ba hệ thống có cùng một nhãn ngắn do người soạn gán, và không tính điểm số.</p>

        <h2>Nguồn và giấy phép</h2>
        <ul className="src">
          <li>Thuật toán âm lịch: Hồ Ngọc Đức. Thiên văn: astronomy-engine (Don Cross, MIT).</li>
          <li>Kiểm thử: Swiss Ephemeris (chỉ dùng khi phát triển, không phân phối), lunar-javascript (6tail, MIT), iztro (MIT), lasotuvi (doanguyen, MIT); lá số tham khảo từ tuvi.cohoc.net và bandosao.me (ngày sinh giả định).</li>
          <li>Địa danh: GeoNames, CC BY 4.0. Múi giờ: IANA tz database.</li>
          <li><a href="https://nurturealm.vercel.app/third-party-notices.txt" target="_blank" rel="noopener noreferrer">Toàn văn giấy phép của mã nguồn, phông chữ và hình ảnh được dùng</a>.</li>
        </ul>
      </article>
    </main>
  );
}

function ReliabilityPageVi() {
  return (
    <main className="page">
      <article className="prose">
        <h1>Về độ tin cậy</h1>
        <p>Chiêm tinh, Tử Vi, Bát Tự, thần số học và Ma Trận Định Mệnh là những truyền thống văn hoá có lịch sử và ý nghĩa với nhiều người. NurtuRealm tính chúng chính xác theo quy tắc của từng truyền thống. Tính đúng quy tắc không có nghĩa là các hệ thống này dự đoán được tính cách hay tương lai.</p>

        <h2>Nghiên cứu nói gì</h2>
        <ul>
          <li>Năm 1985, Shawn Carlson thực hiện một thí nghiệm mù đôi trên tạp chí <i>Nature</i>: các nhà chiêm tinh không ghép được lá số với hồ sơ tính cách đúng người tốt hơn mức ngẫu nhiên.</li>
          <li>Geoffrey Dean và cộng sự đã tổng hợp hàng trăm nghiên cứu thực nghiệm trong một thế kỷ và không tìm thấy khả năng dự đoán vượt ngẫu nhiên.</li>
          <li>Một nghiên cứu lớn của Hartmann, Reuter và Nyborg (2006) trên hơn 15.000 người không thấy liên hệ giữa ngày sinh với tính cách hay trí tuệ.</li>
          <li>Hiệu ứng Barnum/Forer (Forer, 1949): mọi người thường thấy một mô tả chung chung là “rất đúng với mình”. Vì vậy cảm giác “trúng” không phải là bằng chứng.</li>
        </ul>

        <h2>Nên dùng NurtuRealm thế nào</h2>
        <p>Hãy xem kết quả như một tấm gương để tự chiêm nghiệm, một cách tìm hiểu văn hoá, hoặc đơn giản là để giải trí. Khi nhiều hệ thống “cùng hướng”, đó là gợi ý để suy nghĩ thêm, không phải sự xác nhận.</p>
        <p>NurtuRealm không chẩn đoán hay điều trị. Nếu lo lắng hoặc buồn bã kéo dài, ảnh hưởng đến cuộc sống, hoặc bạn thấy mình không thể ngừng xem bói, hãy nói chuyện với bác sĩ hoặc chuyên gia tâm lý. Nếu bạn đang gặp nguy hiểm, hãy gọi cấp cứu 115.</p>

        <h2>Vì sao bỏ qua những lời đoán tiêu cực</h2>
        <p>Trả lời ngắn: một lời đoán xấu từ lá số <b>không có căn cứ</b>, <b>có thể làm người đọc lo lắng</b>, và <b>không cho họ điều gì hữu ích để làm</b>. Có thể có cái giá mà không thấy lợi ích, nên bỏ nó đi là lựa chọn công bằng hơn với người đọc.</p>
        <p>Đây là lựa chọn về đạo đức, có tham khảo khoa học, không phải điều khoa học đã chứng minh. Chúng tôi chưa tìm thấy nghiên cứu nào cho thấy lời đoán đáng sợ gây hại lâu dài. Phần dưới đây nói rõ đâu là bằng chứng trực tiếp và đâu chỉ là suy luận từ lĩnh vực khác.</p>

        <h2>Ba ngành khoa học bổ sung cho nhau</h2>
        <Fold title="Mỗi ngành góp điều gì?">
        <ul>
          <li><b>Tâm lý học</b> tìm hiểu con người nghĩ, cảm nhận và hành động ra sao. Đây là căn cứ chính.</li>
          <li><b>Tâm thần học</b> quan tâm đến lúc lo âu hay buồn bã trở thành nỗi khổ cần được chăm sóc. Ngành này nhắc chúng tôi phải thận trọng.</li>
          <li><b>Thần kinh học</b> tìm hiểu những gì diễn ra trong não và cơ thể. Ngành này chỉ cho thấy cơ chế ấy có thể xảy ra, không chứng minh rằng lá số gây hại.</li>
        </ul>
        </Fold>
        <p>Ghép lại, ba ngành gợi ra một chuỗi: <b>lời đoán → điều ta chờ đợi → điều ta chú ý và cảm thấy → việc ta làm → cảm giác “đúng thật”</b>. Từng mắt xích có nghiên cứu riêng, nhưng chưa ai kiểm tra cả chuỗi với lá số.</p>

        <h2>Điều gì có thể xảy ra khi đọc một lời đoán xấu</h2>
        <Study n={1} title="Chỉ lời nói cũng có thể gây sợ"><p>Trong phòng thí nghiệm, người chỉ được <i>nghe nói</i> rằng một tín hiệu có thể đi kèm điện giật đã có phản ứng sợ đo được khi thấy tín hiệu đó, dù chưa từng bị giật (Phelps và cộng sự, 2001). Với lá số, ba thí nghiệm cho thấy người đọc lời tích cực nhìn tình huống mơ hồ lạc quan hơn và làm bài tốt hơn người đọc lời tiêu cực (Clobert và cộng sự, 2016). Đó là tác động ngắn hạn của lời văn, không phải bằng chứng rằng chiêm tinh đúng.</p></Study>
        <Study n={2} title="Mối lo mơ hồ khó chịu hơn mối lo rõ ràng"><p>Trong một thí nghiệm với 99 người trẻ, chờ một điều khó chịu mà không biết khi nào nó đến gây căng thẳng hơn là chờ có đồng hồ đếm ngược (Hur và cộng sự, 2020). Một bài tổng quan giải thích: khi không biết rõ, ta không thể chuẩn bị (Grupe và Nitschke, 2013). “Năm nay có hạn” đúng là kiểu lời như vậy: mơ hồ, xa, và không có gì để làm.</p></Study>
        <Study n={3} title="Sự chờ đợi có thể tác động đến cơ thể"><p>Trong một thí nghiệm nhỏ, khi được báo rằng một viên thuốc sẽ làm đau hơn, người tham gia đau hơn và có nhiều hormone căng thẳng hơn, dù viên thuốc không có hoạt chất (Benedetti và cộng sự, 2006). Đây gọi là hiệu ứng nocebo. Nghiên cứu này chỉ nói về cơn đau ngắn hạn; nó không có nghĩa là lời đoán xấu làm bạn mắc bệnh.</p></Study>
        <Study n={4} title="Niềm tin có thể đi cùng tâm trạng và quyết định"><p>Bằng chứng gần nhất với tử vi là niềm tin về “năm tuổi” ở Trung Quốc. Trong năm bị coi là xui của mình, người ta chi tiêu ít hơn và thấy kém hạnh phúc hơn dù tình hình tài chính không đổi (Hu và cộng sự, 2026), bi quan hơn (Wu và cộng sự, 2023) và ngại rủi ro hơn một chút (Fisman và cộng sự, 2023). Đây là mối liên hệ, chưa chắc là nguyên nhân.</p></Study>
        <Study n={5} title="Rồi ta nhớ những lần “đúng”"><p>Khi một lời đoán không nói rõ thời điểm, người ta nhớ những việc khớp với nó nhiều hơn những việc không khớp (Madey và Gilovich, 1993). Vì vậy một lời đoán mơ hồ rất dễ có vẻ “linh”, và nỗi lo có thêm lý do để ở lại.</p></Study>

        <h2>Chúng tôi không biết ai đang đọc</h2>
        <p>Hầu hết mọi người xem lá số cho vui và không sao cả. Nhưng một ứng dụng không thấy được người đang đọc, và có người đang ở giai đoạn khó khăn:</p>
        <Fold title="Nghiên cứu nói gì về những người đang khó khăn?">
        <ul>
          <li>Người khó chịu đựng sự không chắc chắn thường có nhiều triệu chứng lo âu và trầm cảm hơn (tổng hợp 181 nghiên cứu, McEvoy và cộng sự, 2019).</li>
          <li>Người trầm cảm hay buồn bã kéo dài thường hiểu thông tin mơ hồ theo hướng xấu hơn, nhất là thông tin về bản thân (tổng hợp 87 nghiên cứu, Everaert và cộng sự, 2017). Một câu u ám có thể nặng với họ hơn ta tưởng; đây là suy luận của chúng tôi.</li>
          <li>Bác sĩ từng mô tả một người không thể ngừng gọi cho thầy bói: mỗi lần chỉ nhẹ lòng một lúc rồi lại nghi ngờ và gọi tiếp, đến mức mắc nợ (Grall-Bronnec và cộng sự, 2015). Đây là một trường hợp riêng, không phải điều thường gặp.</li>
        </ul>
        <p>Bác sĩ vẫn phải báo tin xấu, nhưng tin đó dựa trên kết quả khám, và họ được hướng dẫn hỗ trợ người bệnh và cùng lập kế hoạch (Baile và cộng sự, 2000). Ngay cả với cảnh báo đúng, các chuyên gia cũng khuyên nên trung thực và chọn lời để tránh gây hại không cần thiết (Evers và cộng sự, 2018). Một dòng chữ trên lá số không có kết quả khám, không có người ở bên và không có kế hoạch.</p>
        </Fold>

        <h2>Từ nghiên cứu đến từng quy tắc</h2>
        <h3 id="no">Chúng tôi không làm</h3>
        <ul className="rules" aria-labelledby="no">
          <Rule no title="Không đoán cái chết, bệnh tật, tai nạn, ly hôn hay mất tiền.">Lá số chưa từng được chứng minh là biết trước những điều này, nên lời đoán chỉ để lại nỗi sợ.</Rule>
          <Rule no title="Không có “năm hạn”.">Chính niềm tin về một năm xấu có thể đè nặng lên người ta, nên chúng tôi không trao cho bạn một niềm tin không có căn cứ.</Rule>
          <Rule no title="Không luận cung Tật Ách (phần nói về sức khoẻ)." keep="Lá số không khám được cho bạn.">Lá số không khám được cho bạn. Báo động sai làm bạn sợ; yên tâm sai có thể khiến bạn đi khám muộn.</Rule>
          <Rule no title="Không có con số “độ chính xác”.">Không có phép đo nào để tính ra nó, nên con số nào cũng là bịa.</Rule>
          <Rule no title="Không bán cách hoá giải.">Tự báo một mối nguy rồi bán cách tránh nó là kiếm lời từ nỗi sợ.</Rule>
        </ul>
        <h3 id="still">Chúng tôi vẫn làm</h3>
        <ul className="rules" aria-labelledby="still">
          <Rule title="Vẫn nói về khó khăn, nhưng như điều để tập.">Đây là câu hỏi để bạn tự xem lại, không phải kết luận về bạn. Nếu không đúng, hãy bỏ qua.</Rule>
          <Rule title="Nhiều bài có một gợi ý nhỏ." keep="Gợi ý của NurtuRealm chưa được kiểm chứng.">Không ai làm được gì với “sắp có chuyện xấu”, nhưng ai cũng có thể thử một việc nhỏ. Lập kế hoạch rõ khi nào và làm thế nào giúp người ta thực hiện tốt hơn (Sheeran và cộng sự, 2024); còn gợi ý của NurtuRealm thì chưa được kiểm chứng.</Rule>
        </ul>

        <h2>Bỏ lời đoán xấu không phải là né tránh vấn đề</h2>
        <p>Chúng tôi chỉ bỏ những <b>lời đe doạ không có căn cứ</b>. Nỗi buồn, mâu thuẫn, khoản nợ hay triệu chứng của bạn là thật và đáng được quan tâm. Người chấp nhận cảm xúc khó chịu mà không tự trách thường có sức khoẻ tinh thần tốt hơn (Ford và cộng sự, 2018). Trong các thí nghiệm, cố đè nén cảm xúc không giúp ích, còn nhìn sự việc từ góc khác giúp được phần nào (Webb và cộng sự, 2012).</p>
        <Fold title="Khi nào tin xấu đáng nghe, và lời hứa tốt đẹp thì sao?">
        <p>Tin xấu đáng nghe khi nó <b>có bằng chứng</b>, <b>liên quan đến bạn</b> và <b>cho bạn biết cần làm gì</b>. Chuông báo cháy và kết quả xét nghiệm có đủ ba điều đó. Lời đoán xấu từ ngày sinh thì không.</p>
        <p>Lời hứa tốt đẹp cũng phải theo cùng tiêu chuẩn. Lá số không chứng minh được rằng điều tốt sẽ đến, và lời bói tốt cũng có mặt trái: trong ba thí nghiệm gộp lại, nó khiến nam giới liều hơn về tiền bạc (Tan và cộng sự, 2022).</p>
        </Fold>

        <h2>Những điều ngược lại và chưa biết</h2>
        <ul>
          <li>Tin xấu không phải lúc nào cũng gây hại.</li>
          <li>Một nghiên cứu lại thấy tinh thần tốt hơn khi trong nhà có người gặp năm tuổi.</li>
          <li>Não không “được lập trình để tiêu cực”.</li>
          <li><b>Chưa có nghiên cứu nào kiểm tra NurtuRealm, và chúng tôi chưa tìm thấy số liệu tương tự ở Việt Nam.</b></li>
        </ul>
        <Fold title="Đọc kỹ các nghiên cứu này">
        <ul>
          <li>Tin xấu không phải lúc nào cũng gây hại. Trong 18 thử nghiệm, báo cho người ta nguy cơ bệnh theo gen không làm họ trầm cảm hay lo âu hơn (Hollands và cộng sự, 2016).</li>
          <li>Một nghiên cứu lại thấy tinh thần tốt hơn khi trong nhà có người gặp năm tuổi, có thể nhờ gia đình ở bên nhau nhiều hơn (Dai và Wu, 2025).</li>
          <li>Não không “được lập trình để tiêu cực”. Hình ảnh dễ chịu cũng thu hút não, và phản ứng mạnh hơn với hình ảnh xấu chỉ xuất hiện trong một số điều kiện (Hilgard và cộng sự, 2014). Ảnh chụp não cũng chưa cho thấy một “trung tâm tiêu cực” riêng (Lindquist và cộng sự, 2016), và một vùng não sáng lên không đủ để biết ai đó đang cảm thấy gì (Poldrack, 2006).</li>
        </ul>
        </Fold>

        <h2>Tài liệu</h2>
        <Sources />
      </article>
    </main>
  );
}
