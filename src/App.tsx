/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Tag, 
  X, 
  FileText, 
  MoreVertical,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Data Model
type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

const STORAGE_KEY = 'mymemo.notes';

const SEED_DATA: Note[] = [
  {
    id: 1,
    title: '시안 작업 가이드',
    body: '디자인 시스템에 맞춰서 컬러 팔레트와 타이포그래피 계층을 정리해야 함. 그리드 시스템은 12컬럼 기준.',
    tags: ['디자인', '가이드'],
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: '읽어야 할 책 리스트',
    body: '1. 클린 코드\n2. 리팩터링\n3. 디자인 패턴\n4. 실용주의 프로그래머',
    tags: ['독서', '자기개발'],
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: '프로젝트 아이디어',
    body: 'AI 기반의 개인화된 학습 플래너. 사용자의 학습 속도와 선호도를 분석하여 최적의 일정 제안.',
    tags: ['업무', '개발'],
    updatedAt: new Date().toISOString(),
  },
];

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  // Initial load
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setNotes(JSON.parse(saved));
    } else {
      setNotes(SEED_DATA);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    }
  }, []);

  // Save on change
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  const allTags = useMemo(() => {
    const counts: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return counts;
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesTag = !selectedTag || note.tags.includes(selectedTag);
      
      return matchesSearch && matchesTag;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, searchQuery, selectedTag]);

  const openModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setTitle(note.title);
      setBody(note.body);
      setTagsInput(note.tags.join(', '));
    } else {
      setEditingNote(null);
      setTitle('');
      setBody('');
      setTagsInput('');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
  };

  const handleSave = () => {
    if (!title.trim() && !body.trim()) return;

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    const now = new Date().toISOString();

    if (editingNote) {
      setNotes(notes.map(n => 
        n.id === editingNote.id 
          ? { ...n, title, body, tags, updatedAt: now } 
          : n
      ));
    } else {
      const newNote: Note = {
        id: Date.now(),
        title,
        body,
        tags,
        updatedAt: now,
      };
      setNotes([newNote, ...notes]);
    }
    closeModal();
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      setNotes(notes.filter(n => n.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#212529] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">MyMemo</h1>
        </div>

        <div className="flex-1 max-w-xl mx-8 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="제목, 내용, 태그 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-100 border-transparent focus:bg-white focus:border-blue-500 focus:ring-0 rounded-xl pl-10 pr-4 py-2 transition-all text-sm outline-none"
          />
        </div>

        <button
          onClick={() => openModal()}
          className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          새 메모
        </button>
      </header>

      <div className="flex max-w-7xl mx-auto px-6 py-8 gap-8">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">태그 필터</h3>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedTag(null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${
                  selectedTag === null ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${selectedTag === null ? 'bg-white' : 'bg-gray-400'}`} />
                  전체 메세지
                </div>
                <span className="text-xs opacity-60">{notes.length}</span>
              </button>

              {Object.entries(allTags).map(([tag, count]) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${
                    selectedTag === tag ? 'bg-black text-white' : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5" />
                    {tag}
                  </div>
                  <span className="text-xs opacity-60">{count}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredNotes.map((note) => (
                <motion.div
                  key={note.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => openModal(note)}
                  className="group relative bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer overflow-hidden flex flex-col min-h-[220px]"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h2 className="text-lg font-bold text-gray-900 leading-tight pr-8">{note.title || '제목 없음'}</h2>
                    <button
                      onClick={(e) => handleDelete(note.id, e)}
                      className="opacity-0 group-hover:opacity-100 absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <p className="text-gray-600 text-sm line-clamp-4 flex-1 whitespace-pre-wrap mb-4">
                    {note.body || '내용이 없습니다.'}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-auto">
                    {note.tags.map(tag => (
                      <span key={tag} className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-[10px] text-gray-400 font-medium">
                    <Calendar className="w-3 h-3" />
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredNotes.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400 italic">
                <FileText className="w-12 h-12 mb-4 opacity-20" />
                <p>메모가 없습니다.</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold tracking-tight">
                    {editingNote ? '메모 수정' : '새로운 메모'}
                  </h2>
                </div>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="p-8 space-y-6 overflow-y-auto max-h-[70vh]">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">제목</label>
                  <input
                    type="text"
                    placeholder="인상 깊은 문장을 적어보세요"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-2xl font-bold placeholder:text-gray-200 outline-none"
                    autoFocus
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">태그</label>
                  <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-xl focus-within:bg-gray-200 transition-colors">
                    <Tag className="w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="쉼표로 구분 (예: 디자인, 기획, 아이디어)"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      className="bg-transparent w-full text-sm outline-none font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">본문</label>
                  <textarea
                    placeholder="생각을 기록하세요..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="w-full min-h-[250px] text-gray-700 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 p-4 rounded-2xl outline-none resize-none transition-all leading-relaxed"
                  />
                </div>
              </div>

              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                <button
                  onClick={closeModal}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-200 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={handleSave}
                  className="px-8 py-2.5 bg-black text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-colors shadow-lg shadow-black/10 active:scale-95"
                >
                  {editingNote ? '변경사항 저장' : '작성 완료'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

