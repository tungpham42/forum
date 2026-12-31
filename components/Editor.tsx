"use client";
import { Placeholder } from "@tiptap/extensions";
import TextAlign from "@tiptap/extension-text-align";
import { Selection, TextSelection } from "@tiptap/pm/state";
import {
  type Editor as TiptapEditor,
  EditorContent,
  useEditor,
  useEditorState,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import { LuBold, LuCode, LuHeading2, LuHeading3, LuImage, LuItalic, LuLink, LuList, LuListOrdered, LuPaperclip, LuQuote, LuRedo2, LuStrikethrough, LuUnderline, LuUndo2 } from "react-icons/lu";
import DocumentPreviews from "@/components/DocumentPreviews";
import { Attachment, Image, Video } from "@/components/media";
import { DOCUMENT_EXTENSIONS } from "@/lib/documents";
import { isAttachable, uploadFile } from "@/lib/upload";

type Tool = {
  label: string;
  text: React.ReactNode;
  run: (e: TiptapEditor) => void;
  active?: (e: TiptapEditor) => boolean;
};

// left is the default, so choosing it removes the alignment instead of storing it
const ALIGNMENTS = ["left", "center", "right"] as const;
type Alignment = (typeof ALIGNMENTS)[number];

// the three lines of each alignment icon, as SVG paths
const ALIGN_ICONS: Record<Alignment, string> = {
  left: "M2 3h12M2 8h7M2 13h10",
  center: "M2 3h12M4.5 8h7M3 13h10",
  right: "M2 3h12M7 8h7M4 13h10",
};

const ALIGN_LABELS: Record<Alignment, string> = {
  left: "Căn trái",
  center: "Căn giữa",
  right: "Căn phải",
};

const ALIGN_TOOLS: Tool[] = ALIGNMENTS.map((align) => ({
  label: ALIGN_LABELS[align],
  text: (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="mx-auto size-4">
      <path d={ALIGN_ICONS[align]} stroke="currentColor" strokeWidth="1.75" />
    </svg>
  ),
  active: (e) =>
    align === "left"
      ? !e.isActive({ textAlign: "center" }) &&
        !e.isActive({ textAlign: "right" })
      : e.isActive({ textAlign: align }),
  run: (e) =>
    align === "left"
      ? e.chain().focus().unsetTextAlign().run()
      : e.chain().focus().setTextAlign(align).run(),
}));

const TOOLS: Tool[] = [
  {
    label: "In đậm",
    text: <LuBold aria-hidden />,
    active: (e) => e.isActive("bold"),
    run: (e) => e.chain().focus().toggleBold().run(),
  },
  {
    label: "In nghiêng",
    text: <LuItalic aria-hidden />,
    active: (e) => e.isActive("italic"),
    run: (e) => e.chain().focus().toggleItalic().run(),
  },
  {
    label: "Gạch chân",
    text: <LuUnderline aria-hidden />,
    active: (e) => e.isActive("underline"),
    run: (e) => e.chain().focus().toggleUnderline().run(),
  },
  {
    label: "Gạch ngang",
    text: <LuStrikethrough aria-hidden />,
    active: (e) => e.isActive("strike"),
    run: (e) => e.chain().focus().toggleStrike().run(),
  },
  {
    label: "Tiêu đề",
    text: <LuHeading2 aria-hidden />,
    active: (e) => e.isActive("heading", { level: 2 }),
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: "Tiêu đề phụ",
    text: <LuHeading3 aria-hidden />,
    active: (e) => e.isActive("heading", { level: 3 }),
    run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    label: "Danh sách dấu đầu dòng",
    text: <LuList aria-hidden />,
    active: (e) => e.isActive("bulletList"),
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Danh sách đánh số",
    text: <LuListOrdered aria-hidden />,
    active: (e) => e.isActive("orderedList"),
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    label: "Trích dẫn",
    text: <LuQuote aria-hidden />,
    active: (e) => e.isActive("blockquote"),
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    label: "Khối mã",
    text: <LuCode aria-hidden />,
    active: (e) => e.isActive("codeBlock"),
    run: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
  ...ALIGN_TOOLS,
  { label: "Liên kết", text: <LuLink aria-hidden />, active: (e) => e.isActive("link"), run: setLink },
  { label: "Hoàn tác", text: <LuUndo2 aria-hidden />, run: (e) => e.chain().focus().undo().run() },
  { label: "Làm lại", text: <LuRedo2 aria-hidden />, run: (e) => e.chain().focus().redo().run() },
];

function setLink(editor: TiptapEditor) {
  const input = window.prompt(
    "Địa chỉ liên kết (để trống để gỡ)",
    editor.getAttributes("link").href ?? "https://",
  );
  if (input === null) return;
  const url = input.trim();
  const chain = editor.chain().focus().extendMarkRange("link");
  if (!url || url === "https://") return void chain.unsetLink().run();
  const href = /^(https?:|mailto:)/i.test(url) ? url : `https://${url}`;
  // with nothing selected, insert the address itself as the link text
  if (editor.state.selection.empty && !editor.isActive("link"))
    chain
      .insertContent({
        type: "text",
        text: href,
        marks: [{ type: "link", attrs: { href } }],
      })
      .run();
  else chain.setLink({ href }).run();
}

type Props = {
  onChange: (html: string) => void;
  onUploading: (uploading: boolean) => void;
  // empties the editor each time it changes (after a reply is published)
  resetKey?: number;
};

export default function Editor({ onChange, onUploading, resetKey }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const documentPicker = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  // editorProps are set up once, so paste and drop reach the current editor through this
  const addFiles = useRef<(files: File[], at?: number) => void>(() => {});

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder: "Viết nội dung của bạn" }),
      Image,
      Video,
      Attachment,
      TextAlign.configure({
        types: ["paragraph", "heading", "image", "video"],
        alignments: [...ALIGNMENTS],
      }),
    ],
    editorProps: {
      attributes: {
        class: "rich",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Nội dung",
      },
      handlePaste: (_, event) => {
        const data = event.clipboardData;
        const files = Array.from(data?.files ?? []).filter(isAttachable);
        // office apps add a picture of the copied text: paste the text then
        if (!files.length || data?.getData("text/plain")) return false;
        addFiles.current(files);
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []);
        if (!files.length) return false;
        event.preventDefault(); // or the browser opens the file and the draft is lost
        addFiles.current(
          files,
          view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos,
        );
        return true;
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) =>
      TOOLS.map((t) => !!(editor && t.active?.(editor))),
  });

  async function add(files: File[], at?: number) {
    if (!editor || !files.length) return;
    if (busy.current) return setError("Hãy đợi tải lên xong.");
    busy.current = true;
    if (at !== undefined) editor.commands.setTextSelection(at);
    setError("");
    setUploading(true);
    onUploading(true);
    for (const file of files) {
      try {
        const upload = await uploadFile(file);
        if (editor.isDestroyed) return;
        // insert after any selection, and leave the cursor below the file so typing doesn't replace it
        const end = editor.state.selection.to;
        editor
          .chain()
          .insertContentAt(
            end,
            upload.type === "document"
              ? { type: "attachment", attrs: { src: upload.url, name: upload.name } }
              : { type: upload.type, attrs: { src: upload.url } },
          )
          .command(({ tr, state }) => {
            const after = tr.selection.to;
            let next = Selection.findFrom(tr.doc.resolve(after), 1, true);
            // nowhere to type below it yet: add a line
            if (!next)
              next = TextSelection.create(
                tr.insert(after, state.schema.nodes.paragraph.create()).doc,
                after + 1,
              );
            tr.setSelection(next);
            return true;
          })
          .run();
      } catch (e) {
        setError((e as Error).message);
      }
    }
    busy.current = false;
    setUploading(false);
    onUploading(false);
  }
  addFiles.current = add;

  useEffect(() => {
    if (resetKey) {
      editor?.commands.clearContent();
      onChange("");
    }
  }, [resetKey, editor, onChange]);

  return (
    <div className="field editor">
      <div role="toolbar" aria-label="Định dạng" className="editor-toolbar">
        {TOOLS.map((t, i) => (
          <button
            key={t.label}
            type="button"
            title={t.label}
            aria-label={t.label}
            aria-pressed={t.active ? !!active?.[i] : undefined}
            disabled={!editor}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor && t.run(editor)}
          >
            {t.text}
          </button>
        ))}
        <button
          type="button"
          title="Thêm ảnh hoặc video"
          aria-label="Thêm ảnh hoặc video"
          disabled={!editor || uploading}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => picker.current?.click()}
        >
          <LuImage aria-hidden />Ảnh/Video
        </button>
        <button
          type="button"
          title="Thêm tài liệu PDF, DOCX hoặc TXT"
          aria-label="Thêm tài liệu PDF, DOCX hoặc TXT"
          disabled={!editor || uploading}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => documentPicker.current?.click()}
        >
          <LuPaperclip aria-hidden />Tài liệu
        </button>
        <input
          ref={picker}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
          multiple
          hidden
          onChange={(e) => {
            add(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
        <input
          ref={documentPicker}
          type="file"
          accept={DOCUMENT_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
          multiple
          hidden
          onChange={(e) => {
            add(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
      </div>
      <DocumentPreviews>
        <EditorContent editor={editor} />
      </DocumentPreviews>
      <p role="status" className="muted px-3 pb-2 text-sm empty:hidden">
        {uploading ? "Đang tải tệp lên" : ""}
      </p>
      <p role="alert" className="chip-danger px-3 pb-2 text-sm empty:hidden">
        {error}
      </p>
    </div>
  );
}
