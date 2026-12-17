import OnlineExam from "@/pages/online-exam";

/**
 * `/online-exam` (public: `/luyen-thi/online-exam`) — always show the
 * practice page. Do not redirect to portal home; sitemap and deep links
 * must open usable content.
 */
export default function OnlineExamRoute() {
  return <OnlineExam />;
}
