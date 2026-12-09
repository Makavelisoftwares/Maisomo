export const formatDate = (date) => (date ? new Date(date).toISOString().slice(0, 10) : "");

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
