"use client";
import { Placeholder } from "@tiptap/extensions";
import { type Editor as TiptapEditor, EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";

type Tool = { label: string; text: React.ReactNode; run: (e: TiptapEditor) => void; active?: [string, object?] };

const TOOLS: Tool[] = [
  { label: "Bold", text: <b>B</b>, active: ["bold"], run: (e) => e.chain().focus().toggleBold().run() },
  { label: "Italic", text: <i>I</i>, active: ["italic"], run: (e) => e.chain().focus().toggleItalic().run() },
  { label: "Underline", text: <u>U</u>, active: ["underline"], run: (e) => e.chain().focus().toggleUnderline().run() },
  { label: "Strikethrough", text: <s>S</s>, active: ["strike"], run: (e) => e.chain().focus().toggleStrike().run() },
  { label: "Heading", text: "H2", active: ["heading", { level: 2 }], run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run() },
  { label: "Subheading", text: "H3", active: ["heading", { level: 3 }], run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run() },
  { label: "Bulleted list", text: "• List", active: ["bulletList"], run: (e) => e.chain().focus().toggleBulletList().run() },
  { label: "Numbered list", text: "1. List", active: ["orderedList"], run: (e) => e.chain().focus().toggleOrderedList().run() },
  { label: "Quote", text: "❝", active: ["blockquote"], run: (e) => e.chain().focus().toggleBlockquote().run() },
  { label: "Code block", text: "</>", active: ["codeBlock"], run: (e) => e.chain().focus().toggleCodeBlock().run() },
  { label: "Link", text: "Link", active: ["link"], run: setLink },
  { label: "Undo", text: "↶", run: (e) => e.chain().focus().undo().run() },
  { label: "Redo", text: "↷", run: (e) => e.chain().focus().redo().run() },
];

function setLink(editor: TiptapEditor) {
  const input = window.prompt("Link address (leave empty to remove)", editor.getAttributes("link").href ?? "https://");
  if (input === null) return;
  const url = input.trim();
  const chain = editor.chain().focus().extendMarkRange("link");
  if (!url || url === "https://") return void chain.unsetLink().run();
  const href = /^(https?:|mailto:)/i.test(url) ? url : `https://${url}`;
  // with nothing selected, insert the address itself as the link text
  if (editor.state.selection.empty && !editor.isActive("link")) chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
  else chain.setLink({ href }).run();
}

// `resetKey` empties the editor each time it changes (after a reply is published).
export default function Editor({ onChange, resetKey }: { onChange: (html: string) => void; resetKey?: number }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: "https" } }),
      Placeholder.configure({ placeholder: "Write your message" }),
    ],
    editorProps: { attributes: { class: "rich", role: "textbox", "aria-multiline": "true", "aria-label": "Message" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => TOOLS.map((t) => !!(t.active && editor?.isActive(...t.active))),
  });

  useEffect(() => {
    if (resetKey) { editor?.commands.clearContent(); onChange(""); }
  }, [resetKey, editor, onChange]);

  return (
    <div className="field editor">
      <div role="toolbar" aria-label="Formatting" className="editor-toolbar">
        {TOOLS.map((t, i) => (
          <button key={t.label} type="button" title={t.label} aria-label={t.label} aria-pressed={t.active ? !!active?.[i] : undefined}
            disabled={!editor} onMouseDown={(e) => e.preventDefault()} onClick={() => editor && t.run(editor)}>{t.text}</button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
