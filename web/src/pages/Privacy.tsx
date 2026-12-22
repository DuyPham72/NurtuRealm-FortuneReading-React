// The privacy policy, also the address given to the app stores. Keep it true: it lists everything the app stores or sends.
import { LANG } from '../services/i18n';

const ISSUES = 'https://github.com/DuyPham72/NurtuRealm-FortuneReading-React/issues';

export const PrivacyPage = () => (LANG === 'en' ? <PrivacyEn /> : <PrivacyVi />);

function PrivacyVi() {
  return (
    <main className="page">
      <article className="prose">
        <h1>Quyền riêng tư</h1>
        <p>NurtuRealm không thu thập thông tin sinh của bạn. Lá số được tính ngay trên máy của bạn, không gửi đi đâu. Trang này áp dụng cho trang web và cho ứng dụng Android, iOS. Cập nhật ngày 22/12/2026.</p>

        <h2>Những gì được lưu trên máy bạn</h2>
        <ul>
          <li>Thông tin bạn nhập lần gần nhất: họ tên (nếu có), ngày giờ sinh, giới tính và nơi sinh, để lần sau không phải nhập lại.</li>
          <li>Lựa chọn hiển thị: ngôn ngữ, nền sáng hay tối, các phần hướng dẫn và bảng chi tiết đang mở hay đóng. Lần đầu mở, ngôn ngữ được chọn theo ngôn ngữ và múi giờ của máy; việc này diễn ra ngay trên máy và không dùng vị trí của bạn.</li>
          <li>Các tệp của ứng dụng, để mở được khi không có mạng.</li>
        </ul>
        <p>Dữ liệu này ở lại trên máy cho đến khi bạn xoá. Người dùng chung máy có thể thấy thông tin bạn đã nhập.</p>

        <h2>Cách xoá</h2>
        <p>Bấm “Xoá dữ liệu của tôi” ở cuối trang để xoá thông tin sinh và các lựa chọn. Muốn xoá cả tệp của ứng dụng, hãy xoá dữ liệu trang web trong trình duyệt hoặc gỡ ứng dụng.</p>

        <h2>Những gì chúng tôi không làm</h2>
        <p>Không tài khoản, không quảng cáo, không cookie, không công cụ theo dõi, không bán hay chia sẻ dữ liệu.</p>

        <h2>Bên thứ ba</h2>
        <ul>
          <li>Trang web được đặt trên máy chủ của Vercel. Như mọi trang web, máy chủ nhận địa chỉ IP, loại trình duyệt và trang bạn mở. Thông tin sinh không nằm trong đó. Xem <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">chính sách của Vercel</a>.</li>
          <li>Ứng dụng Android và iOS mang sẵn mọi tệp cần dùng, nên không cần tải gì từ máy chủ để lập lá số.</li>
          <li>Ứng dụng Android tắt sao lưu lên Google. Trên iPhone, nếu bạn bật sao lưu iCloud, bản sao lưu của máy có thể gồm dữ liệu của ứng dụng; bạn tắt được trong Cài đặt.</li>
          <li>Liên kết ra ngoài, như GitHub hay các bài nghiên cứu, theo chính sách riêng của trang đó.</li>
        </ul>

        <h2>Liên hệ</h2>
        <p>Hãy gửi câu hỏi tại <a href={ISSUES} target="_blank" rel="noopener noreferrer">trang Issues trên GitHub</a>. Nội dung ở đó ai cũng đọc được, nên đừng ghi thông tin sinh của bạn. Nếu cách ứng dụng xử lý dữ liệu thay đổi, trang này sẽ được cập nhật trước.</p>
      </article>
    </main>
  );
}

function PrivacyEn() {
  return (
    <main className="page">
      <article className="prose">
        <h1>Privacy</h1>
        <p>NurtuRealm does not collect your birth details. Your chart is worked out on your own device and is not sent anywhere. This page covers the website and the Android and iOS apps. Updated 22 December 2026.</p>

        <h2>What is saved on your device</h2>
        <ul>
          <li>The last details you entered: name (if any), birth date and time, gender and birthplace, so you do not have to type them again.</li>
          <li>Your display choices: language, light or dark theme, and which guides and detailed tables are open or closed. On a first visit the language follows your device’s language and time zone; this happens on your device and does not use your location.</li>
          <li>The app’s own files, so it can open without a connection.</li>
        </ul>
        <p>This stays on your device until you delete it. Other people who use the same device may see the details you entered.</p>

        <h2>How to delete it</h2>
        <p>Press “Delete my data” at the bottom of the page to remove your birth details and choices. To remove the app’s files too, clear the site data in your browser or uninstall the app.</p>

        <h2>What we do not do</h2>
        <p>No accounts, no ads, no cookies, no tracking tools, and no selling or sharing of data.</p>

        <h2>Other companies</h2>
        <ul>
          <li>The website is hosted by Vercel. As with any website, the server receives your IP address, browser type and the page you open. Your birth details are not part of this. See <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Vercel’s policy</a>.</li>
          <li>The Android and iOS apps carry every file they need, so they do not have to load anything from a server to draw a chart.</li>
          <li>The Android app turns off backup to Google. On an iPhone, if iCloud backup is on, the backup of your phone may include the app’s data; you can turn this off in Settings.</li>
          <li>Links to other sites, such as GitHub or research papers, follow the policies of those sites.</li>
        </ul>

        <h2>Contact</h2>
        <p>Please ask questions on <a href={ISSUES} target="_blank" rel="noopener noreferrer">the Issues page on GitHub</a>. Anyone can read what is written there, so do not include your birth details. If the way the app handles data changes, this page will be updated first.</p>
      </article>
    </main>
  );
}
