/**
 * One of several recordings of the same thing: `pick("cup", 5)(take)` is another
 * cup for each take, and `(take, 2)` starts two further on.
 */
export const pick =
  (name, count) =>
  (take, further = 0) =>
    `${name}-${((take + further) % count) + 1}`;
