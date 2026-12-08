// Sub-categories have two levels: a sub-category (no parent) and its children.
type Node = { id: string; name: string; parentId: string | null };

export function subTree<T extends Node>(subs: T[]): (T & { children: T[] })[] {
  return subs.filter((s) => !s.parentId).map((s) => ({ ...s, children: subs.filter((c) => c.parentId === s.id) }));
}

// For <select> lists: every sub-category in tree order, children labelled "parent › child".
export function flatSubs<T extends Node>(subs: T[]): { id: string; name: string }[] {
  return subTree(subs).flatMap((s) => [
    { id: s.id, name: s.name },
    ...s.children.map((c) => ({ id: c.id, name: `${s.name} › ${c.name}` })),
  ]);
}
