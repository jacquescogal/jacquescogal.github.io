import React, { useEffect, useRef } from "react";

/**
 * A number that is noticed when it changes: the old value leaves upward and
 * the new one springs into place. It renders plainly on first paint, and its
 * text content is only ever the current value.
 */
export const PopNumber = ({ value }) => {
  const previous = useRef(value);
  const old = previous.current;

  useEffect(() => {
    previous.current = value;
  }, [value]);

  const changed = old !== value;

  return (
    <span key={value} className="t-digit-slot" data-old={changed ? old : undefined}>
      <span className="t-digit">{value}</span>
    </span>
  );
};
