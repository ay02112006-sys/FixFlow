import React, { useId } from "react";

export default function Field({ label, options, multiline, children, ...props }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {options ? (
        <select id={id} {...props}>
          {children}
          {options.map((option) => {
            const [value, text] = Array.isArray(option) ? option : [option, option];
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
      ) : multiline ? (
        <textarea id={id} {...props} />
      ) : (
        <input id={id} {...props} />
      )}
    </div>
  );
}
