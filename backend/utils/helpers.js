// escape special characters so user input can be used safely inside a RegExp
export const escapeRegex = text => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// turns aggregate rows like [{ _id: "Resolved", count: 3 }] into { Resolved: 3, ... }
export const countsByKey = (rows, keys) => {
  const result = {};
  keys.forEach(key => {
    result[key] = rows.find(r => r._id === key)?.count || 0;
  });
  return result;
};
