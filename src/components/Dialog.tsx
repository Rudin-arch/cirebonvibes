import { useRef, useEffect, type KeyboardEvent, type ReactNode } from "react";
import { X } from "lucide-react";
export default function Dialog({
  title,
  close,
  children,
  sheet = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  function cycleFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        "a[href], button:enabled, input:enabled, select:enabled, textarea:enabled",
      ),
    ).filter((control) => control.getClientRects().length > 0);
    const first = controls[0],
      last = controls.at(-1);
    const target = event.shiftKey ? last : first;
    if (target && document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      target.focus();
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onKeyDown={cycleFocus}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className={`fixed inset-x-0 z-50 w-[calc(100%_-_24px)] max-w-xl overflow-y-auto rounded-3xl border border-line bg-ivory p-5 text-ink shadow-xl backdrop:bg-black/45 sm:p-7 ${sheet ? "top-auto bottom-0 mx-auto max-h-[88dvh] rounded-b-none" : "m-auto max-h-[90dvh]"}`}
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="dialog-title" className="text-2xl font-extrabold tracking-tight text-forest">
          {title}
        </h2>
        <button
          aria-label="Tutup dialog"
          onClick={close}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white"
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
