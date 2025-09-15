// src/lib/diff.ts
export function computeDiff(oldObj: any, newObj: any) {
  const diff: Record<string, { from: any, to: any }> = {};
  for (const key of Object.keys(newObj)) {
    // Ignore meta fields
    if (key === "updatedAt" || key === "createdAt" || key === "id" || key === "ownerId") continue;
    
    const oldValue = oldObj[key];
    const newValue = newObj[key];
    
    // Use JSON.stringify for a simple deep comparison of arrays/objects
    const areEqual = JSON.stringify(oldValue) === JSON.stringify(newValue);
    
    if (!areEqual) {
      diff[key] = { from: oldValue ?? null, to: newValue ?? null };
    }
  }
  return diff;
}