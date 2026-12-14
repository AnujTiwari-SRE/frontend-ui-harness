import { useState, type ReactNode } from "react";
import { ChevronRight, File, Folder, FolderOpen } from "lucide-react";
import { cn } from "../../../lib/utils";
export type TreeNode = { name: string; children?: TreeNode[]; icon?: ReactNode };
export type FileTreeProps = { tree: TreeNode[]; className?: string; onSelect?: (name: string) => void; defaultSelected?: string };
function Node({ node, depth, selected, onPick }: { node: TreeNode; depth: number; selected: string | null; onPick: (n: string) => void }) {
  const isFolder = Boolean(node.children);
  const [open, setOpen] = useState(depth < 1);
  return (
    <div>
      <button type="button" onClick={() => { if (isFolder) setOpen((o) => !o); else onPick(node.name); }} aria-expanded={isFolder ? open : undefined} className={cn("flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", !isFolder && selected === node.name ? "bg-primary-subtle text-primary" : "text-foreground")} style={{ paddingLeft: depth * 16 + 8 }}>
        {isFolder ? <ChevronRight size={14} aria-hidden="true" className={cn("shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", open && "rotate-90")} /> : <span className="w-3.5 shrink-0" />}
        {node.icon ?? (isFolder ? (open ? <FolderOpen size={15} className="shrink-0 text-primary" aria-hidden="true" /> : <Folder size={15} className="shrink-0 text-primary" aria-hidden="true" />) : <File size={15} className="shrink-0 text-muted-foreground" aria-hidden="true" />)}
        <span className="min-w-0 truncate">{node.name}</span>
      </button>
      {isFolder && open ? (<div className="ml-4 border-l border-border">{node.children?.map((c) => (<Node key={c.name} node={c} depth={depth + 1} selected={selected} onPick={onPick} />))}</div>) : null}
    </div>
  );
}
export function FileTree({ tree, className, onSelect, defaultSelected }: FileTreeProps) {
  const [selected, setSelected] = useState<string | null>(defaultSelected ?? null);
  const pick = (n: string) => { setSelected(n); onSelect?.(n); };
  return <div className={cn("rounded-[var(--radius-card)] border border-border bg-card p-3", className)} role="tree">{tree.map((n) => (<Node key={n.name} node={n} depth={0} selected={selected} onPick={pick} />))}</div>;
}
export default FileTree;
