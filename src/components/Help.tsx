import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, BookOpen, FileText, Users, Star } from 'lucide-react';

const faqs = [
  { q: 'How do I join a class?', a: 'Click "Join Class" and enter the invite code from your teacher.', icon: Users },
  { q: 'How do I create a class?', a: 'From Teacher Dashboard, click "Create Class" and fill in the details.', icon: BookOpen },
  { q: 'What files can I upload?', a: 'All file types are supported: PDFs, images, videos, and more.', icon: FileText },
  { q: 'How does grading work?', a: 'Teachers assign grades from U to A+. Students see them instantly.', icon: Star },
];

export default function Help() {
  const navigate = useNavigate();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-900 border-b dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
          <h1 className="ml-4 text-lg font-bold dark:text-white">Help Center</h1>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2 dark:text-white">How can we help?</h2>
          <p className="text-gray-500 dark:text-gray-400">Find answers to common questions</p>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const Icon = faq.icon;
            const isOpen = openIndex === i;
            return (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 overflow-hidden">
                <button onClick={() => setOpenIndex(isOpen ? null : i)} className="w-full flex items-center gap-4 p-5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center"><Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" /></div>
                  <span className="flex-1 font-semibold dark:text-white">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <div className="px-5 pb-5 pl-16 text-gray-600 dark:text-gray-400 text-sm">{faq.a}</div>}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}