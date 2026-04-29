import { useState, useMemo, useEffect } from 'react';
import { Modal, Input, Segmented, Button } from 'antd';
import {
  Search,
  X,
  Check,
  BookOpen,
  Library,
  MapPin,
  Edit3,
  Save,
  Download,
} from 'lucide-react';
import libraryData from './library_data.json';
import type { Book, LibraryData, UserData, LayoutRow } from './types';
import { SHELF_PALETTE, SHELF_LABEL, CUBBY_ORDER } from './constants';

const LIB = libraryData as LibraryData;
const STORAGE_KEY = 'jharsuguda-library-v1';

export default function App() {
  const [userData, setUserData] = useState<UserData>({ read: {}, notes: {} });
  const [query, setQuery] = useState('');
  const [activeCubby, setActiveCubby] = useState<string | null>(null);
  const [readFilter, setReadFilter] = useState<'All' | 'Unread' | 'Read'>('All');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [view, setView] = useState<'Shelf Map' | 'Browse'>('Shelf Map');
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUserData(JSON.parse(raw));
    } catch {
      // ignore corrupt data
    }
  }, []);

  const persist = (next: UserData) => {
    setUserData(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // localStorage might be unavailable
    }
  };

  const toggleRead = (id: number) => {
    persist({ ...userData, read: { ...userData.read, [id]: !userData.read[id] } });
  };

  const saveNote = (id: number, note: string) => {
    const next: UserData = {
      ...userData,
      notes: { ...userData.notes, [id]: note },
    };
    if (!note.trim()) delete next.notes[id];
    persist(next);
  };

  const isRead = (b: Book) => (b.id in userData.read ? userData.read[b.id] : b.read);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LIB.books.filter((b) => {
      if (activeCubby && b.cubby !== activeCubby) return false;
      if (readFilter === 'Read' && !isRead(b)) return false;
      if (readFilter === 'Unread' && isRead(b)) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.shelfName.toLowerCase().includes(q) ||
        b.cubbyName.toLowerCase().includes(q) ||
        (userData.notes[b.id] || '').toLowerCase().includes(q)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, activeCubby, readFilter, userData]);

  const stats = useMemo(
    () => ({
      total: LIB.books.length,
      read: LIB.books.filter(isRead).length,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userData]
  );

  const cubbyCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const b of LIB.books) c[b.cubby] = (c[b.cubby] || 0) + 1;
    return c;
  }, []);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(userData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `library-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grain min-h-screen">
      {/* Header */}
      <header className="border-b border-ink-700 px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-sm"
              style={{ background: 'linear-gradient(135deg, #c8964a, #8a6a4f)' }}
            >
              <Library size={20} className="text-ink-900" />
            </div>
            <div>
              <h1 className="font-serif text-2xl leading-none tracking-wide">
                The Jharsuguda Library
              </h1>
              <div className="mt-1 font-mono text-xs text-parchment-muted">
                {LIB.books.length} volumes · {Object.keys(LIB.cubbies).length} cubbies · 2 bookcases
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="text-parchment-muted">
              <span className="font-mono text-base text-saffron">{stats.read}</span>
              <span className="mx-1">/</span>
              <span className="font-mono">{stats.total}</span>
              <span className="ml-2">read</span>
            </div>
            <button
              onClick={exportData}
              className="flex items-center gap-1.5 px-2 py-1 text-xs text-parchment-muted transition hover:text-saffron"
              title="Export your read-status & notes as JSON"
            >
              <Download size={14} /> Export
            </button>
            <Segmented
              options={['Shelf Map', 'Browse']}
              value={view}
              onChange={(v) => setView(v as 'Shelf Map' | 'Browse')}
            />
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="border-b border-ink-700 px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
          <div className="relative min-w-64 flex-1">
            <Input
              prefix={<Search size={16} className="text-parchment-muted" />}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (view === 'Shelf Map' && e.target.value) setView('Browse');
              }}
              placeholder="Search title, author, shelf, or your notes…"
              size="large"
              allowClear
            />
          </div>
          <Segmented
            options={['All', 'Unread', 'Read']}
            value={readFilter}
            onChange={(v) => setReadFilter(v as 'All' | 'Unread' | 'Read')}
          />
          {activeCubby && (
            <button
              onClick={() => setActiveCubby(null)}
              className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-xs text-saffron transition hover:text-parchment"
            >
              <X size={12} /> Clear filter
            </button>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {view === 'Shelf Map' ? (
          <ShelfMapView
            cubbyCounts={cubbyCounts}
            activeCubby={activeCubby}
            onSelect={(c) => {
              setActiveCubby(c);
              setView('Browse');
            }}
          />
        ) : (
          <BrowseView
            books={filtered}
            activeCubby={activeCubby}
            isRead={isRead}
            toggleRead={toggleRead}
            userData={userData}
            setSelectedBook={setSelectedBook}
          />
        )}
      </main>

      <BookSheet
        book={selectedBook}
        onClose={() => {
          setSelectedBook(null);
          setEditingNote(false);
        }}
        isRead={selectedBook ? isRead(selectedBook) : false}
        toggleRead={() => selectedBook && toggleRead(selectedBook.id)}
        note={selectedBook ? userData.notes[selectedBook.id] || '' : ''}
        saveNote={(n) => selectedBook && saveNote(selectedBook.id, n)}
        editingNote={editingNote}
        setEditingNote={setEditingNote}
        noteDraft={noteDraft}
        setNoteDraft={setNoteDraft}
      />
    </div>
  );
}

// ============================================================================
// Shelf Map
// ============================================================================
function ShelfMapView({
  cubbyCounts,
  activeCubby,
  onSelect,
}: {
  cubbyCounts: Record<string, number>;
  activeCubby: string | null;
  onSelect: (c: string) => void;
}) {
  return (
    <div>
      <div className="mb-8">
        <h2 className="mb-2 font-serif text-3xl">The Map</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-parchment-muted">
          Two bookcases. Tap any cubby to see what lives there. The colored stripe at the top of
          each cubby marks its topical shelf — saffron for Vedic, terracotta for Indology, sage for
          Creative, and so on.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-2">
        <BookcaseRender
          name="Black"
          subtitle="The research bench"
          layout={LIB.layout.Black}
          cubbyCounts={cubbyCounts}
          activeCubby={activeCubby}
          onSelect={onSelect}
        />
        <BookcaseRender
          name="White"
          subtitle="The living library"
          layout={LIB.layout.White}
          cubbyCounts={cubbyCounts}
          activeCubby={activeCubby}
          onSelect={onSelect}
        />
      </div>

      <div className="mt-10 border-t border-ink-700 pt-8">
        <div className="mb-4 text-xs uppercase tracking-widest text-parchment-muted">Topic key</div>
        <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
          {Object.entries(SHELF_LABEL).map(([k, v]) => (
            <div key={k} className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm" style={{ background: SHELF_PALETTE[k] }} />
              <span className="text-parchment">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BookcaseRender({
  name,
  subtitle,
  layout,
  cubbyCounts,
  activeCubby,
  onSelect,
}: {
  name: 'Black' | 'White';
  subtitle: string;
  layout: LayoutRow[];
  cubbyCounts: Record<string, number>;
  activeCubby: string | null;
  onSelect: (c: string) => void;
}) {
  const cubbyShelfMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const b of LIB.books) if (!m[b.cubby]) m[b.cubby] = b.shelf;
    return m;
  }, []);

  const isBlack = name === 'Black';
  const frameClass = isBlack
    ? 'bg-[#0e0c0a] border border-ink-600'
    : 'bg-parchment-100 border border-parchment-300';
  const cubbyClass = isBlack
    ? 'bg-ink-900 border border-ink-600 hover:bg-ink-800 hover:border-saffron'
    : 'bg-parchment-50 border border-parchment-300 hover:bg-parchment-100 hover:border-[#a85a3c]';
  const labelClass = isBlack ? 'text-parchment-muted' : 'text-parchment-dark';
  const countClass = isBlack ? 'text-saffron' : 'text-[#a85a3c]';
  const idClass = isBlack ? 'text-parchment-muted' : 'text-[#8a7a64]';

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="font-serif text-xl">
          {isBlack ? 'Black Frame Bookcase' : 'White Built-In Bookcase'}
        </h3>
        <span className="text-xs italic text-parchment-muted">{subtitle}</span>
      </div>
      <div className={`rounded-sm p-3 ${frameClass}`}>
        <div className="space-y-2">
          {layout.map((row, ri) => (
            <div key={ri} className="grid grid-cols-3 gap-2">
              {row.cubbies.map((c) => {
                const colSpan = c.span === 2 ? 'col-span-2' : 'col-span-1';
                if (c.decor) {
                  return (
                    <div
                      key={c.id}
                      className={`${colSpan} flex items-center justify-center rounded-sm p-3 text-center text-xs italic ${
                        isBlack
                          ? 'bg-ink-800 text-parchment-dim'
                          : 'bg-parchment-200 text-[#8a7a64]'
                      }`}
                      style={{ minHeight: '52px' }}
                    >
                      {c.name}
                    </div>
                  );
                }
                const count = cubbyCounts[c.id] || 0;
                const cubbyData = LIB.cubbies[c.id];
                const shelfKey = cubbyShelfMap[c.id];
                const stripe = SHELF_PALETTE[shelfKey] || '#666';
                const isActive = activeCubby === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => onSelect(c.id)}
                    className={`${colSpan} relative overflow-hidden rounded-sm text-left transition-all ${cubbyClass} ${
                      isActive ? 'ring-2 ring-saffron' : ''
                    }`}
                    style={{ minHeight: '88px' }}
                  >
                    <div
                      className="absolute left-0 right-0 top-0 h-1"
                      style={{ background: stripe }}
                    />
                    <div className="px-3 pb-2 pt-3">
                      <div
                        className={`font-mono text-[10px] tracking-wider opacity-70 ${idClass}`}
                      >
                        {c.id}
                      </div>
                      <div className={`mt-1 text-xs leading-snug ${labelClass}`}>
                        {cubbyData?.name}
                      </div>
                    </div>
                    <div className={`absolute bottom-2 right-3 font-mono text-xs ${countClass}`}>
                      {count}
                    </div>
                  </button>
                );
              })}
              {row.cubbies.reduce((s, c) => s + c.span, 0) < 3 && (
                <div className="col-span-1" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Browse
// ============================================================================
function BrowseView({
  books,
  activeCubby,
  isRead,
  toggleRead,
  userData,
  setSelectedBook,
}: {
  books: Book[];
  activeCubby: string | null;
  isRead: (b: Book) => boolean;
  toggleRead: (id: number) => void;
  userData: UserData;
  setSelectedBook: (b: Book) => void;
}) {
  const grouped = useMemo(() => {
    const g: Record<string, Book[]> = {};
    for (const b of books) {
      if (!g[b.cubby]) g[b.cubby] = [];
      g[b.cubby].push(b);
    }
    return CUBBY_ORDER.filter((k) => g[k]).map((k) => ({
      cubby: k,
      books: g[k].sort((a, b) => a.title.localeCompare(b.title)),
    }));
  }, [books]);

  return (
    <div>
      <div className="mb-6 flex items-baseline justify-between">
        <div>
          <h2 className="font-serif text-3xl">
            {activeCubby ? LIB.cubbies[activeCubby]?.name : 'All Books'}
          </h2>
          <div className="mt-1 font-mono text-xs text-parchment-muted">
            {books.length} {books.length === 1 ? 'volume' : 'volumes'}
            {activeCubby &&
              ` · ${LIB.cubbies[activeCubby]?.shelf} bookcase · ${activeCubby}`}
          </div>
        </div>
      </div>

      {books.length === 0 ? (
        <div className="py-16 text-center font-serif text-lg italic text-parchment-dim">
          No volumes match this search.
        </div>
      ) : (
        <div className="space-y-10">
          {grouped.map(({ cubby, books: bs }) => (
            <section key={cubby}>
              <div className="mb-3 flex items-baseline gap-3 border-b border-ink-700 pb-2">
                <div className="h-5 w-1" style={{ background: SHELF_PALETTE[bs[0].shelf] }} />
                <span className="font-mono text-xs text-parchment-muted">{cubby}</span>
                <span className="font-serif text-lg">{LIB.cubbies[cubby]?.name}</span>
                <span className="text-xs text-parchment-dim">
                  · {LIB.cubbies[cubby]?.shelf} bookcase
                </span>
                <span className="ml-auto font-mono text-xs text-parchment-muted">{bs.length}</span>
              </div>
              <div className="grid gap-x-6 gap-y-2 md:grid-cols-2 lg:grid-cols-3">
                {bs.map((b) => (
                  <BookRow
                    key={b.id}
                    book={b}
                    isRead={isRead(b)}
                    toggleRead={() => toggleRead(b.id)}
                    hasNote={!!userData.notes[b.id]}
                    onClick={() => setSelectedBook(b)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function BookRow({
  book,
  isRead,
  toggleRead,
  hasNote,
  onClick,
}: {
  book: Book;
  isRead: boolean;
  toggleRead: () => void;
  hasNote: boolean;
  onClick: () => void;
}) {
  return (
    <div className="group flex cursor-pointer items-start gap-3 py-2" onClick={onClick}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleRead();
        }}
        className={`mt-1 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-sm border transition ${
          isRead ? 'border-saffron bg-saffron' : 'border-ink-600 hover:border-saffron'
        }`}
        title={isRead ? 'Mark unread' : 'Mark read'}
      >
        {isRead && <Check size={12} className="text-ink-900" />}
      </button>
      <div className="min-w-0 flex-1">
        <div
          className={`text-sm leading-tight transition group-hover:text-saffron ${
            isRead ? 'text-parchment-muted' : 'text-parchment'
          }`}
        >
          {book.title}
          {hasNote && <Edit3 size={10} className="ml-1.5 inline-block text-saffron" />}
        </div>
        {book.author && (
          <div className="mt-0.5 font-serif text-xs italic text-parchment-dim">{book.author}</div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Book Detail Modal (Antd)
// ============================================================================
function BookSheet({
  book,
  onClose,
  isRead,
  toggleRead,
  note,
  saveNote,
  editingNote,
  setEditingNote,
  noteDraft,
  setNoteDraft,
}: {
  book: Book | null;
  onClose: () => void;
  isRead: boolean;
  toggleRead: () => void;
  note: string;
  saveNote: (n: string) => void;
  editingNote: boolean;
  setEditingNote: (b: boolean) => void;
  noteDraft: string;
  setNoteDraft: (s: string) => void;
}) {
  return (
    <Modal
      open={!!book}
      onCancel={onClose}
      footer={null}
      width={520}
      destroyOnClose
      title={null}
      closable={false}
    >
      {book && (
        <div className="text-parchment">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-2">
                <div
                  className="h-2 w-2 rounded-sm"
                  style={{ background: SHELF_PALETTE[book.shelf] }}
                />
                <span className="font-mono text-[10px] uppercase tracking-widest text-parchment-muted">
                  {SHELF_LABEL[book.shelf]}
                </span>
              </div>
              <h3 className="font-serif text-2xl leading-tight">{book.title}</h3>
              {book.author && (
                <div className="mt-1 font-serif italic text-parchment-muted">{book.author}</div>
              )}
            </div>
            <button onClick={onClose} className="p-1 text-parchment-muted hover:text-parchment">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-3 border-t border-ink-700 pt-4 text-sm">
            <DetailRow label="Location">
              <div className="flex items-center gap-2">
                <MapPin size={12} className="text-saffron" />
                <span>{book.cubbyShelf} bookcase</span>
                <span className="text-parchment-dim">·</span>
                <span className="font-mono text-xs">{book.cubby}</span>
              </div>
              <div className="mt-0.5 text-xs text-parchment-muted">{book.cubbyName}</div>
            </DetailRow>
            <DetailRow label="Topic">
              <span className="text-parchment">{book.shelfName}</span>
            </DetailRow>
            {book.publisher && <DetailRow label="Publisher">{book.publisher}</DetailRow>}
            {book.isbn && (
              <DetailRow label="ISBN">
                <span className="font-mono text-xs">{book.isbn}</span>
              </DetailRow>
            )}
            {book.pages && <DetailRow label="Pages">{book.pages}</DetailRow>}
          </div>

          <div className="mt-5 border-t border-ink-700 pt-4">
            <Button
              block
              size="large"
              type={isRead ? 'primary' : 'default'}
              icon={isRead ? <Check size={16} /> : <BookOpen size={16} />}
              onClick={toggleRead}
            >
              {isRead ? 'Read' : 'Mark as read'}
            </Button>
          </div>

          <div className="mt-5 border-t border-ink-700 pt-4">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-xs uppercase tracking-widest text-parchment-muted">
                Personal note
              </div>
              {!editingNote && (
                <button
                  onClick={() => {
                    setNoteDraft(note);
                    setEditingNote(true);
                  }}
                  className="flex items-center gap-1 text-xs text-saffron hover:text-parchment"
                >
                  <Edit3 size={12} /> {note ? 'Edit' : 'Add'}
                </button>
              )}
            </div>
            {editingNote ? (
              <div>
                <Input.TextArea
                  autoFocus
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  rows={5}
                  placeholder="Quotations, thoughts, why-I-bought-this, related to which video…"
                />
                <div className="mt-2 flex justify-end gap-2">
                  <Button onClick={() => setEditingNote(false)}>Cancel</Button>
                  <Button
                    type="primary"
                    icon={<Save size={12} />}
                    onClick={() => {
                      saveNote(noteDraft);
                      setEditingNote(false);
                    }}
                  >
                    Save
                  </Button>
                </div>
              </div>
            ) : note ? (
              <div className="whitespace-pre-wrap font-serif text-sm italic leading-relaxed text-parchment">
                {note}
              </div>
            ) : (
              <div className="text-sm italic text-parchment-dim">No note yet.</div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <span className="mb-0.5 text-[10px] uppercase tracking-widest text-parchment-muted">
        {label}
      </span>
      <span>{children}</span>
    </div>
  );
}
