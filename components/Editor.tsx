"use client";
import { Placeholder } from "@tiptap/extensions";
import { Selection, TextSelection } from "@tiptap/pm/state";
import {
  type Editor as TiptapEditor,
  EditorContent,
  useEditor,
  useEditorState,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import { Image, Video } from "@/components/media";
import { isMedia, uploadMedia } from "@/lib/upload";

type Tool = {
  label: string;
  text: React.ReactNode;
  run: (e: TiptapEditor) => void;
  active?: [string, object?];
};

const TOOLS: Tool[] = [
  {
    label: "Bold",
    text: <b>B</b>,
    active: ["bold"],
    run: (e) => e.chain().focus().toggleBold().run(),
  },
  {
    label: "Italic",
    text: <i>I</i>,
    active: ["italic"],
    run: (e) => e.chain().focus().toggleItalic().run(),
  },
  {
    label: "Underline",
    text: <u>U</u>,
    active: ["underline"],
    run: (e) => e.chain().focus().toggleUnderline().run(),
  },
  {
    label: "Strikethrough",
    text: <s>S</s>,
    active: ["strike"],
    run: (e) => e.chain().focus().toggleStrike().run(),
  },
  {
    label: "Heading",
    text: "H2",
    active: ["heading", { level: 2 }],
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: "Subheading",
    text: "H3",
    active: ["heading", { level: 3 }],
    run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    label: "Bulleted list",
    text: "• List",
    active: ["bulletList"],
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Numbered list",
    text: "1. List",
    active: ["orderedList"],
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    label: "Quote",
    text: "❝",
    active: ["blockquote"],
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    label: "Code block",
    text: "</>",
    active: ["codeBlock"],
    run: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
  { label: "Link", text: "Link", active: ["link"], run: setLink },
  { label: "Undo", text: "↶", run: (e) => e.chain().focus().undo().run() },
  { label: "Redo", text: "↷", run: (e) => e.chain().focus().redo().run() },
];

function setLink(editor: TiptapEditor) {
  const input = window.prompt(
    "Link address (leave empty to remove)",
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
      Placeholder.configure({ placeholder: "Write your message" }),
      Image,
      Video,
    ],
    editorProps: {
      attributes: {
        class: "rich",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Message",
      },
      handlePaste: (_, event) => {
        const data = event.clipboardData;
        const files = Array.from(data?.files ?? []).filter(isMedia);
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
      TOOLS.map((t) => !!(t.active && editor?.isActive(...t.active))),
  });

  async function add(files: File[], at?: number) {
    if (!editor || !files.length) return;
    if (busy.current) return setError("Wait for the upload to finish.");
    busy.current = true;
    if (at !== undefined) editor.commands.setTextSelection(at);
    setError("");
    setUploading(true);
    onUploading(true);
    for (const file of files) {
      try {
        const { type, url } = await uploadMedia(file);
        if (editor.isDestroyed) return;
        // insert after any selection, and leave the cursor below the media so typing doesn't replace it
        const end = editor.state.selection.to;
        editor
          .chain()
          .insertContentAt(end, { type, attrs: { src: url } })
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
      <div role="toolbar" aria-label="Formatting" className="editor-toolbar">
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
          title="Add images or videos"
          aria-label="Add images or videos"
          disabled={!editor || uploading}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => picker.current?.click()}
        >
          Media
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
      </div>
      <EditorContent editor={editor} />
      <p role="status" className="muted px-3 pb-2 text-sm empty:hidden">
        {uploading ? "Uploading media" : ""}
      </p>
      <p role="alert" className="chip-danger px-3 pb-2 text-sm empty:hidden">
        {error}
      </p>
    </div>
  );
}
