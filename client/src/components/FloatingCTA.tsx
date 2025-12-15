// LINE 官方圖示使用 SVG

export default function FloatingCTA() {
  const handleLineClick = () => {
    // LINE 官方帳號連結格式：https://line.me/R/ti/p/@{LINE_ID}
    // 預設訊息會自動帶入，讓用戶可以快速選擇諮詢類型
    const lineOfficialAccount = "@freediving";
    const defaultMessage = encodeURIComponent(
      "您好！我想諮詢以下項目：\n\n" +
      "□ 自由潛水課程\n" +
      "□ 水肺潛水課程\n" +
      "□ 潛旅行程\n" +
      "□ 其他問題\n\n" +
      "請問方便提供更多資訊嗎？謝謝！"
    );
    
    // 使用 LINE 官方帳號連結，並帶入預設訊息
    const lineUrl = `https://line.me/R/ti/p/${lineOfficialAccount}?text=${defaultMessage}`;
    window.open(lineUrl, "_blank");
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <button
        onClick={handleLineClick}
        className="inline-flex items-center justify-center rounded-full shadow-lg h-14 w-14 bg-[#06C755] hover:bg-[#05B04C] text-white transition-colors"
        aria-label="LINE 諮詢"
      >
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
        </svg>
      </button>
      {/* 提示文字 */}
      <div className="absolute bottom-0 right-16 bg-background border border-border rounded-lg px-3 py-2 shadow-md whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
        <span className="text-sm font-medium">LINE 諮詢</span>
      </div>
    </div>
  );
}
