import React from 'react';
import '../styles/sections.css';

const SectionCard = ({ title, filePath, description, tag }) => {
  return (
    <div className="section-card">
      <div className="section-card__header">
        <span className="section-card__tag">{tag}</span>
        <h3>{title}</h3>
      </div>
      <p className="section-card__description">{description}</p>
      <div className="section-card__meta">
        <span>Source file:</span>
        <code>{filePath}</code>
      </div>
      <button
        className="section-card__action"
        type="button"
        onClick={() =>
          alert(
            `Editing UI for "${title}" will be implemented in the next sprint.`
          )
        }
      >
        Configure Section
      </button>
    </div>
  );
};

export default SectionCard;




















