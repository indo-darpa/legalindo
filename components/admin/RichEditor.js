'use client';
import { useEffect, useReducer, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { uploadWebp } from '@/lib/articles/storage';

const ArticleImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      path: { default: null },
      width: { default: null },
      height: { default: null },
    };
  },
});

function safeUrl(value) {
  try {
    const u = new URL(value.trim());
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol) ? u.toString() : null;
  } catch {
    return null;
  }
}

export default function RichEditor({ initialContent, onChange, supabase, onImageUploaded, onError }) {
  const [, rerender] = useReducer((n) => n + 1, 0);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: false, HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' } },
      }),
      ArticleImage.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: 'Tulis isi artikel di sini…' }),
    ],
    content: initialContent || { type: 'doc', content: [] },
    editorProps: { attributes: { 'aria-label': 'Isi artikel', role: 'textbox', 'aria-multiline': 'true' } },
    onUpdate: ({ editor: ed }) => onChange(ed.getJSON()),
  });

  useEffect(() => {
    if (!editor) return undefined;
    editor.on('transaction', rerender);
    return () => editor.off('transaction', rerender);
  }, [editor]);

  if (!editor) return <div className="tt-content">Memuat editor…</div>;

  const btn = (label, action, active, title) => (
    <button type="button" title={title || label} aria-label={title || label} aria-pressed={Boolean(active)} onClick={action}>{label}</button>
  );

  function setLink() {
    const prev = editor.getAttributes('link').href || '';
    const input = window.prompt('Alamat tautan (https://…). Kosongkan untuk menghapus tautan.', prev);
    if (input === null) return;
    if (input.trim() === '') return editor.chain().focus().extendMarkRange('link').unsetLink().run();
    const url = safeUrl(input);
    if (!url) return onError('Tautan tidak valid. Gunakan http, https, mailto, atau tel.');
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const alt = window.prompt('Teks alternatif gambar (wajib, jelaskan isi gambar):', '');
    if (!alt || !alt.trim()) return onError('Gambar tidak ditambahkan: teks alternatif wajib diisi.');
    setUploading(true);
    try {
      const { path, url, width, height } = await uploadWebp(supabase, file, 'articles/body');
      onImageUploaded(path);
      editor.chain().focus().setImage({ src: url, alt: alt.trim(), path, width, height }).run();
    } catch (err) {
      onError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="tt-toolbar" role="toolbar" aria-label="Format teks">
        {btn('B', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'), 'Tebal')}
        {btn('I', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'), 'Miring')}
        {btn('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }), 'Judul bagian')}
        {btn('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }), 'Sub judul')}
        {btn('Daftar', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'), 'Daftar poin')}
        {btn('1.', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'), 'Daftar angka')}
        {btn('Kutipan', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'), 'Kutipan')}
        {btn('Tautan', setLink, editor.isActive('link'), 'Tautan')}
        <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? 'Mengunggah…' : 'Gambar'}</button>
        {btn('Garis', () => editor.chain().focus().setHorizontalRule().run(), false, 'Garis pemisah')}
        {btn('Urung', () => editor.chain().focus().undo().run(), false, 'Urungkan')}
        {btn('Ulang', () => editor.chain().focus().redo().run(), false, 'Ulangi')}
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onFile} />
      </div>
      <div className="tt-content"><EditorContent editor={editor} /></div>
    </div>
  );
}
