import React from 'react';
import SectionCard from '../components/SectionCard';
import '../styles/sections.css';

const newsSections = [
  {
    title: 'Recruiters Showcase',
    description:
      'Highlight top recruiters, visiting companies, and placement success stories.',
    filePath:
      'client/src/page_content/PlacementSection/recruiters/Recruiters.jsx',
    tag: 'Placements',
  },
];

const NewsEvents = () => {
  return (
    <div>
      <div className="page-heading">
        <h1>News & Events</h1>
        <p>Keep stakeholders informed about achievements, recruiters, and updates.</p>
      </div>

      <div className="section-grid">
        {newsSections.map((section) => (
          <SectionCard key={section.title} {...section} />
        ))}
      </div>
    </div>
  );
};

export default NewsEvents;









