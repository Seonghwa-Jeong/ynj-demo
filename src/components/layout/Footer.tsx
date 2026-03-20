import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 text-sm mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-white font-bold mb-3">놀자</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:text-white transition-colors">회사 소개</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">채용</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">제휴 문의</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-bold mb-3">고객센터</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:text-white transition-colors">공지사항</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">1:1 문의</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-bold mb-3">이용 안내</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:text-white transition-colors">이용약관</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">개인정보처리방침</Link></li>
              <li><Link to="/" className="hover:text-white transition-colors">취소/환불 정책</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-bold mb-3">SNS</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">Instagram</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Facebook</a></li>
              <li><a href="#" className="hover:text-white transition-colors">YouTube</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-6 text-xs text-gray-600">
          <p className="mb-1">놀자(주) | 대표: 홍길동 | 사업자등록번호: 123-45-67890</p>
          <p className="mb-1">서울특별시 강남구 테헤란로 123, 놀자타워 | 통신판매업신고번호: 제2024-서울강남-0001호</p>
          <p>고객센터: 1588-0000 (평일 09:00~18:00) | help@nolja.com</p>
          <p className="mt-3">© 2026 놀자. All rights reserved. (데모 앱 - Amplitude SDK 통합 시연용)</p>
        </div>
      </div>
    </footer>
  )
}
